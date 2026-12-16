// Role: text-parses one Lean 4 Lake project into a declaration-level dependency graph without elaborating it; made for
//   the Alpöge December proofs (docs/alpoge/README.md), whose names are scrambled and whose source is unlicensed.
// Contract: `node scripts/leandag.mjs <projectDir> <out.json>` reads <projectDir>/src/**/*.lean and writes a summary
//   (declaration counts by kind, edges, roots, reachable counts at four levels: exact, narrow, strict, upper;
//   resolution counters; novelty proxies) to out.json, and the node and edge list to out.graph.json. Roots are the
//   declarations under src/Statements/. The summary's unresolvedSamples and thinSamples quote source fragments: strip
//   them before anything lands, as docs/alpoge/stats/ does.
// Invariant: read-only on the project. Every result is a text parse, unconfirmed until checked against a compiled
//   export; resolution misses and over-links are counted in the summary, never hidden. A name resolves only to a
//   declaration in the referring file's import closure; a locally bound name shadows a global one.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [projDir, outPath] = process.argv.slice(2);
const srcDir = path.join(projDir, 'src');

function walk(d, acc = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, acc); else if (e.name.endsWith('.lean')) acc.push(p);
  }
  return acc;
}

// Strip comments and string contents (keep quotes so notation symbols survive in their own pass).
function stripComments(s) {
  let out = '', i = 0, depth = 0;
  while (i < s.length) {
    if (depth > 0) {
      if (s.startsWith('/-', i)) { depth++; i += 2; continue; }
      if (s.startsWith('-/', i)) { depth--; i += 2; continue; }
      if (s[i] === '\n') out += '\n';
      i++; continue;
    }
    if (s.startsWith('/-', i)) { depth = 1; i += 2; continue; }
    if (s.startsWith('--', i)) { while (i < s.length && s[i] !== '\n') i++; continue; }
    out += s[i++];
  }
  return out;
}

const ID = String.raw`(?:«[^»\n]*»|[\p{L}_][\p{L}\p{N}_'!?₀-ₜᵢ-ᵪⱼ]*)`;
const TOK = new RegExp(String.raw`(?<![\p{L}\p{N}_'])[@.]?${ID}(?:\.${ID})*`, 'gu');
const MODS = String.raw`(?:(?:private|protected|noncomputable|partial|unsafe|nonrec|public|meta)\s+)*`;
const ATTR = String.raw`(?:@\[(?:[^\]\[]|\[[^\]]*\])*\]\s*)*`;
const DECL = new RegExp(String.raw`^(${ATTR})${MODS}(theorem|lemma|def|abbrev|instance|structure|class inductive|class|inductive|opaque|axiom|example|irreducible_def)\b(.*)$`, 'u');
const CMD = /^(@\[|namespace\b|section\b|end\b|open\b|variable\b|set_option\b|attribute\b|universe\b|mutual\b|local\b|scoped\b|notation\b|infix|prefix|postfix|macro|syntax|elab|export\b|import\b|public\b|private\b|protected\b|noncomputable\b|theorem\b|lemma\b|def\b|abbrev\b|instance\b|structure\b|class\b|inductive\b|opaque\b|axiom\b|example\b|irreducible_def\b|module\b|#|deriving\b|omit\b|include\b|unseal\b|seal\b|alias\b)/;
const IMPLICIT_ATTR = /\b(simp|ext|norm_cast|push_cast|fun_prop|continuity|measurability|aesop|gcongr|positivity|norm_num|coe|instance|default_instance|simps|bound|mono|field_simps|reassoc|to_additive|elementwise|nontriviality)\b/;

const files = walk(srcDir).sort();
const decls = []; // {id,name,kind,file,line,header,body,attrs,implicit,private}
const byName = new Map(); // full name -> [declIdx]
const aliasOf = new Map(); // alias full name -> declIdx (fields, ctors)
const fileInfo = new Map(); // rel -> {imports, hash, notations:[{sym,body}]}
const attrCmds = []; // {file, names}

for (const f of files) {
  const rel = path.relative(srcDir, f).replace(/\\/g, '/');
  const raw = fs.readFileSync(f, 'utf8');
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  const text = stripComments(raw);
  const lines = text.split('\n');
  const imports = [];
  const notations = [];
  const scope = []; // {kind:'ns'|'sec'|'mutual', name, opens:[]}
  const fileOpens = [];
  const curNs = () => scope.filter(s => s.kind === 'ns').map(s => s.name).join('.');
  const curOpens = () => fileOpens.concat(...scope.map(s => s.opens));
  let cur = null; // current decl being accumulated
  let inStructBody = null;
  const flush = () => { if (cur) { cur.body = cur.bodyLines.join('\n'); delete cur.bodyLines; cur = null; } inStructBody = null; };
  for (let ln = 0; ln < lines.length; ln++) {
    const line = lines[ln];
    const top = line.length > 0 && !/^\s/.test(line);
    if (top && CMD.test(line)) {
      // a new command starts
      const m = line.match(DECL);
      if (m) {
        flush();
        const attrs = (m[1] || '').trim();
        const kind = m[2];
        let rest = m[3].trim();
        let name = null;
        const nm = rest.match(new RegExp(String.raw`^(${ID}(?:\.${ID})*)`, 'u'));
        if (nm && !(kind === 'instance' && /^(priority|:)/.test(rest))) name = nm[1];
        if (kind === 'instance' && nm && /^\(priority/.test(rest)) name = null;
        const ns = curNs();
        let full;
        if (!name || kind === 'example') full = `${ns ? ns + '.' : ''}_anon.${rel}:${ln + 1}`;
        else if (name.startsWith('_root_.')) full = name.slice(7);
        else full = ns ? `${ns}.${name}` : name;
        const isPrivate = /^\s*(@\[[^\]]*\]\s*)*(\w+\s+)*private\b/.test(line);
        cur = {
          id: decls.length, name: full, kind, file: rel, line: ln + 1, attrs,
          implicit: IMPLICIT_ATTR.test(attrs) || kind === 'instance', private: isPrivate,
          ns, opens: curOpens(), bodyLines: [line.slice(m.index + (m[1] || '').length)],
        };
        decls.push(cur);
        if (!byName.has(full)) byName.set(full, []);
        byName.get(full).push(cur.id);
        if (kind === 'structure' || kind === 'class') {
          inStructBody = cur;
          aliasOf.set(full + '.mk', cur.id);
        }
        continue;
      }
      flush();
      let mm;
      if ((mm = line.match(/^import\s+(.*)$/)) || (mm = line.match(/^public\s+import\s+(.*)$/)) || (mm = line.match(/^(?:public\s+)?meta\s+import\s+(.*)$/))) {
        for (const t of mm[1].trim().split(/\s+/)) imports.push(t);
      } else if ((mm = line.match(/^namespace\s+(\S+)/))) {
        scope.push({ kind: 'ns', name: mm[1], opens: [] });
      } else if (/^(?:@\[[^\]]*\]\s*)?(?:public\s+|noncomputable\s+)*section\b/.test(line)) {
        const sn = line.replace(/^.*section\s*/, '').trim();
        scope.push({ kind: 'sec', name: sn, opens: [] });
      } else if (/^mutual\b/.test(line)) {
        scope.push({ kind: 'mutual', name: '', opens: [] });
      } else if ((mm = line.match(/^end\b\s*(\S*)/))) {
        const nm2 = mm[1];
        if (nm2) {
          // pop until a scope whose name matches (namespaces may be dotted: end A.B closes namespace A.B)
          while (scope.length) { const s = scope.pop(); if (s.name === nm2) break; }
        } else if (scope.length) scope.pop();
      } else if ((mm = line.match(/^open\s+(.*)$/))) {
        let body = mm[1].replace(/\bin\s*$/, '').replace(/\bscoped\b/g, '');
        body = body.replace(/\([^)]*\)/g, '').replace(/hiding.*$/, '').replace(/renaming.*$/, '');
        const target = scope.length ? scope[scope.length - 1].opens : fileOpens;
        for (const t of body.trim().split(/\s+/)) if (t) target.push(t);
      } else if ((mm = line.match(/^attribute\s*\[([^\]]*)\]\s*(.*)$/))) {
        if (IMPLICIT_ATTR.test(mm[1])) attrCmds.push({ file: rel, ns: curNs(), opens: curOpens(), names: mm[2].trim().split(/\s+/) });
      } else if ((mm = line.match(/^(?:local\s+|scoped\s+)?(?:notation|infixl?|infixr|prefix|postfix|macro)\b(?::\d+)?[^"]*"([^"]+)"(.*)$/))) {
        // collect the notation body (this line and its indented continuation)
        let body = mm[2];
        let k = ln + 1;
        while (k < lines.length && (lines[k] === '' || /^\s/.test(lines[k]))) body += '\n' + lines[k++];
        notations.push({ sym: mm[1].trim(), body, ns: curNs(), opens: curOpens(), line: ln + 1 });
      }
      continue;
    }
    if (cur) {
      cur.bodyLines.push(line);
      if (inStructBody) {
        let fm;
        if ((fm = line.match(new RegExp(String.raw`^\s{2,4}(${ID})\s*::`, 'u')))) aliasOf.set(inStructBody.name + '.' + fm[1], inStructBody.id);
        else if ((fm = line.match(new RegExp(String.raw`^\s{2,4}\[?(${ID})(?:\s+${ID})*\s*:(?!=)`, 'u')))) aliasOf.set(inStructBody.name + '.' + fm[1], inStructBody.id);
        else if ((fm = line.match(new RegExp(String.raw`^\s{2,4}\((${ID})\s*:`, 'u')))) aliasOf.set(inStructBody.name + '.' + fm[1], inStructBody.id);
      }
      if (cur.kind === 'inductive' || cur.kind === 'class inductive') {
        const cm = line.match(new RegExp(String.raw`^\s*\|\s*(${ID})`, 'u'));
        if (cm) aliasOf.set(cur.name + '.' + cm[1], cur.id);
      }
    }
  }
  flush();
  fileInfo.set(rel, { imports, hash, notations, lines: raw.split('\n').length });
}

// Per-file transitive import closure as bitsets: a file can only name declarations from itself or what it imports.
const fileList = [...fileInfo.keys()];
const fileNo = new Map(fileList.map((r, i) => [r, i]));
const modOf0 = rel => rel.replace(/\.lean$/, '').replace(/\//g, '.');
const relOfMod0 = new Map(fileList.map(r => [modOf0(r), r]));
const W = Math.ceil(fileList.length / 32);
const clos = new Array(fileList.length).fill(null);
function closOf(i) {
  if (clos[i]) return clos[i];
  const bs = new Uint32Array(W); bs[i >> 5] |= 1 << (i & 31);
  clos[i] = bs; // provisional, imports are acyclic in a valid project
  for (const im of fileInfo.get(fileList[i]).imports) { const r = relOfMod0.get(im); if (r === undefined) continue; const c = closOf(fileNo.get(r)); for (let k = 0; k < W; k++) bs[k] |= c[k]; }
  return bs;
}
const visible = (fileRel, id) => { const c = closOf(fileNo.get(fileRel)); const j = fileNo.get(decls[id].file); return (c[j >> 5] >>> (j & 31)) & 1; };

// Index for last-component resolution of scrambled names.
const lastIdx = new Map();
const addLast = (full, id) => {
  const last = full.slice(full.lastIndexOf('.') + 1);
  if (!lastIdx.has(last)) lastIdx.set(last, new Set());
  lastIdx.get(last).add(id);
};
for (const [n, ids] of byName) for (const id of ids) addLast(n, id);
for (const [n, id] of aliasOf) addLast(n, id);
const SCRAMBLED = /^[wvVW]\d{6}$/;

let curFile = null;
function lookupExact(n) {
  let r = byName.has(n) ? byName.get(n) : aliasOf.has(n) ? [aliasOf.get(n)] : null;
  if (r && curFile) { r = r.filter(id => visible(curFile, id)); if (!r.length) r = null; }
  return r;
}
function prefixesFor(ns, declName, opens) {
  const P = [];
  const add = p => { if (!P.includes(p)) P.push(p); };
  const chain = n => { const parts = n ? n.split('.') : []; for (let k = parts.length; k > 0; k--) add(parts.slice(0, k).join('.')); };
  chain(declName ? declName.split('.').slice(0, -1).join('.') : '');
  chain(ns);
  add('');
  for (const o of opens) { add(o); const parts = ns ? ns.split('.') : []; for (let k = parts.length; k > 0; k--) add(parts.slice(0, k).join('.') + '.' + o); }
  return P;
}
const stats = { headHits: 0, boundSkipped: 0, narrowed: 0, wide: 0, tokens: 0, scrambledTokens: 0, scrambledUnresolved: 0, viaLast: 0, ambiguous: 0, unresolvedSamples: [] };
let lastHit = false;
function resolve(tok, P, selfId, fileRel) {
  curFile = fileRel; lastHit = false;
  let t = tok.replace(/^@/, '');
  const leadingDot = t.startsWith('.');
  if (leadingDot) t = t.slice(1);
  const parts = t.split('.');
  const hasScr = parts.some(p => SCRAMBLED.test(p));
  if (hasScr) stats.scrambledTokens++;
  if (t.startsWith('_root_.')) { const r = lookupExact(t.slice(7)); if (r) return r; }
  if (!leadingDot) {
    for (const p of P) { const r = lookupExact(p ? `${p}.${t}` : t); if (r) return pick(r, fileRel); }
    // dot access on a resolved head (a declaration applied by field notation): the longest prefix that names one
    for (let k = parts.length - 1; k >= 1; k--) {
      const head = parts.slice(0, k).join('.');
      for (const p of P) { const r = lookupExact(p ? `${p}.${head}` : head); if (r) { stats.headHits++; return pick(r, fileRel); } }
    }
    // dot access on a local: try tails
    for (let k = 1; k < parts.length; k++) {
      const tail = parts.slice(k).join('.');
      for (const p of P) { const r = lookupExact(p ? `${p}.${tail}` : tail); if (r) return pick(r, fileRel); }
    }
  }
  // last component index: scrambled names only
  const last = parts[parts.length - 1];
  if (SCRAMBLED.test(last) && lastIdx.has(last)) {
    const s = [...lastIdx.get(last)].filter(id => visible(fileRel, id) && id !== selfId);
    if (s.length) {
      stats.viaLast++; lastHit = true;
      if (s.length > 1) stats.ambiguous++;
      return s;
    }
  }
  if (hasScr) { stats.scrambledUnresolved++; if (stats.unresolvedSamples.length < 30) stats.unresolvedSamples.push(`${fileRel}: ${tok}`); }
  return null;
}
function pick(ids, fileRel) {
  if (ids.length === 1) return ids;
  const same = ids.filter(i => decls[i].file === fileRel);
  if (same.length) return same;
  const pub = ids.filter(i => !decls[i].private);
  if (pub.length) stats.ambiguous++;
  return pub.length ? pub : ids;
}

// header = text before the first ':=' or ' where' or '|' at top level (approximation)
function splitHeader(body) {
  const m = body.search(/:=|\bwhere\b|^\s*\|/m);
  return m < 0 ? [body, ''] : [body.slice(0, m), body.slice(m)];
}

const edges = new Map(); // id -> Set(target ids)
const narrowEdges = new Map(); // all edges but the ambiguous guesses left wide
const exactEdges = new Map(); // edges resolved by qualified name, without the last-component guess
const headerRefs = new Map(); // id -> Set (refs in statement/type)
const mathlibTokens = new Map(); // id -> count of unresolved non-scrambled qualified tokens (proxy for Mathlib use)
for (const d of decls) {
  const P = prefixesFor(d.ns, d.name, d.opens);
  const [header, rest] = splitHeader(d.body);
  const hdr = new Set(); const all = new Set(); const ex = new Set(); const nar = new Set();
  let ml = 0;
  const headerStripped = header.replace(new RegExp(String.raw`^\s*${MODS}(theorem|lemma|def|abbrev|instance|structure|class inductive|class|inductive|opaque|axiom|example|irreducible_def)\s+(?:${ID}(?:\.${ID})*)?`, 'u'), '');
  const pending = []; const exactNames = new Set();
  // locally bound names shadow globals: header binders, fun/forall/exists binders, have/obtain/intro/cases patterns
  const bound = new Set();
  const SC = /(?<![\p{L}\p{N}_'.])[wvVW]\d{6}(?![\p{L}\p{N}_'.])/gu;
  const take = span => { for (const b of span.matchAll(SC)) bound.add(b[0]); };
  const binderGroups = span => { for (const m of span.matchAll(/[({⦃]\s*((?:[\p{L}_][\p{L}\p{N}_']*\s+)*[\p{L}_][\p{L}\p{N}_']*)\s*:(?!=)/gu)) take(m[1]); };
  binderGroups(headerStripped);
  const stripAsc = t => t.replace(/:[^,()]*(?=[),]|$)/g, ' ');
  const lineRules = [
    [/\b(?:fun|λ)\s+([^\n]*?)(?:=>|↦)/gu, t => { binderGroups(t); take(stripAsc(t.replace(/[({⦃][^)}⦄]*:[^)}⦄]*[)}⦄]/g, m => m.replace(/:.*$/, '')))); }],
    [/(?:∀|∃!?|Π|Σ|⨆|⨅|∑|∏|⋃|⋂)\s*([^,\n]*?),/gu, t => { binderGroups(t); take(stripAsc(t.replace(/[({⦃][^)}⦄]*:[^)}⦄]*[)}⦄]/g, m => m.replace(/:.*$/, '')).replace(/\b(in|∈)\b.*$/, ''))); }],
    [/\b(?:have|haveI|let|letI|set|show_term|replace|by_contra!?|by_cases|wlog|ext1?|funext|next|case\s+\S+)\s+([^\n]*?)(?=\s:(?!=)|:=|=>|\bwith\b|$)/gmu, t => take(t)],
    [/\b(?:obtain|rcases|rintro|intro|intros|choose!?)\s+([^\n]*?)(?=\s:(?!=)|:=|\busing\b|;|<;>|$)/gmu, t => take(t)],
    [/\b(?:with|generalizing)\s+([^\n]*?)(?==>|$)/gmu, t => take(t)],
    [/^\s*\|\s*\S+\s+([^\n]*?)=>/gmu, t => take(t)],
  ];
  for (const [re, fn] of lineRules) for (const m of d.body.matchAll(re)) fn(m[1]);
  for (const [txt, set] of [[headerStripped, hdr], [rest, null]]) {
    for (const m of txt.replace(/"(?:[^"\\]|\\.)*"/g, '""').matchAll(TOK)) {
      stats.tokens++;
      if (bound.has(m[0])) { stats.boundSkipped++; continue; }
      const r = resolve(m[0], P, d.id, d.file);
      if (r) {
        if (lastHit && r.length > 1) { pending.push([r, set]); continue; }
        for (const id of r) if (id !== d.id) { all.add(id); nar.add(id); if (!lastHit && r.length === 1) { ex.add(id); exactNames.add(decls[id].name); } if (set) set.add(id); }
      }
      else if (/^[@]?[A-Z]/.test(m[0]) && !/[wvV]\d{6}/.test(m[0])) ml++;
    }
  }
  // ambiguous field-notation guesses: keep candidates whose namespace is a type or name this declaration already names exactly
  const nsChain = new Set(); { const p = d.name.split('.'); for (let k = 1; k < p.length; k++) nsChain.add(p.slice(0, k).join('.')); }
  for (const [r, set] of pending) {
    const parent = id => decls[id].name.slice(0, decls[id].name.lastIndexOf('.'));
    let keep = r.filter(id => exactNames.has(parent(id)) || nsChain.has(parent(id)));
    const narrowed = keep.length > 0;
    if (narrowed) stats.narrowed++; else { keep = r; stats.wide++; }
    for (const id of keep) if (id !== d.id) { all.add(id); if (narrowed) nar.add(id); if (set) set.add(id); }
  }
  edges.set(d.id, all); exactEdges.set(d.id, ex); narrowEdges.set(d.id, nar); headerRefs.set(d.id, hdr); mathlibTokens.set(d.id, ml);
}
// notations: decls whose body mentions the symbol get edges to the notation's referents
const symRefs = []; // {sym, file, ids:Set}
for (const [rel, fi] of fileInfo) for (const n of fi.notations) {
  const P = prefixesFor(n.ns, '', n.opens);
  const ids = new Set();
  for (const m of n.body.matchAll(TOK)) { const r = resolve(m[0], P, -1, rel); if (r) r.forEach(i => ids.add(i)); }
  if (ids.size) symRefs.push({ sym: n.sym, file: rel, ids });
}
let notationEdges = 0;
if (symRefs.length) {
  const bySym = new Map();
  for (const s of symRefs) { if (!bySym.has(s.sym)) bySym.set(s.sym, []); bySym.get(s.sym).push(s); }
  for (const d of decls) {
    for (const [sym, list] of bySym) {
      if (!d.body.includes(sym)) continue;
      // prefer a same-file notation (local notation), else all
      const same = list.filter(s => s.file === d.file);
      for (const s of (same.length ? same : list)) for (const id of s.ids) if (id !== d.id && visible(d.file, id)) { edges.get(d.id).add(id); exactEdges.get(d.id).add(id); narrowEdges.get(d.id).add(id); notationEdges++; }
    }
  }
}
// attribute [simp] foo commands mark foo implicit
for (const a of attrCmds) {
  const P = prefixesFor(a.ns, '', a.opens);
  for (const n of a.names) { const r = resolve(n, P, -1, a.file); if (r) r.forEach(i => { decls[i].implicit = true; }); }
}

// file-level import closure from Main + Statements
const modOf = rel => rel.replace(/\.lean$/, '').replace(/\//g, '.');
const relOfMod = new Map([...fileInfo.keys()].map(r => [modOf(r), r]));
const rootFiles = [...fileInfo.keys()].filter(r => r === 'Main.lean' || r.startsWith('Statements/'));
const fileReach = new Set();
{
  const st = [...rootFiles];
  while (st.length) { const r = st.pop(); if (fileReach.has(r)) continue; fileReach.add(r); for (const im of fileInfo.get(r).imports) { const t = relOfMod.get(im); if (t) st.push(t); } }
}

// roots: every declaration in Statements/
const roots = decls.filter(d => d.file.startsWith('Statements/')).map(d => d.id);
function closure(seed, extraRule, E = edges) {
  const reach = new Set();
  const st = [...seed];
  const grow = () => { while (st.length) { const i = st.pop(); if (reach.has(i)) continue; reach.add(i); for (const j of E.get(i)) if (!reach.has(j)) st.push(j); } };
  grow();
  if (extraRule) {
    let changed = true;
    while (changed) {
      changed = false;
      for (const d of decls) if (!reach.has(d.id) && extraRule(d, reach)) { st.push(d.id); changed = true; }
      grow();
    }
  }
  return reach;
}
// strict: explicit references, plus instances whose class head is reachable (typeclass search is implicit)
const instRule = (d, reach) => {
  if (d.kind !== 'instance' || !fileReach.has(d.file)) return false;
  const h = [...headerRefs.get(d.id)];
  return h.length > 0 && h.some(i => reach.has(i) && ['class', 'structure', 'def', 'abbrev', 'inductive', 'class inductive'].includes(decls[i].kind));
};
const strict = closure(roots, instRule);
const exactOnly = closure(roots, instRule, exactEdges);
const narrow = closure(roots, instRule, narrowEdges);
// mid: + implicit-attribute lemmas (simp, ext, ...) in reachable files whose statement mentions only reachable project decls
const midRule = (d, reach) => instRule(d, reach) || (d.implicit && fileReach.has(d.file) && [...headerRefs.get(d.id)].every(i => reach.has(i)));
const mid = closure(roots, midRule);
// upper: + every implicit-attribute declaration in a reachable file, + everything a notation in a reachable file refers to
const upperRule = (d, reach) => (d.implicit && fileReach.has(d.file));
const upper = closure(roots, upperRule);

const kinds = {};
for (const d of decls) { kinds[d.kind] = (kinds[d.kind] || 0) + 1; }
const DEFK = new Set(['def', 'abbrev', 'structure', 'class', 'inductive', 'class inductive', 'opaque', 'irreducible_def']);
const THMK = new Set(['theorem', 'lemma']);
const summarize = reach => {
  const r = { decls: reach.size, theorems: 0, defs: 0, instances: 0 };
  for (const i of reach) { const k = decls[i].kind; if (THMK.has(k)) r.theorems++; else if (DEFK.has(k)) r.defs++; else if (k === 'instance') r.instances++; }
  return r;
};
// novelty proxies over the strict-reachable set
let thmWithProjDef = 0, thmReach = 0;
const reachDefsUsedInStatements = new Set();
for (const i of strict) {
  const d = decls[i];
  if (!THMK.has(d.kind)) continue;
  thmReach++;
  const defsInHdr = [...headerRefs.get(i)].filter(j => DEFK.has(decls[j].kind) || decls[j].kind === 'instance');
  if (defsInHdr.length) { thmWithProjDef++; defsInHdr.forEach(j => reachDefsUsedInStatements.add(j)); }
}
// thin aliases: a def/abbrev whose value is a single non-project identifier, possibly applied to its own binders
let thinAlias = 0; const thinSamples = [];
for (const i of strict) {
  const d = decls[i];
  if (!(d.kind === 'def' || d.kind === 'abbrev')) continue;
  const m = d.body.match(/:=\s*([^\n]*)\s*$/);
  if (!m) continue;
  const v = m[1].trim();
  if (new RegExp(String.raw`^@?${ID}(?:\.${ID})+(?:\s+${ID})*$`, 'u').test(v) && edges.get(i).size === 0) { thinAlias++; if (thinSamples.length < 15) thinSamples.push(`${d.name} := ${v}`); }
}
// dead code by file
const deadByFile = {};
for (const d of decls) if (!upper.has(d.id)) { deadByFile[d.file] = (deadByFile[d.file] || 0) + 1; }
const liveFiles = new Set([...strict].map(i => decls[i].file));
let edgeCount = 0; for (const s of edges.values()) edgeCount += s.size;
let lineTotal = 0; for (const fi of fileInfo.values()) lineTotal += fi.lines;

const out = {
  project: path.basename(projDir),
  files: fileInfo.size, lines: lineTotal,
  filesImportReachable: fileReach.size,
  filesWithStrictReachableDecl: liveFiles.size,
  decls: decls.length, kinds, edges: edgeCount, notationEdges,
  roots: roots.length,
  reach: { exactOnly: summarize(exactOnly), narrow: summarize(narrow), strict: summarize(strict), mid: summarize(mid), upper: summarize(upper) },
  resolution: { headPrefixHits: stats.headHits, boundLocalSkipped: stats.boundSkipped, tokens: stats.tokens, scrambledTokens: stats.scrambledTokens, scrambledUnresolved: stats.scrambledUnresolved, viaLastComponent: stats.viaLast, ambiguous: stats.ambiguous, ambiguousNarrowed: stats.narrowed, ambiguousLeftWide: stats.wide, unresolvedSamples: stats.unresolvedSamples },
  duplicateFullNames: [...byName.values()].filter(v => v.length > 1).length,
  novelty: { reachableTheorems: thmReach, theoremsStatedWithProjectDefs: thmWithProjDef, projectDefsInReachableStatements: reachDefsUsedInStatements.size, thinAliasDefs: thinAlias, thinSamples },
  deadFilesWhole: Object.entries(deadByFile).filter(([f, n]) => n === decls.filter(d => d.file === f).length).length,
};
fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
// node and edge dump for cross-project work
const dump = { files: Object.fromEntries([...fileInfo].map(([r, fi]) => [r, { hash: fi.hash, imports: fi.imports }])), decls: decls.map(d => [d.name, d.kind, d.file, d.line, exactOnly.has(d.id) ? 4 : narrow.has(d.id) ? 3 : strict.has(d.id) ? 2 : mid.has(d.id) ? 1 : upper.has(d.id) ? 0 : -1, [...edges.get(d.id)], [...headerRefs.get(d.id)]]) };
fs.writeFileSync(outPath.replace(/\.json$/, '.graph.json'), JSON.stringify(dump));
console.log(JSON.stringify({ project: out.project, decls: out.decls, edges: out.edges, reach: out.reach, res: { scr: stats.scrambledTokens, unres: stats.scrambledUnresolved, bound: stats.boundSkipped, amb: stats.ambiguous, narrowed: stats.narrowed, wide: stats.wide } }));
