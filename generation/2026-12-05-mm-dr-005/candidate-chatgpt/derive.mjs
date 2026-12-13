// Role: derive scoped Android base declarations from immutable Git trees.
// SPDX-License-Identifier: MIT
// Contract: node derive.mjs INPUT.json [SOURCE_ROOT] writes one JSON table to stdout.
// Invariant: read only recognized source paths and never open a proprietary payload.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve, posix } from 'node:path';

const json = path => JSON.parse(readFileSync(path, 'utf8'));
const { functions } = json(new URL('./functions.json', import.meta.url));
const { rules } = json(new URL('./rules.json', import.meta.url));
const [inputFile, sourceRoot = '.'] = process.argv.slice(2);
if (!inputFile) throw new Error('Usage: node derive.mjs INPUT.json [SOURCE_ROOT]');
const supplied = json(inputFile);
const input = supplied.input ?? supplied;
const { device, base, rootRepo, productFile, makeVariables = {}, kernelArch = "arm64", repositories } = input;
if (!/^[-a-zA-Z0-9_]+$/.test(kernelArch)) throw new Error("Invalid kernel architecture");
const ordered = values => [...new Set(values)].sort();
const fullSha = /^[a-f0-9]{40}$/;
const vendorRepo = /(?:^TheMuppets\/|(?:^|\/)proprietary_vendor_|^vendor\/)/i;
const vendorMount = /^vendor\/(?!lineage(?:\/|$)|qcom\/opensource(?:\/|$))/;
const safeRelative = path => typeof path === 'string' && path.length > 0 &&
  !path.startsWith('/') && !path.split('/').some(segment => segment === '..' || segment === '');
const failures = [];
const partial = [];
const snapshots = new Map();
const fileCache = new Map();
const signals = [];
const activeMakes = new Set();
const deviceSources = new Set();
const overlayDirectories = [];
const compiledRules = rules.map(rule => ({
  ...rule,
  all: rule.all.map(group => group.map(selector => ({
    ...selector,
    value: new RegExp(selector.value),
  }))),
}));

function git(repo, ...args) {
  return execFileSync('git', ['-C', repo.directory, ...args], {
    maxBuffer: 128 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function failure(repo, path, error) {
  failures.push({ repo: repo.repo, commit: repo.commit, path, error });
}

function snapshot(entry) {
  if (entry.access === 'metadata' || vendorRepo.test(entry.repo) || vendorMount.test(entry.targetPath ?? '')) return null;
  if (!fullSha.test(entry.commit) || !safeRelative(entry.targetPath)) throw new Error('A source entry requires a full Git commit and a relative mount');
  const repo = { ...entry, directory: resolve(sourceRoot, entry.directory ?? entry.targetPath) };
  let tree;
  try {
    if (git(repo, 'rev-parse', entry.commit + '^{commit}').toString().trim() !== entry.commit) {
      throw new Error('Commit did not resolve exactly');
    }
    tree = git(repo, 'ls-tree', '-r', '-z', entry.commit).toString();
  } catch {
    failure(repo, '(tree)', 'Git could not resolve or list the pinned commit');
    return null;
  }
  repo.paths = new Set(tree.split('\0').filter(line => /^100(644|755) blob /.test(line))
    .map(line => line.slice(line.indexOf('\t') + 1)));
  snapshots.set(repo.repo, repo);
  return repo;
}

function licence(text) {
  const header = text.slice(0, 5000);
  const explicit = header.match(/SPDX-License-Identifier:\s*([^\n\r<*]+)/);
  if (explicit) return explicit[1].trim();
  if (/Licensed under the Apache License|apache\.org\/licenses\/LICENSE-2\.0/i.test(header)) return 'Apache-2.0';
  return 'unknown';
}

function source(repo, path, kind, optional = false) {
  if (!repo.paths.has(path)) {
    if (!optional) failure(repo, path, 'Path is absent at this commit');
    return null;
  }
  const key = repo.repo + ':' + path;
  if (fileCache.has(key)) return fileCache.get(key);
  let bytes;
  try {
    bytes = git(repo, 'show', repo.commit + ':' + path);
  } catch {
    failure(repo, path, 'Git could not read the tracked source bytes');
    return null;
  }
  const text = new TextDecoder('utf-8', { fatal: true });
  let decoded;
  try {
    if (bytes.includes(0)) throw new Error('Binary');
    decoded = text.decode(bytes);
  } catch {
    failure(repo, path, 'Recognized source path did not contain UTF-8 text');
    return null;
  }
  const file = { repo: repo.repo, commit: repo.commit, path, kind, licence: licence(decoded),
    sha256: createHash('sha256').update(bytes).digest('hex'), text: decoded };
  fileCache.set(key, file);
  return file;
}

const byMount = () => [...snapshots.values()].sort((a, b) => b.targetPath.length - a.targetPath.length);
function location(path) {
  if (!safeRelative(path)) return null;
  const repo = byMount().find(entry => path.startsWith(entry.targetPath + '/'));
  return repo ? [repo, path.slice(repo.targetPath.length + 1)] : null;
}

function add(type, value, file, proof, detail = {}) {
  signals.push({ type, value, file, proof, ...detail });
}

const seen = new Set();
function loadDependencies(repo) {
  if (seen.has(repo.repo)) return;
  seen.add(repo.repo);
  if (repo.targetPath.startsWith('device/')) deviceSources.add(repo.repo);
  const dep = source(repo, 'lineage.dependencies', 'other', true);
  if (!dep) return;
  let dependencies;
  try {
    dependencies = JSON.parse(dep.text);
    if (!Array.isArray(dependencies)) throw new Error('Expected array');
  } catch {
    failure(repo, dep.path, 'Malformed lineage.dependencies');
    return;
  }
  for (const item of dependencies) {
    if (typeof item.repository !== 'string' || !safeRelative(item.target_path)) {
      failure(repo, dep.path, 'Malformed dependency entry');
      continue;
    }
    const name = item.repository.includes('/') ? item.repository : 'LineageOS/' + item.repository;
    const entry = repositories.find(r => r.repo === name && r.targetPath === item.target_path);
    if (!entry) {
      failure(repo, dep.path, 'Dependency is absent from the input lock: ' + name + ' at ' + item.target_path);
    } else {
      const related = snapshots.get(name) ?? snapshot(entry);
      if (related) loadDependencies(related);
    }
  }
}

function expand(value, variables) {
  return value.replace(/\$\(([A-Za-z0-9_]+)\)/g, (expression, key) => variables[key] ?? expression);
}

function configuredValue(expr, variables) {
  const value = expand(expr.trim(), variables);
  return value.includes('$') ? undefined : value;
}

function condition(text, variables) {
  const match = text.match(/^(ifeq|ifneq)\s*\((.*),(.*)\)\s*$/);
  if (!match) return undefined;
  const left = configuredValue(match[2], variables);
  const right = configuredValue(match[3], variables);
  if (left === undefined || right === undefined) return undefined;
  return match[1] === 'ifeq' ? left === right : left !== right;
}

function literalMakeLines(text) {
  const lines = [];
  const originals = text.split(/\r?\n/);
  for (let index = 0; index < originals.length; index++) {
    const number = index + 1;
    let line = originals[index];
    while (/\\\s*$/.test(line) && index + 1 < originals.length) {
      line = line.replace(/\\\s*$/, ' ') + originals[++index];
    }
    if (!line.trimStart().startsWith('#')) lines.push([number, line.replace(/\s+#.*$/, '').trim()]);
  }
  return lines;
}

function manifest(path, origin, proof, qualifier) {
  const loc = location(path);
  if (!loc || !/^[-\w./]+\.xml$/.test(loc[1])) return;
  const file = source(...loc, 'manifest');
  if (!file) return;
  const text = file.text.replace(/<!--[\s\S]*?-->/g, '');
  if (!/<manifest\b[^>]*\btype=["']device["']/.test(text)) return;
  for (const hal of text.matchAll(/<hal\b[^>]*>\s*<name>\s*([^<]+)\s*<\/name>/g)) {
    add('hal', hal[1].trim(), file, [...proof, origin], { qualifier });
  }
}

function make(repo, path, parents, inheritedVars = {}) {
  const key = repo.repo + ':' + path;
  if (activeMakes.has(key) || !/^[-\w./]+\.mk$/.test(path)) return;
  const file = source(repo, path, 'makefile');
  if (!file) return;
  activeMakes.add(key);
  const qualifiers = [];
  const vars = { ...makeVariables, ...inheritedVars,
    LOCAL_PATH: posix.join(repo.targetPath, posix.dirname(path)) };
  for (const [line, text] of literalMakeLines(file.text)) {
    if (/^if(?:eq|neq|def|ndef)\b/.test(text)) {
      qualifiers.push({ label: text, allowed: condition(text, vars) });
      continue;
    }
    if (/^else\b/.test(text)) {
      const q = qualifiers.at(-1);
      if (q) { q.allowed = text !== 'else' || q.allowed === undefined ? undefined : !q.allowed; q.label += ' [else]'; }
      continue;
    }
    if (text === 'endif') { qualifiers.pop(); continue; }
    if (qualifiers.some(q => q.allowed !== true)) continue;
    const detail = { line, qualifier: qualifiers.map(q => q.label).join(' / ') || undefined };
    const inc = text.match(/^\$\(call\s+inherit-product(?:-if-exists)?\s*,\s*(.*)\)$/) ??
      text.match(/^-?include\s+([^\s]+)$/);
    if (inc) {
      const target = expand(inc[1].trim(), vars);
      add('inherit', target, file, parents, detail);
      const loc = location(target);
      if (loc) make(...loc, [...parents, file], vars);
      else partial.push({ repo: repo.repo, commit: repo.commit, path, line, reference: target });
      continue;
    }
    const soong = text.match(/^\$\(call\s+soong_config_set(?:_bool)?,\s*(\w+)\s*,\s*(\w+)\s*,\s*([^,$]+)\)$/);
    if (soong) add('soong', soong[1] + '.' + soong[2] + '=' + soong[3].trim(), file, parents, detail);
    const assignment = text.match(/^([A-Za-z0-9_]+)\s*(\+=|:=|\?=|=)\s*(.*)$/);
    if (!assignment) continue;
    const [, variable, op, raw] = assignment;
    const value = expand(raw, vars);
    if (op === '+=') vars[variable] = [vars[variable], value].filter(Boolean).join(' ');
    else if (op !== '?=' || !(variable in vars)) vars[variable] = value;
    const tokens = value.split(/\s+/).filter(Boolean);
    if (variable === 'PRODUCT_PACKAGES' || variable === 'PRODUCT_PACKAGES_SHIPPING_API_LEVEL') {
      for (const item of tokens.filter(t => /^[-\w.+@]+$/.test(t))) add('package', item, file, parents, detail);
    }
    if (variable === 'PRODUCT_COPY_FILES') {
      for (const item of tokens.filter(t => t.includes(':'))) {
        const [src, destination] = item.split(':');
        if (!destination) continue;
        add('copy', destination, file, parents, detail);
        const loc = location(src);
        if (loc && /^keylayout\/[-\w.]+\.kl$/.test(loc[1])) {
          const keymap = source(...loc, 'other');
          if (keymap) for (const ln of keymap.text.split(/\r?\n/)) {
            if (/^\s*key\s+\S+\s+\w+/.test(ln)) add('keylayout', ln.trim(), keymap, [...parents, file], detail);
          }
        }
        if (loc && /\/etc\/(?:vintf\/manifest|vintf\/manifest\.xml)/.test(destination)) manifest(src, file, parents, detail.qualifier);
      }
    }
    if (/^(?:DEVICE_MANIFEST(?:_[A-Z0-9]+)?_FILES?|ODM_MANIFEST(?:_[A-Z0-9]+)?_FILES?)$/.test(variable)) {
      for (const item of tokens) manifest(item, file, parents,
        [detail.qualifier, variable].filter(Boolean).join(' / '));
    }
    if (/^(DEVICE|PRODUCT)_PACKAGE_OVERLAYS$/.test(variable)) {
      for (const item of tokens) overlayDirectories.push({ path: item, file, parents });
    }
    if (variable === 'TARGET_KERNEL_CONFIG') {
      for (const config of tokens.filter(t => /^[-\w./]+$/.test(t))) {
        const loc = location(vars.TARGET_KERNEL_SOURCE + '/arch/' + (vars.TARGET_KERNEL_ARCH ?? kernelArch) + '/configs/' + config);
        if (!loc) continue;
        const fragment = source(...loc, 'kernel config');
        if (!fragment) continue;
        for (const m of fragment.text.matchAll(/^\s*(CONFIG_\w+=[ym])\s*$/gm)) {
          add('kernel', m[1], fragment, [...parents, file], { qualifier: 'selected fragment: ' + config });
        }
      }
    }
    if (/^(BOARD_AVB_ENABLE|BOARD_AVB_MAKE_VBMETA_IMAGE_ARGS|AB_OTA_UPDATER|AB_OTA_PARTITIONS|PRODUCT_VIRTUAL_AB_OTA|TARGET_BUILD_VARIANT|TARGET_KERNEL_SOURCE)$/.test(variable)) {
      add('variable', variable + '=' + value, file, parents, detail);
    }
  }
  activeMakes.delete(key);
}

function overlay() {
  const overlays = [...overlayDirectories];
  for (const signal of signals.filter(s => s.type === 'package' && /(?:Res|Overlay|Slider)/i.test(s.value))) {
    const repo = snapshots.get(signal.file.repo);
    // Local RROs use a Soong name which may differ from the directory name.
    for (const path of [...repo.paths].filter(p => /^overlay\/[^/]+\/Android\.bp$/.test(p)).sort()) {
      if (!signal.value.startsWith(posix.basename(posix.dirname(path))) &&
          !posix.basename(posix.dirname(path)).startsWith(signal.value)) continue;
      const bp = source(repo, path, 'other');
      const name = bp?.text.match(/\bname\s*:\s*"([^"]+)"/)?.[1];
      if (name === signal.value && /\bruntime_resource_overlay\s*\{/.test(bp.text)) {
        overlays.push({ path: repo.targetPath + '/' + posix.dirname(path), file: bp,
          parents: [...signal.proof, signal.file] });
      }
    }
  }
  for (const candidate of overlays) {
    const loc = location(candidate.path);
    if (!loc) continue;
    const [repo, dir] = loc;
    const paths = [...repo.paths].filter(file => file.startsWith(dir + '/') &&
      /\/res\/(?:res\/)?values\/(?:config|lineage_config)\.xml$/.test(file)).sort();
    for (const path of paths) {
      const file = source(repo, path, 'overlay');
      if (!file) continue;
      const text = file.text.replace(/<!--[\s\S]*?-->/g, '');
      for (const m of text.matchAll(/<(?:bool|string|integer)\s+name="([^"]+)"[^>]*>\s*([^<]*?)\s*<\//g)) {
        add('overlay', m[1] + '=' + m[2], file, [...candidate.parents, candidate.file]);
      }
      for (const m of text.matchAll(/<string-array\s+name="([^"]+)"[^>]*>([\s\S]*?)<\/string-array>/g)) {
        for (const item of m[2].matchAll(/<item>\s*([^<]+?)\s*<\/item>/g)) {
          add('overlay', m[1] + '=' + item[1], file, [...candidate.parents, candidate.file]);
        }
      }
    }
  }
}

const wantedBlob = value => compiledRules.some(r => r.all.some(g =>
  g.some(selector => selector.type === 'blob' && selector.value.test(value))));
function inventory(repo) {
  for (const path of [...repo.paths].filter(p => /^proprietary-(?:files|firmware)(?:-[\w-]+)?\.txt$/.test(p)).sort()) {
    const file = source(repo, path, 'blob inventory');
    if (!file) continue;
    for (const [index, row] of file.text.split(/\r?\n/).entries()) {
      const text = row.trim();
      if (!text || text.startsWith('#')) continue;
      const [pathsAndOptions, ...hashes] = text.replace(/^-/, '').split('|');
      const [paths] = pathsAndOptions.split(';');
      const [from, to = from] = paths.split(':');
      if (!safeRelative(from) || !safeRelative(to) || !wantedBlob(to)) continue;
      const hash = hashes[0];
      const declaredDigest = /^[a-f0-9]{40}$/i.test(hash) ? { algorithm: 'SHA-1', value: hash } :
        /^[a-f0-9]{64}$/i.test(hash) ? { algorithm: 'SHA-256', value: hash } : null;
      add('blob', to, file, [], { line: index + 1, listedBlob: {
        path: from, destination: to, declaredDigest, licence: 'proprietary: path and hash only',
      } });
    }
  }
}

function components(witnesses) {
  const result = new Map();
  function attach(file) {
    const key = file.repo + ':' + file.path;
    if (!result.has(key)) {
      const { text, ...receipt } = file;
      result.set(key, { ...receipt, matches: [] });
    }
    return result.get(key);
  }
  for (const s of witnesses) {
    for (const p of s.proof) attach(p);
    const component = attach(s.file);
    const { type, value, line, qualifier, listedBlob } = s;
    const match = { type, value, line, qualifier, listedBlob };
    if (!component.matches.some(m => JSON.stringify(m) === JSON.stringify(match))) component.matches.push(match);
  }
  return [...result.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([, value]) => value);
}

const rootEntry = repositories.find(r => r.repo === rootRepo);
if (!rootEntry || !safeRelative(productFile)) throw new Error('Input requires rootRepo and a relative productFile');
const root = snapshot(rootEntry);
if (!root) throw new Error('Root device commit is unavailable');
loadDependencies(root);
for (const entry of repositories.filter(r => r.access === 'source' && r.role === 'include')) {
  if (!snapshots.has(entry.repo)) snapshot(entry);
}
const products = source(root, 'AndroidProducts.mk', 'makefile');
if (!products || !literalMakeLines(products.text).some(([, line]) =>
  line.startsWith('PRODUCT_MAKEFILES') && line.includes('$(LOCAL_DIR)/' + productFile))) {
  failure(root, 'AndroidProducts.mk', 'Selected product file is not in the supported literal PRODUCT_MAKEFILES form');
} else {
  make(root, productFile, [products]);
  make(root, 'BoardConfig.mk', []);
}
overlay();
for (const name of ordered(deviceSources)) inventory(snapshots.get(name));

const rows = functions.map(fn => {
  const trials = compiledRules.filter(r => r.function === fn.id).map(rule => ({
    rule,
    groups: rule.all.map(group => group.flatMap(selector =>
      signals.filter(s => s.type === selector.type && selector.value.test(s.value)).slice(0, 3))),
  }));
  const hits = trials.filter(t => t.groups.every(group => group.length));
  const partialHits = trials.flatMap(t => t.groups.flat());
  const present = hits.length ? 'present' : 'unknown';
  const receipts = components(hits.length ? hits.flatMap(t => t.groups.flat()) : partialHits);
  const { d9 } = fn;
  return {
    device, base, function: fn.id, components: receipts, present,
    presentEvidence: {
      label: hits.length ? 'INFERRED' : 'UNKNOWN',
      rules: hits.map(hit => hit.rule.id),
      scope: hits.length ? ordered(hits.map(hit => hit.rule.scope)) : [],
      partialRules: hits.length ? [] : trials.filter(t => t.groups.some(g => g.length)).map(t => t.rule.id),
    },
    works: [], d9,
    note: hits.length ? 'Source declarations at the stated product and conditions.' :
      (partialHits.length ? 'Matched only part of a rule. See component matches.' : 'No rule established scoped source presence.'),
    verdict: hits.length ? 'CONFIRMED' : 'UNVERIFIED',
  };
});
const evidenceFiles = [...fileCache.values()].map(({ text, ...file }) => file)
  .sort((a,b) => a.repo < b.repo ? -1 : a.repo > b.repo ? 1 : a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
const publicInput = { ...input, repositories: repositories.map(({ directory, ...entry }) => entry) };
process.stdout.write(JSON.stringify({
  input: publicInput, provenance: 'executed', observedSourceFiles: evidenceFiles,
  rows, failures, unresolvedMakeReferences: partial,
}, null, 2) + '\n');
