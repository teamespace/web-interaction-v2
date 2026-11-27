#!/usr/bin/env node
// type.mjs — deal a font pairing from library/type.json (see references/typography.md).
//
//   node scripts/type.mjs deal --kind product --mood warm,refined [--creativity 3] [--bold] [--count 3]
//                              [--history <file> | --no-history] [--seed <n>]
//   node scripts/type.mjs css <id> [--kind product] [--axes | --creativity 5]
//                                                        the <link> tags + the :root block to paste; --axes (auto at
//                                                        creativity 5) loads the display face's full wght/wdth range so
//                                                        scroll or the cursor can drive the axes (L5 type motion)
//   node scripts/type.mjs list [--kind product] [--mood warm] [--all]
//   node scripts/type.mjs urls [--kind product]          id + Google Fonts URL of every pairing (for validation)
//
// Kinds: product · service · software · tech · gaming.  Moods: precise technical calm friendly bold trusted
// playful warm refined classic.  Deal, don't pick by taste: the dealer scores every pairing for the brief
// (kind, mood, character), skips pairings and display faces used recently, never deals an "aiDefault" face or the
// starter's own default, and records the choice. Creativity 1–2 deals character 1–2; 3–5 deals character 2–3 and
// favours 3 more as creativity rises. History defaults to ~/.cache/web-interaction-v2/type-history.json; parallel
// builds must pass their own --history <project>/.type-history.json (or --seed n, which is deterministic and,
// without --history, reads/writes no history). --bold deals only the heavy/condensed set.
// Fallbacks after the dealt family are plain generics (serif / sans-serif / monospace): they only show while the
// webfont loads, and check.mjs tests the first family only.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const LIB = JSON.parse(fs.readFileSync(path.join(here, '..', 'library', 'type.json'), 'utf8'));
const KINDS = ['product', 'service', 'software', 'tech', 'gaming'];
const TECHY = ['tech', 'software', 'gaming'];
const args = parseArgs(process.argv.slice(2), { creativity: '3', count: '3' });
const cmd = args._[0];
const seeded = args.seed !== undefined && args.seed !== true;
const useHistory = !args['no-history'] && (args.history || !seeded);
const histFile = args.history || path.join(process.env.WIV2_HOME || path.join(os.homedir(), '.cache', 'web-interaction-v2'), 'type-history.json');

// The starter's default display face is never dealt (a build that keeps it looks unbuilt).
const STARTER_DISPLAY = (() => {
  try { return /--font-display:\s*["']([^"']+)/.exec(fs.readFileSync(path.join(here, '..', 'assets', 'starter', 'style.css'), 'utf8'))[1]; } catch { return 'Instrument Serif'; }
})();

const FALLBACK = { serif: 'serif', mono: 'monospace', sans: 'sans-serif' };   // neutral generics, never system-ui
const SERIFY = ['serif', 'slab', 'didone', 'didone-condensed'];
const fb = (t, role) => (role === 'mono' ? FALLBACK.mono : role === 'display' && SERIFY.includes(t.class) ? FALLBACK.serif : FALLBACK.sans);
const plus = (s) => s.replace(/ /g, '+');

/** The one weight the headline renders at: single-weight faces use it; tech kinds use `tech`; others the first. */
function displayWeight(t, kind) {
  const w = t.display.w;
  if (w.length === 1) return w[0];
  if (TECHY.includes(kind)) return w.includes(t.display.tech) ? t.display.tech : w[w.length - 1];
  return w[0];
}
/** Variable axes the CSS actually uses: opsz (auto optical sizing), wdth when stretched, custom axes in `axes`.
 *  motion = true (--axes): also the full wght and wdth ranges, so JS can animate them. */
function displayAxes(t, motion = false) {
  const d = t.display, out = {};
  if (d.opsz) out.opsz = d.opsz;
  if ((d.stretch || '100%') !== '100%') {
    if (!d.wdth) throw new Error(`${t.id}: stretch ${d.stretch} needs a wdth range`);
    out.wdth = d.wdth;
  }
  for (const [, tag] of String(d.axes || '').matchAll(/'([A-Za-z]{4})'/g)) {
    if (!d[tag]) throw new Error(`${t.id}: axis ${tag} used but no range`);
    out[tag] = d[tag];
  }
  if (motion) for (const tag of ['wght', 'wdth']) if (d[tag]) out[tag] = d[tag];
  return out;
}
// Google Fonts css2 wants axes alphabetical with lowercase (registered) tags before uppercase (custom) ones.
const axisOrder = (a, b) => (/^[A-Z]/.test(a) - /^[A-Z]/.test(b)) || (a < b ? -1 : a > b ? 1 : 0);
function familyParam(name, { weights, axes }) {
  const w = [...weights].sort((a, b) => a - b);
  const tags = Object.keys(axes);
  if (!tags.length) return w.length === 1 && w[0] === 400 ? `family=${plus(name)}` : `family=${plus(name)}:wght@${w.join(';')}`;
  const withW = !axes.wght && w.length > 0 && !(w.length === 1 && w[0] === 400);   // a wght range replaces single weights
  const all = [...tags, ...(withW ? ['wght'] : [])].sort(axisOrder);
  const range = (tag) => axes[tag].join('..');
  const tuples = withW ? w.map((x) => all.map((tag) => (tag === 'wght' ? x : range(tag))).join(',')) : [all.map(range).join(',')];
  return `family=${plus(name)}:${all.join(',')}@${tuples.join(';')}`;
}
function fontLink(t, kind, motion = false) {
  const fam = new Map();
  const add = (family, weights, axes = {}) => {
    const f = fam.get(family) || { weights: new Set(), axes: {} };
    weights.forEach((w) => f.weights.add(w));
    Object.assign(f.axes, axes);
    fam.set(family, f);
  };
  add(t.display.family, [displayWeight(t, kind)], displayAxes(t, motion));
  add(t.text.family, (t.text.w || [400, 500]).filter((w) => w <= 500)); // text: 400;500 only (§2)
  add(t.mono.family, (t.mono.w || [400, 500]).filter((w) => w <= 500));
  return 'https://fonts.googleapis.com/css2?' + [...fam].map(([n, f]) => familyParam(n, f)).join('&') + '&display=swap';
}
function css(t, kind, motion = false) {
  const axes = t.display.axes || 'normal';
  const moving = motion ? ['wght', 'wdth'].filter((tag) => t.display[tag]).map((tag) => `${tag} ${t.display[tag].join('..')}`) : [];
  return [
    `<!-- type: ${t.id} (${t.display.family} / ${t.text.family} / ${t.mono.family}) — ${t.suits} -->`,
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    `<link rel="stylesheet" href="${fontLink(t, kind, motion)}">`,
    '',
    ':root {',
    `  --font-display: "${t.display.family}", ${fb(t, 'display')};`,
    `  --font-body: "${t.text.family}", ${fb(t, 'text')};`,
    `  --font-mono: "${t.mono.family}", ${fb(t, 'mono')};`,
    `  --display-weight: ${displayWeight(t, kind)};`,
    `  --display-tracking: ${t.display.tracking ?? -0.02}em;`,
    `  --display-tracking-xl: ${t.display.trackingXl ?? -0.03}em;`,
    `  --display-stretch: ${t.display.stretch || '100%'};`,
    `  --display-case: ${t.display.case || 'none'};`,
    `  --display-leading: ${t.display.leading || 'var(--lh-snug)'};`,
    `  --display-axes: ${axes};`,
    '}',
    ...(t.display.axes ? ['', `/* custom axes (${axes}) — add once in style.css: */`, '.headline { font-variation-settings: var(--display-axes); }'] : []),
    ...(motion ? ['', moving.length
      ? `/* --axes: ${moving.join(', ')} loaded. Drive them from JS, e.g. el.style.fontVariationSettings = \`"wght" \${w}\` (or font-weight / font-stretch). */`
      : `/* --axes: ${t.display.family} is static (no wght/wdth axis). Type motion uses transform, scale or letter-spacing instead, or deal another pairing. */`] : []),
  ].join('\n');
}

// Deterministic jitter with --seed (mulberry32), Math.random otherwise.
const rand = seeded ? (() => { let a = (+args.seed >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; })() : Math.random;
const readHist = () => { if (!useHistory) return []; try { return JSON.parse(fs.readFileSync(histFile, 'utf8')); } catch { return []; } };
const dealable = (t) => !t.aiDefault && t.display.family !== STARTER_DISPLAY;
const charOk = (t, c) => (c <= 2 ? (t.character || 1) <= 2 : (t.character || 1) >= 2);
const CHAR_W = [0, 0, 0, 0.8, 1.6, 2.4]; // bonus per character step above 2, by creativity
function score(t, kind, moods, c) {
  const ch = t.character || 1;
  const charBonus = c >= 3 ? (ch - 2) * CHAR_W[c] : c === 1 && ch === 1 ? 0.5 : 0;
  return (t.kinds[kind] || 0) * 2 + t.moods.filter((m) => moods.includes(m)).length * 1.5 + charBonus + rand() * 0.9;
}

if (cmd === 'list') {
  const moods = String(args.mood || '').split(',').filter(Boolean);
  LIB.filter((t) => (args.all || dealable(t)) && (!args.kind || (t.kinds[args.kind] || 0) > 0) && (!moods.length || moods.some((m) => t.moods.includes(m))))
    .forEach((t) => console.log(`${t.id.padEnd(17)} c${t.character || 1} ${t.display.family.padEnd(27)} / ${t.text.family.padEnd(19)} / ${t.mono.family.padEnd(16)} ${t.aiDefault ? '[ai-default, never dealt] ' : ''}${t.bold ? '[bold] ' : ''}${t.moods.join(',')} — ${t.suits}`));
} else if (cmd === 'deal') {
  const kind = args.kind;
  if (!KINDS.includes(kind)) { console.error(`--kind must be one of ${KINDS.join(', ')}`); process.exit(2); }
  const moods = String(args.mood || '').split(',').filter(Boolean);
  const c = Math.min(5, Math.max(1, +args.creativity || 3));
  const hist = readHist(), last = hist.slice(-8);
  const recentIds = new Set(last.map((h) => h.id)), recentFaces = new Set(last.map((h) => h.display).filter(Boolean));
  const pool = LIB.filter((t) => dealable(t) && charOk(t, c) && (!args.bold || t.bold) && !recentIds.has(t.id) && !recentFaces.has(t.display.family)
    && ((t.kinds[kind] || 0) > 0 || moods.some((m) => t.moods.includes(m))));
  const ranked = pool.map((t) => ({ t, s: score(t, kind, moods, c) })).sort((a, b) => b.s - a.s || (a.t.id < b.t.id ? -1 : 1)).slice(0, +args.count);
  if (!ranked.length) { console.error('nothing to deal: widen --mood, change --creativity or clear the history'); process.exit(1); }
  ranked.forEach(({ t }, i) => console.log(`${i ? '  ' : '→ '}${t.id.padEnd(17)} c${t.character || 1} ${t.display.family} / ${t.text.family} / ${t.mono.family} — ${t.suits}`));
  if (useHistory) {
    fs.mkdirSync(path.dirname(path.resolve(histFile)), { recursive: true });
    fs.writeFileSync(histFile, JSON.stringify([...hist, { id: ranked[0].t.id, display: ranked[0].t.display.family, kind, creativity: c, ...(seeded ? { seed: +args.seed } : {}), at: new Date().toISOString() }].slice(-40), null, 1));
  }
  console.log(`\nTake the first (→). Next: node scripts/type.mjs css ${ranked[0].t.id} --kind ${kind}`);
} else if (cmd === 'css') {
  const t = LIB.find((x) => x.id === args._[1]);
  if (!t) { console.error(`unknown pairing ${args._[1]} (see: type.mjs list)`); process.exit(2); }
  if (t.aiDefault) console.error(`warning: ${t.id} is an AI-default face (${t.aiDefaultWhy || 'overused'}); deal another`);
  console.log(css(t, args.kind || 'product', !!args.axes || +args.creativity === 5));
} else if (cmd === 'urls') {
  LIB.forEach((t) => console.log(`${t.id}\t${fontLink(t, args.kind || 'product')}`));
} else {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split("\n").slice(1, 21).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
}
