#!/usr/bin/env node
// type.mjs — deal a font pairing from library/type.json (see references/typography.md).
//
//   node scripts/type.mjs deal --kind product --mood warm,refined [--creativity 3] [--bold] [--count 3] [--history <file>]
//   node scripts/type.mjs css <id> [--kind product]      the <link> tags + the :root block to paste
//   node scripts/type.mjs list [--kind product] [--mood warm]
//
// Kinds: product · service · software · tech · gaming.  Moods: precise technical calm friendly bold trusted
// playful warm refined classic.  Deal, don't pick by taste: the dealer scores every pairing for the brief,
// skips the ones used recently (history, default ~/.cache/web-interaction-v2/type-history.json) and records
// the choice, so two builds in a row never share a face. Creativity 1–3 deals only the rasya-taste pairings;
// 4–5 may also deal the expressive display faces. --bold deals only the heavy/condensed set (Anton, League Gothic,
// Antonio, Big Shoulders, Archivo Black), which is also in the normal pool for the mood `bold`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const LIB = JSON.parse(fs.readFileSync(path.join(here, '..', 'library', 'type.json'), 'utf8'));
const KINDS = ['product', 'service', 'software', 'tech', 'gaming'];
const args = parseArgs(process.argv.slice(2), { creativity: '3', count: '3' });
const cmd = args._[0];
const histFile = args.history || path.join(process.env.WIV2_HOME || path.join(os.homedir(), '.cache', 'web-interaction-v2'), 'type-history.json');

const FALLBACK = { serif: 'Georgia, serif', slab: 'Georgia, serif', mono: 'ui-monospace, monospace', sans: 'system-ui, sans-serif' };
const fb = (t, role) => (role === 'mono' ? FALLBACK.mono : (role === 'display' && ['serif', 'slab'].includes(t.class)) ? FALLBACK.serif : FALLBACK.sans);
const plus = (s) => s.replace(/ /g, '+');

function familyParam(name, weights) {
  const w = [...new Set(weights)].sort((a, b) => a - b);
  return w.length === 1 && w[0] === 400 ? `family=${plus(name)}` : `family=${plus(name)}:wght@${w.join(';')}`;
}
function fontLink(t) {
  const fam = new Map();
  const add = (f) => { if (f && f.family) fam.set(f.family, [...(fam.get(f.family) || []), ...(f.w || [400])]); };
  add(t.display); add(t.text); add(t.mono);
  return 'https://fonts.googleapis.com/css2?' + [...fam].map(([n, w]) => familyParam(n, w)).join('&') + '&display=swap';
}
function css(t, kind) {
  const techy = ['tech', 'software', 'gaming'].includes(kind);
  const weight = t.display.w.length === 1 ? t.display.w[0] : techy ? (t.display.tech || 500) : 400;
  return [
    `<!-- type: ${t.id} (${t.display.family} / ${t.text.family} / ${t.mono.family}) — ${t.suits} -->`,
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    `<link rel="stylesheet" href="${fontLink(t)}">`,
    '',
    ':root {',
    `  --font-display: "${t.display.family}", ${fb(t, 'display')};`,
    `  --font-body: "${t.text.family}", ${fb(t, 'text')};`,
    `  --font-mono: "${t.mono.family}", ${fb(t, 'mono')};`,
    `  --display-weight: ${weight};`,
    `  --display-tracking: ${t.display.tracking ?? -0.02}em;`,
    `  --display-tracking-xl: ${t.display.trackingXl ?? -0.03}em;`,
    `  --display-stretch: ${t.display.stretch || '100%'};`,
    `  --display-case: ${t.display.case || 'none'};`,
    `  --display-leading: ${t.display.leading || 'var(--lh-snug)'};`,
    '}',
  ].join('\n');
}
const readHist = () => { try { return JSON.parse(fs.readFileSync(histFile, 'utf8')); } catch { return []; } };
const score = (t, kind, moods) => (t.kinds[kind] || 0) * 2 + t.moods.filter((m) => moods.includes(m)).length * 1.5 + Math.random() * 0.9;

if (cmd === 'list') {
  const moods = String(args.mood || '').split(',').filter(Boolean);
  LIB.filter((t) => (!args.kind || (t.kinds[args.kind] || 0) > 0) && (!moods.length || moods.some((m) => t.moods.includes(m))))
    .forEach((t) => console.log(`${t.id.padEnd(16)} ${t.display.family.padEnd(22)} / ${t.text.family.padEnd(18)} / ${t.mono.family.padEnd(15)} ${t.expressive ? '[expressive] ' : ''}${t.bold ? '[bold] ' : ''}${t.moods.join(',')} — ${t.suits}`));
} else if (cmd === 'deal') {
  const kind = args.kind;
  if (!KINDS.includes(kind)) { console.error(`--kind must be one of ${KINDS.join(', ')}`); process.exit(2); }
  const moods = String(args.mood || '').split(',').filter(Boolean);
  const c = +args.creativity, hist = readHist(), recent = new Set(hist.slice(-8).map((h) => h.id));
  const pool = LIB.filter((t) => (c >= 4 || !t.expressive) && (!args.bold || t.bold) && !recent.has(t.id) && ((t.kinds[kind] || 0) > 0 || moods.some((m) => t.moods.includes(m))));
  const ranked = pool.map((t) => ({ t, s: score(t, kind, moods) + (c >= 5 && t.expressive ? 1 : 0) })).sort((a, b) => b.s - a.s).slice(0, +args.count);
  if (!ranked.length) { console.error('nothing to deal: widen --mood or clear the history'); process.exit(1); }
  ranked.forEach(({ t }, i) => console.log(`${i ? '  ' : '→ '}${t.id.padEnd(16)} ${t.display.family} / ${t.text.family} / ${t.mono.family} — ${t.suits}`));
  fs.mkdirSync(path.dirname(histFile), { recursive: true });
  fs.writeFileSync(histFile, JSON.stringify([...hist, { id: ranked[0].t.id, kind, at: new Date().toISOString() }].slice(-40), null, 1));
  console.log(`\nTake the first (→). Next: node scripts/type.mjs css ${ranked[0].t.id} --kind ${kind}`);
} else if (cmd === 'css') {
  const t = LIB.find((x) => x.id === args._[1]);
  if (!t) { console.error(`unknown pairing ${args._[1]} (see: type.mjs list)`); process.exit(2); }
  console.log(css(t, args.kind || 'product'));
} else {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 12).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
}
