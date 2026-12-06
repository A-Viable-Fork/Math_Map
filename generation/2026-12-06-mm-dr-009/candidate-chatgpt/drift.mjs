// Role: Extract and compare pinned Android enforcement units.
// Contract: pass units.json, sources.json, and optionally a verified content-addressed cache.
// Invariant: a changed token stream is a review event, with bearing decided separately.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

export function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

const lexical = /\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|"""[\s\S]*?"""|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[^\r\n]|[^'\\\r\n])'/g;

function mask(text, policy) {
  const blank = part => part.replace(/[^\r\n]/g, ' ');
  if (policy) return text.replace(/#[^\r\n]*/g, blank);
  return text.replace(lexical, blank);
}

function tokens(text, policy) {
  const plain = /[\p{L}\p{N}_$]+|>>>?=?|<<=?|[-+&|]{2}|[=!<>+\-*/%&|^]=|->|::|\.\.\.|[^\s]/gu;
  if (policy) return Array.from(mask(text, true).matchAll(plain), match => match[0]);
  const parts = [];
  let offset = 0;
  for (const match of text.matchAll(lexical)) {
    parts.push(...text.slice(offset, match.index).match(plain) ?? []);
    if (!match[0].startsWith('//') && !match[0].startsWith('/*')) parts.push(match[0]);
    offset = match.index + match[0].length;
  }
  parts.push(...text.slice(offset).match(plain) ?? []);
  return parts;
}

function pairEnd(text, at, open, close) {
  let depth = 0;
  for (let i = at; i < text.length; i++) {
    if (text[i] === open) depth++;
    if (text[i] === close && --depth === 0) return i;
  }
  return -1;
}

export function prepare(text, policy = false) {
  return { text, masked: mask(text, policy), policy };
}

export function extract(prepared, selector) {
  const { text, masked, policy } = prepared;
  const matches = [];
  for (const match of masked.matchAll(new RegExp(selector.anchor, 'gm'))) {
    let first = match.index;
    let last = first + match[0].length - 1;
    let signature;
    if (selector.kind === 'method') {
      const open = first + match[0].lastIndexOf('(');
      const close = pairEnd(masked, open, '(', ')');
      if (open < first || close < 0) continue;
      if (selector.parameters &&
          !new RegExp(selector.parameters).test(masked.slice(open + 1, close))) continue;
      const tail = /^[^;{}]*\{/.exec(masked.slice(close + 1));
      if (!tail) continue;
      const body = close + tail[0].length;
      last = pairEnd(masked, body, '{', '}');
      if (last < 0) continue;
      signature = text.slice(first, body).trim().replace(/\s+/g, ' ');
    } else if (selector.kind === 'semicolon') {
      last = masked.indexOf(';', first + match[0].length - 1);
      if (last < 0) continue;
    } else if (selector.kind === 'through') {
      const terminal = new RegExp(selector.end, 'm').exec(masked.slice(last + 1));
      if (!terminal) continue;
      last += terminal.index + terminal[0].length;
    } else if (selector.kind !== 'line') {
      throw new Error('Unknown selector kind ' + selector.kind);
    }
    if (selector.annotations) {
      while (first > 0) {
        const previous = text.lastIndexOf('\n', first - 2) + 1;
        if (!/^[ \t]*@\w+(?:\.\w+)*(?:\([^\r\n]*\))?[ \t]*\r?\n$/.test(
            text.slice(previous, first))) break;
        first = previous;
      }
    }
    const endOfLine = text.indexOf('\n', last);
    const chunk = text.slice(first, endOfLine === -1 ? text.length : endOfLine + 1);
    const startLine = text.slice(0, first).split('\n').length;
    const endLine = startLine + chunk.replace(/\n$/, '').split('\n').length - 1;
    if (selector.contains && !masked.slice(first, last + 1).includes(selector.contains)) continue;
    matches.push({
      lines: [startLine, endLine],
      signature,
      sha256: sha256(chunk),
      tokenSha256: sha256(JSON.stringify(tokens(chunk, policy))),
    });
  }
  return matches.length === 1 ? { status: 'located', ...matches[0] } :
    { status: matches.length === 0 ? 'absent' : 'ambiguous', matches: matches.length };
}

function urls(source) {
  const suffix = source.path.split('/').map(encodeURIComponent).join('/');
  const url = source.provider === 'gitiles'
    ? 'https://android.googlesource.com/' + source.repo + '/+/' + source.commit + '/' + suffix
    : 'https://raw.githubusercontent.com/' + source.repo + '/' + source.commit + '/' + suffix;
  return { url, request: source.provider === 'gitiles' ? url + '?format=TEXT' : url };
}

export async function readSource(source, cache) {
  const { url, request } = urls(source);
  let bytes;
  if (cache) {
    bytes = await readFile(resolve(cache, source.sha256));
  } else {
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await fetch(request, { signal: AbortSignal.timeout(45_000) });
        if (!response.ok) {
          const error = new Error('HTTP ' + response.status);
          error.status = response.status;
          const retryAfter = response.headers.get('retry-after');
          error.retryAfterMs = retryAfter === null ? 0 :
            (/^\d+$/.test(retryAfter) ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - Date.now());
          throw error;
        }
        const body = Buffer.from(await response.arrayBuffer());
        bytes = source.provider === 'gitiles' ? Buffer.from(body.toString(), 'base64') : body;
        break;
      } catch (error) {
        if (attempt === 4 || (error.status && error.status !== 429 && error.status < 500)) {
          throw new Error(request + ': ' + error.message, { cause: error });
        }
        const delay = Math.max(error.retryAfterMs || 0, 1000 * 2 ** attempt);
        await new Promise(done => setTimeout(done, Math.min(delay, 30_000)));
      }
    }
  }
  const hash = sha256(bytes);
  if (hash !== source.sha256) throw new Error('SHA-256 mismatch for ' + url + ': ' + hash);
  return { url, sha256: hash, text: bytes.toString('utf8') };
}

async function checkedFiles(sources, paths, cache) {
  const work = [];
  for (const path of paths) {
    for (const [ref, source] of Object.entries(sources.files[path])) {
      work.push({ path, ref, source });
    }
  }
  const byPath = new Map(paths.map(path => [path, {}]));
  let cursor = 0;
  await Promise.all(Array.from({ length: cache ? 8 : 2 }, async () => {
    while (cursor < work.length) {
      const { path, ref, source } = work[cursor++];
      const read = await readSource(source, cache);
      const policy = /\.(te|cil)$/.test(path) || /\/(seapp_contexts|te_macros)$/.test(path);
      byPath.get(path)[ref] = { ...read, prepared: prepare(read.text, policy) };
    }
  }));
  return byPath;
}

function classify(binding, definitions, files, from, to, aosp) {
  const changed = [];
  for (const { file, units } of binding.enforcementFiles) {
    const versions = files.get(file);
    const baseline = versions[from];
    const target = versions[to] ?? versions[aosp];
    if (baseline.sha256 === target.sha256) continue;
    const outcomes = units.map(id => {
      const unit = definitions[id];
      if (!unit.selector) return { id: unit.id, status: 'unlocated_baseline' };
      const old = extract(baseline.prepared, unit.selector);
      const next = extract(target.prepared, unit.selector);
      if (old.status !== 'located') {
        return { id: unit.id, status: 'unlocated_baseline', from: old };
      }
      if (unit.at?.[from]?.sha256 && old.sha256 !== unit.at[from].sha256) {
        throw new Error('Baseline unit hash mismatch for ' + unit.id);
      }
      let status;
      if (next.status === 'absent') status = 'not_found_at_selector';
      else if (next.status !== 'located') status = 'ambiguous';
      else if (old.sha256 === next.sha256) status = 'same_bytes';
      else if (old.tokenSha256 === next.tokenSha256) status = 'same_tokens';
      else status = 'changed';
      const { signature: oldSignature, ...oldReceipt } = old;
      const { signature: nextSignature, ...nextReceipt } = next;
      return { id: unit.id, status, from: oldReceipt, to: nextReceipt };
    });
    if (!outcomes.length) outcomes.push({ status: 'unlocated_baseline' });
    changed.push({ file, outcomes });
  }
  const statuses = changed.flatMap(file => file.outcomes.map(unit => unit.status));
  let classification = 'review';
  if (!binding.enforcementFiles.length) classification = 'not_applicable';
  else if (!changed.length) classification = 'file_same';
  else if (statuses.every(status => status === 'same_bytes' || status === 'same_tokens')) {
    classification = 'unit_same';
  } else if (statuses.includes('not_found_at_selector')) classification = 'unit_moved_or_gone';
  return { row: binding.row, entry: binding.entry, class: classification, changed };
}

export async function run(units, sources, cache) {
  const { baseline, aosp, lineage } = sources.refs;
  const paths = [...new Set(units.bindings.flatMap(binding =>
    binding.enforcementFiles.map(file => file.file)))];
  const files = await checkedFiles(sources, paths, cache);
  return {
    mark: 'GENERATED',
    refs: sources.refs,
    runs: [aosp, lineage].map(ref => ({
      from: baseline,
      ref,
      rows: units.bindings.map(binding => classify(binding, units.units, files, baseline, ref, aosp)),
    })),
  };
}

async function main() {
  const [unitsPath = resolve(here, 'units.json'),
    sourcesPath = resolve(here, 'sources.json'), cache] = process.argv.slice(2);
  const [units, sources] = await Promise.all([unitsPath, sourcesPath].map(async path =>
    JSON.parse(await readFile(path, 'utf8'))));
  process.stdout.write(JSON.stringify(await run(units, sources, cache), null, 2) + '\n');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await main();
}
