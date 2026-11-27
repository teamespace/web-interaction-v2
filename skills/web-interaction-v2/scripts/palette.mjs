#!/usr/bin/env node
// palette.mjs — deal a colour palette from library/palettes.json (see references/grounds.md).
//
//   node scripts/palette.mjs deal --kind product --mood warm,refined [--creativity 3] [--count 3] [--history <file>] [--seed n]
//                                 [--earthy] [--allow-muddy]
//   node scripts/palette.mjs css <id> [--zones n]   the :root token block (+ section theme swaps) to paste into style.css;
//                                              --zones n adds [data-zone="1..n"] grounds derived from --bg (mixed with
//                                              black or white) for patterns that need one colour per zone/chapter
//   node scripts/palette.mjs dim <ink> <bg>    the --ink-dim share for a ground you changed (sampled plate, product tint)
//   node scripts/palette.mjs list [--kind product] [--mood warm] [--class light|tinted|dark|deep|field]
//
// Kinds: product · service · software · tech · gaming.  Moods: precise technical calm friendly bold trusted
// playful warm refined classic.  Deal, don't pick by taste: the dealer scores every palette for the brief,
// skips the ones used recently (history, default ~/.cache/web-interaction-v2/palette-history.json) and records
// the choice. Muddy grounds (low-chroma mid-tones) are never dealt; warm greige and brown grounds only with
// --earthy (the brand demands it; then add light + grain, references/grounds.md). Creativity 1–3 deals light,
// tinted, dark and deep grounds; 4–5 may also deal saturated "field" palettes (the whole page is one colour).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from './lib.mjs';
import { hexToRgb, contrast, mixHex, oklch } from './color.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const LIB = JSON.parse(fs.readFileSync(path.join(here, '..', 'library', 'palettes.json'), 'utf8'));
const KINDS = ['product', 'service', 'software', 'tech', 'gaming'];
const args = parseArgs(process.argv.slice(2), { creativity: '3', count: '3' });
const cmd = args._[0];
const histFile = args.history || path.join(process.env.WIV2_HOME || path.join(os.homedir(), '.cache', 'web-interaction-v2'), 'palette-history.json');

// Seeded RNG (mulberry32) so a deal can be reproduced with --seed.
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rand = args.seed !== undefined ? rng(+args.seed) : Math.random;

/** Lowest ink share (%) for --ink-dim that reads ≥ 5:1 on the ground (dim text is body text too). The margin over
 *  4.5:1 absorbs .ground-lit light/vignette, grain and small tint changes; a new ground needs `palette.mjs dim`. */
const DIM_MIN = 5;
function dimShare(ink, bg) {
  const I = hexToRgb(ink), B = hexToRgb(bg);
  for (const s of [64, 70, 76, 82, 88, 94]) {
    const mix = I.map((v, i) => v * s / 100 + B[i] * (1 - s / 100));
    if (contrast(mix, B) >= DIM_MIN) return s;
  }
  return 100;
}
/** n zone grounds from one ground: mixed away from the ink (darker under light ink, lighter under dark ink), as far as
 *  ink still reads ≥ 7:1 on the last zone. A pale ground that can't get lighter steps toward black, gently. */
function zoneGrounds(bg, ink, n) {
  const light = oklch(hexToRgb(ink)).l > oklch(hexToRgb(bg)).l;
  let to = light ? '#000000' : '#ffffff';
  if (!light && oklch(hexToRgb(bg)).l > 0.9) to = '#000000';
  const max = [0.58, 0.5, 0.42, 0.34, 0.26, 0.18, 0.12].find((t) => contrast(hexToRgb(ink), hexToRgb(mixHex(bg, to, t))) >= 7) ?? 0.08;
  return Array.from({ length: n }, (_, k) => mixHex(bg, to, n > 1 ? (max * k) / (n - 1) : 0));
}
function themeBlock(sel, bg, ink, accent, accentInk) {
  const ok = contrast(hexToRgb(accent), hexToRgb(bg)) >= 3;
  const scheme = contrast(hexToRgb('#ffffff'), hexToRgb(bg)) > contrast(hexToRgb('#000000'), hexToRgb(bg)) ? 'dark' : 'light';
  return [
    `${sel} {`,
    `  --bg: ${bg};`,
    `  --bg-2: color-mix(in oklab, ${bg} 90%, ${ink});`,
    `  --ink: ${ink};`,
    `  --ink-dim: color-mix(in oklab, ${ink} ${dimShare(ink, bg)}%, transparent);`,
    `  --line: color-mix(in oklab, ${ink} 16%, transparent);`,
    ok ? null : `  --accent: ${ink};             /* the palette accent is too weak on this field */`,
    ok ? null : `  --accent-ink: ${bg};`,
    `  background: var(--bg); color: var(--ink); color-scheme: ${scheme};`,
    '}',
  ].filter(Boolean).join('\n');
}
function css(p) {
  const t = p.tokens;
  const out = [
    `/* palette: ${p.id} — ${p.name} · ground ${p.ground.class}${p.risk ? ` (${p.risk}: add light + grain, references/grounds.md)` : ''}`,
    `   ink ${p.contrast.ink}:1 · accent-ink ${p.contrast.accentInk}:1 · ${p.note.replace(/\*\//g, '')} */`,
    ':root {',
    `  --bg: ${t.bg};`,
    `  --bg-2: ${t['bg-2']};`,
    `  --ink: ${t.ink};`,
    `  --accent: ${t.accent};`,
    `  --accent-ink: ${t['accent-ink']};`,
    `  --ink-dim: color-mix(in oklab, var(--ink) ${dimShare(t.ink, t.bg)}%, transparent);   /* ≥ ${DIM_MIN}:1; changed --bg? palette.mjs dim */`,
    '  --line: color-mix(in oklab, var(--ink) 16%, transparent);',
    `  color-scheme: ${p.ground.scheme};`,
    '}',
  ];
  if (p.fields.length) {
    out.push('', '/* Section theme swaps from this palette: <section class="section" data-theme="field-1"> (references/grounds.md §5) */');
    p.fields.forEach((f, i) => out.push(themeBlock(`[data-theme="field-${i + 1}"]`, f.bg, f.ink, t.accent, t['accent-ink'])));
    out.push('/* One section (mode A): a note that alternates fields "in equal shares" needs several sections. In one section keep',
      '   the :root ground and give field-1 to one part of the frame (the panel, a band, the climax state), never a 50/50 split. */');
  } else if (!args.zones && p.field) {
    out.push('', `/* Single-field palette. One colour per zone or chapter? node scripts/palette.mjs css ${p.id} --zones <n> */`);
  }
  if (args.zones) {
    const n = Math.max(2, +args.zones || 3);
    out.push('', `/* ${n} zone grounds derived from --bg (references/grounds.md §5): <div data-zone="1">, or set them on the frame per chapter */`);
    zoneGrounds(t.bg, t.ink, n).forEach((bg, i) => out.push(themeBlock(`[data-zone="${i + 1}"]`, bg, t.ink, t.accent, t['accent-ink'])));
  }
  return out.join('\n');
}
const readHist = () => { try { return JSON.parse(fs.readFileSync(histFile, 'utf8')); } catch { return []; } };
const allowed = (p, c) => (p.risk !== 'muddy' || args['allow-muddy']) && (!['greige', 'brown'].includes(p.risk) || args.earthy) && (c >= 4 || !p.field);
const score = (p, kind, moods, c) => (p.kinds[kind] || 0) * 2 + p.moods.filter((m) => moods.includes(m)).length * 1.5 + rand() * 0.9
  + (c >= 5 && (p.field || p.tags.includes('flat-loud')) ? 1.5 : 0)
  + (c <= 2 && ['light', 'dark'].includes(p.ground.class) ? 0.5 : 0)
  + (args.earthy && p.tags.includes('earth') ? 1 : 0);
const line = (p) => `${p.id.padEnd(24)} ${p.tokens.bg} / ${p.tokens.ink} / ${p.tokens.accent}  ${p.ground.class}${p.risk ? `·${p.risk}` : ''}  — ${p.name}`;

if (cmd === 'list') {
  const moods = String(args.mood || '').split(',').filter(Boolean);
  LIB.filter((p) => (!args.kind || (p.kinds[args.kind] || 0) > 0) && (!moods.length || moods.some((m) => p.moods.includes(m))) && (!args.class || p.ground.class === args.class))
    .forEach((p) => console.log(`${line(p)}  [${p.moods.join(',')}]`));
} else if (cmd === 'deal') {
  const kind = args.kind;
  if (!KINDS.includes(kind)) { console.error(`--kind must be one of ${KINDS.join(', ')}`); process.exit(2); }
  const moods = String(args.mood || '').split(',').filter(Boolean);
  const c = +args.creativity, hist = readHist(), recent = new Set(hist.slice(-8).map((h) => h.id));
  const pool = LIB.filter((p) => allowed(p, c) && !recent.has(p.id) && ((p.kinds[kind] || 0) > 0 || moods.some((m) => p.moods.includes(m))));
  const ranked = pool.map((p) => ({ p, s: score(p, kind, moods, c) })).sort((a, b) => b.s - a.s).slice(0, +args.count);
  if (!ranked.length) { console.error('nothing to deal: widen --mood or clear the history'); process.exit(1); }
  ranked.forEach(({ p }, i) => console.log(`${i ? '  ' : '→ '}${line(p)}`));
  console.log(`\n  ${ranked[0].p.note}`);
  if (ranked[0].p.risk) console.log(`\n  ! ${ranked[0].p.risk} ground: build it with light and grain (references/grounds.md §3), never flat.`);
  fs.mkdirSync(path.dirname(histFile), { recursive: true });
  fs.writeFileSync(histFile, JSON.stringify([...hist, { id: ranked[0].p.id, kind, at: new Date().toISOString() }].slice(-40), null, 1));
  console.log(`\nTake the first (→). Next: node scripts/palette.mjs css ${ranked[0].p.id}`);
} else if (cmd === 'css') {
  const p = LIB.find((x) => x.id === args._[1]);
  if (!p) { console.error(`unknown palette ${args._[1]} (see: palette.mjs list)`); process.exit(2); }
  console.log(css(p));
} else if (cmd === 'dim') {
  const [ink, bg] = args._.slice(1);
  if (!/^#[0-9a-f]{3,6}$/i.test(ink || '') || !/^#[0-9a-f]{3,6}$/i.test(bg || '')) { console.error('usage: palette.mjs dim <ink hex> <bg hex>'); process.exit(2); }
  const s = dimShare(ink, bg), I = hexToRgb(ink), B = hexToRgb(bg);
  const k = contrast(I.map((v, i) => v * s / 100 + B[i] * (1 - s / 100)), B);
  console.log(`  --ink-dim: color-mix(in oklab, var(--ink) ${s}%, transparent);   /* ${k.toFixed(2)}:1 on ${bg}; ink ${contrast(I, B).toFixed(2)}:1 */`);
  if (contrast(I, B) < 4.5) console.log('  ! --ink itself is under 4.5:1 on this ground: pick a lighter/darker ground or another ink');
} else {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 17).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
}
