#!/usr/bin/env node
// check.mjs — automated part of the quality gate (references/quality-gate.md).
//
//   node scripts/check.mjs <build-folder|url> [--sizes 1440x900,1240x800,390x844] [--out <dir>] [--headed]
//
// A folder is served by the script itself (no dev server, no .claude/launch.json needed).
// Default sizes: desktop, the 12-column breakpoint edge (1240) and a phone. Tablet: add --sizes …,820x1180.
// For every size it screenshots the first paint (<size>-00-load.png, hint still visible), scrolls through the page
// (so reveals fire), then per [data-section]:
// (sizes under 768 wide run as a touch phone: isMobile + hasTouch, so (hover: hover) / (pointer: fine) are false)
//   - explain layer present (eyebrow, headline, explainer; hint + hud when there is a .stage)
//   - slots sit on the grid columns, copy blocks share one left edge, explain-layer boxes don't overlap
//   - text is not too small (labels ≥ 11px, explainer ≥ 15px)
//   - at most 5 distinct font sizes per section (size-0 text, e.g. unnamed HUD steps on phones, is not a size)
//   - ground: the section's effective background (walk up to the first non-transparent background-color; a
//     .ground-lit frame is resolved to its colour at the text's position; photos/url() backgrounds are skipped).
//     Muddy ground (OKLCH L 0.45–0.85, C < 0.03) or warm greige without .ground-grain → warning. Body text or
//     labels under 4.5:1 on their actual ground → error, and every other visible text in .stage/.panel/.aside/
//     .caption (≥ 3:1 for large text) → error (references/grounds.md). Text whose ground holds an image, video or
//     canvas under it is reported for a manual check in the screenshot. aria-hidden text is decoration: skipped.
//   - pinned frame: everything in .sticky fits inside 100svh (overflow → error)
//   - fixed / absolute elements (a back link, a badge) must not cover the eyebrow, headline or explainer
//   - HUD (optional; three forms: .hud--steps, .hud--readout, or none when a caption/[data-state-label] names the
//     state): if present it says what it measures (a label, value or named steps); a bar/ticks-only HUD is an error
//   - scroll: a section with a .stage should be pinned (.section--pinned or a position: sticky child)
// Plus: display/body/mono fonts are dealt faces that loaded (no Inter, Roboto, Poppins, system-ui…),
// and no asset placeholders are left in .stage/.media/.panel.
// Plus: console errors, failed requests, horizontal overflow, font fallback, and a reduced-motion pass.
// Screenshots go to <out>/<size>-<section>.png. Exit code 1 when there are errors.
import fs from 'node:fs';
import path from 'node:path';
import { resolveTarget, loadChromium, launch, parseArgs } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const target = args._[0];
if (!target) { console.error('usage: node check.mjs <build-folder|url> [--sizes 1440x900,390x844] [--out dir]'); process.exit(2); }
const isDir = !/^https?:/.test(target) && fs.statSync(target).isDirectory();
const outDir = args.out || path.join(isDir ? target : '.', 'checks');
fs.mkdirSync(outDir, { recursive: true });

const sizes = String(args.sizes || '1440x900,1240x800,390x844').split(',').map((s) => {
  const [width, height] = s.split('x').map(Number);
  const phone = width < 768;
  return { name: s, width, height, dpr: phone ? 2 : 1, touch: phone ? { isMobile: true, hasTouch: true } : {}, min: { label: 11, body: 15 } };
});

const report = { target, sizes: [], errors: [], warnings: [] };
const err = (where, msg) => report.errors.push(`[${where}] ${msg}`);
const warn = (where, msg) => report.warnings.push(`[${where}] ${msg}`);

/* Runs inside the page for one section. Keep it self-contained. */
function auditSection({ id, min }) {
  const sec = document.querySelector(`[data-section="${id}"]`);
  const out = { errors: [], warnings: [], fontSizes: 0 };
  const q = (s) => sec.querySelector(s);
  const label = (el) => (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : el.tagName.toLowerCase());
  const vis = (el) => {
    if (!el) return false;
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && o > 0.05 && r.width > 0 && r.height > 0;
  };
  const headline = q('.headline'), explainer = q('.explainer'), stage = q('.stage'), hud = q('.hud'), hint = q('.hint'), eyebrow = q('.eyebrow');
  if (!headline) out.errors.push('missing .headline (the claim)');
  if (!explainer) out.errors.push('missing .explainer (what to do + what you will see)');
  if (!eyebrow) out.warnings.push('missing .eyebrow');
  if (stage && !hint && !sec.hasAttribute('data-no-hint')) out.warnings.push('interactive .stage without .hint (affordance)');
  // HUD is optional when something on the stage already names the current state (a caption, [data-state-label]).
  if (stage && !hud && !sec.hasAttribute('data-no-hud') && !q('.caption, [class*="__caption"], [data-state-label], [data-hud-label]'))
    out.warnings.push('interactive .stage with nothing naming the current state: add a .hud (steps or readout) or a [data-state-label] caption');
  if (headline && headline.textContent.trim().split(/\s+/).length > 10) out.warnings.push('headline longer than 10 words');
  if (explainer && explainer.textContent.trim().length > 180) out.warnings.push('explainer longer than 180 characters');
  [headline, explainer].forEach((el) => { if (el && !vis(el)) out.errors.push(`${label(el)} not visible after it should have revealed`); });

  // Grid: slots start on a column line; copy children share one left edge.
  const grid = sec.querySelector('.grid');
  if (!grid) out.warnings.push('no .grid wrapper: placement is not tied to the column grid');
  else {
    const cs = getComputedStyle(grid), r = grid.getBoundingClientRect();
    const cols = cs.gridTemplateColumns.split(' ').map(parseFloat).filter((n) => !isNaN(n));
    const gap = parseFloat(cs.columnGap) || 0;
    const starts = []; let x = r.left + parseFloat(cs.paddingLeft);
    cols.forEach((w) => { starts.push(x); x += w + gap; });
    const near = (v) => starts.some((s) => Math.abs(s - v) <= 2);
    [...grid.children].forEach((ch) => {
      const p = getComputedStyle(ch).position;
      if (p === 'absolute' || p === 'fixed' || !vis(ch)) return;
      const rr = ch.getBoundingClientRect();
      if (rr.left <= 1 && rr.right >= innerWidth - 1) return; // deliberate full-bleed
      if (!near(rr.left)) out.errors.push(`${label(ch)} starts ${Math.round(rr.left)}px, not on a column line`);
    });
    const copy = grid.querySelector('.copy');
    if (copy && getComputedStyle(copy).textAlign !== 'center') {
      const lefts = [...new Set([...copy.children].filter(vis).map((c) => Math.round(c.getBoundingClientRect().left)))];
      if (lefts.length > 1) out.warnings.push(`.copy children start at different x (${lefts.join(', ')})`);
    }
  }

  // Explain-layer boxes must not overlap each other.
  const xl = [...sec.querySelectorAll('.eyebrow, .headline, .explainer, .hint, .hud, .cta')].filter(vis);
  for (let i = 0; i < xl.length; i++) for (let j = i + 1; j < xl.length; j++) {
    const a = xl[i], b = xl[j];
    if (a.contains(b) || b.contains(a)) continue;
    const A = a.getBoundingClientRect(), B = b.getBoundingClientRect();
    const w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
    if (w > 2 && h > 2) out.errors.push(`${label(a)} overlaps ${label(b)}`);
  }

  // Legibility.
  const px = (el) => parseFloat(getComputedStyle(el).fontSize);
  [[eyebrow, min.label], [hud, min.label], [hint, min.label], [explainer, min.body], [headline, min.headline || 0]].forEach(([el, m]) => {
    if (el && m && px(el) < m) out.errors.push(`${label(el)} is ${px(el)}px, needs ≥ ${m}px here`);
  });
  const sizes = new Set();
  sec.querySelectorAll('h1,h2,h3,h4,p,li,a,button,span,figcaption,label,dt,dd').forEach((el) => {
    if (vis(el) && px(el) >= 1 && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) sizes.add(Math.round(px(el)));
  });
  out.fontSizes = sizes.size;
  if (sizes.size > 5) out.warnings.push(`${sizes.size} distinct font sizes (max 5 roles)`);

  // Ground + contrast (references/grounds.md). In-page copy of scripts/color.mjs.
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const g2 = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (css) => {   // any computed CSS colour (rgb, oklab, color-mix result…) → [r, g, b, a] 0..1
    g2.clearRect(0, 0, 1, 1); g2.fillStyle = '#000'; g2.fillStyle = css; g2.fillRect(0, 0, 1, 1);
    const d = g2.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
  };
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const oklch = ([r, g, b]) => {
    [r, g, b] = [lin(r), lin(g), lin(b)];
    const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_, B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
    const h = (Math.atan2(B, A) * 180) / Math.PI;
    return { l: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_, c: Math.hypot(A, B), h: h < 0 ? h + 360 : h };
  };
  const hex = (c) => '#' + c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  const over = (fg, a, bg) => fg.map((v, i) => v * a + bg[i] * (1 - a));
  const probe = document.body.appendChild(document.createElement('i')); probe.style.display = 'none';
  const mixed = (a, b, pct) => { probe.style.color = `color-mix(in oklab, ${a}, ${b} ${pct})`; return rgba(getComputedStyle(probe).color).slice(0, 3); };
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  // .ground-lit (assets/starter/style.css, keep in sync): a light ellipse 90% × 75% at --light-x/--light-y fading out
  // by 70%, over a vignette ellipse 140% × 120% at 50% 45% from 55% to 100%, over --bg. Colour at point pt.
  const litAt = (n, cs, pt) => {
    const r = n.getBoundingClientRect(), v = (k, d) => cs.getPropertyValue(k).trim() || d, f = (k, d) => parseFloat(v(k, d)) / 100;
    const x = (pt.x - r.left) / r.width, y = (pt.y - r.top) / r.height;
    const aLight = clamp01(1 - Math.hypot((x - f('--light-x', '70%')) / 0.9, (y - f('--light-y', '30%')) / 0.75) / 0.7);
    const aVig = clamp01((Math.hypot((x - 0.5) / 1.4, (y - 0.45) / 1.2) - 0.55) / 0.45);
    const bg = cs.backgroundColor;
    return over(mixed(bg, 'white', v('--light', '18%')), aLight, over(mixed(bg, 'black', v('--vignette', '22%')), aVig, rgba(bg).slice(0, 3)));
  };
  // Effective ground behind el (at point pt): composite semi-transparent backgrounds up the tree. A .ground-lit frame
  // resolves to its colour at pt; another gradient over an opaque colour counts as that colour; a url() image (photo,
  // plate) or a gradient over nothing known → null (check by eye).
  const groundOf = (el, pt) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const c = rgba(cs.backgroundColor);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') {
        if (/url\(/.test(cs.backgroundImage) || c[3] < 0.99) return null;
        layers.push(n.classList.contains('ground-lit') && pt ? [...litAt(n, cs, pt), 1] : c);
        break;
      }
      if (c[3] > 0.01) layers.push(c);
      if (c[3] >= 0.99) break;
    }
    let base = [1, 1, 1];   // the canvas is white when nothing paints
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i].slice(0, 3), layers[i][3], base);
    return base;
  };
  const ground = groundOf(sec.querySelector('.sticky') || sec);
  if (ground) {
    const o = oklch(ground), at = `${hex(ground)} (OKLCH L ${o.l.toFixed(2)} C ${o.c.toFixed(3)})`;
    if (o.l >= 0.45 && o.l <= 0.85 && o.c < 0.03) out.warnings.push(`muddy ground ${at}: low-chroma mid-tone; commit to a deep colour, clean tinted off-white, near-black or a plate (references/grounds.md)`);
    else if (o.h >= 35 && o.h <= 115 && o.c >= 0.008 && o.c < 0.03 && o.l > 0.85 && o.l <= 0.94 && !sec.querySelector('.ground-grain') && !sec.closest('.ground-grain'))
      out.warnings.push(`warm greige ground ${at} built flat: add light + grain (.ground-lit .ground-grain) or deal another palette`);
  }
  const hits = (r, m) => Math.min(r.right, m.right) - Math.max(r.left, m.left) > 2 && Math.min(r.bottom, m.bottom) - Math.max(r.top, m.top) > 2;
  // Over media = an image/video/canvas sits between the text and the background that paints behind it.
  const mediaEls = [...sec.querySelectorAll('.media, img, video, canvas, picture, [data-layout="chapters"] > .stage, [data-layout="overlay"] > .stage')].filter(vis);
  const paintedOf = (el) => {
    for (let n = el; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.backgroundImage !== 'none' || rgba(cs.backgroundColor)[3] > 0.01) return n; }
    return document.documentElement;
  };
  const overMediaEl = (el, r) => { const P = paintedOf(el); return mediaEls.some((m) => P.contains(m) && !m.contains(el) && hits(r, m.getBoundingClientRect())); };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const worst = new Map(), seen = new Set(); let overMedia = 0;
  const audit = (el, kind, large) => {
    if (seen.has(el)) return; seen.add(el);
    if (!vis(el) || px(el) < 1 || !ownText(el) || el.closest('[aria-hidden="true"]')) return;
    const c = rgba(getComputedStyle(el).color); if (c[3] < 0.05) return;   // outlined / clipped decorative type
    const r = el.getBoundingClientRect();
    if (overMediaEl(el, r)) { overMedia++; return; }
    const g = groundOf(el, { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }); if (!g) return;
    let a = 1; for (let n = el; n && n !== document.body; n = n.parentElement) a *= parseFloat(getComputedStyle(n).opacity);
    const fg = over(c.slice(0, 3), c[3] * a, g), k = ratio(fg, g);
    const big = large && (px(el) >= 24 || (px(el) >= 18.6 && parseInt(getComputedStyle(el).fontWeight) >= 700));
    const need = big ? 3 : 4.5, key = label(el);
    if (k < need && (!worst.has(key) || worst.get(key).k > k)) worst.set(key, { k, kind, g: hex(g), need });
  };
  sec.querySelectorAll('.explainer, .caption, .copy > p:not(.eyebrow), .panel p').forEach((el) => audit(el, 'body text'));
  sec.querySelectorAll('.eyebrow, .hint, .hud__title, .hud__label, .hud__count, .hud__steps > li, .callout').forEach((el) => audit(el, 'label'));
  sec.querySelectorAll('.stage *, .panel *, .aside *, .caption *').forEach((el) => audit(el, 'stage text', true));
  worst.forEach(({ k, kind, g, need }, key) => out.errors.push(`${key} (${kind}) contrast ${k.toFixed(2)}:1 on its ground ${g}, needs ≥ ${need}:1`));
  if (overMedia) out.warnings.push(`${overMedia} text element(s) sit over media: check ≥ 4.5:1 in the screenshot (scrim)`);
  probe.remove();

  // Pinned frame: copy + stage + HUD fit inside the 100svh .sticky (it clips, so overflow is silently cut off).
  const sticky = sec.querySelector('.sticky');
  if (sticky && getComputedStyle(sticky).position === 'sticky') {
    const R = sticky.getBoundingClientRect(); let spill = 0;
    sticky.querySelectorAll('.grid > *').forEach((ch) => {
      if (!vis(ch) || ['absolute', 'fixed'].includes(getComputedStyle(ch).position)) return;
      const r = ch.getBoundingClientRect(); spill = Math.max(spill, r.bottom - R.bottom, R.top - r.top);
    });
    if (spill > 1) out.errors.push(`pinned frame overflows 100svh by ${Math.round(spill)}px (cut off): shorten the copy, or let kit.js fitStage() size the stage (references/layout-system.md §4)`);
  }

  // Fixed / absolute elements (back link, badge, sticker) must not cover the eyebrow, headline or explainer.
  const keep = [eyebrow, headline, explainer].filter(vis);
  if (keep.length) {
    const xlSet = new Set(xl);
    document.querySelectorAll('body *').forEach((n) => {
      const pos = getComputedStyle(n).position;
      if (pos !== 'fixed' && !(pos === 'absolute' && sec.contains(n))) return;
      if (xlSet.has(n) || n.closest('.stage, .media, .sr-only, [aria-hidden="true"]') || !vis(n)) return;
      if (!ownText(n) && !n.matches('a, button, input, select') && !n.querySelector('a, button')) return;
      const r = n.getBoundingClientRect();
      keep.forEach((k) => {
        if (k.contains(n) || n.contains(k)) return;
        if (hits(r, k.getBoundingClientRect())) out.errors.push(`${pos} ${label(n)} covers the ${label(k)}: give it its own slot (.page-nav, references/layout-system.md §4)`);
      });
    });
  }

  // HUD must say what it measures (references/layout-system.md §1).
  if (hud) {
    const text = hud.textContent.replace(/\s+/g, ' ').trim();
    const words = (text.match(/\p{L}{2,}/gu) || []).length;
    const unit = /\d+(?:[.,]\d+)?\s*(?:%|°|×|\p{L}+)|\p{L}{2,}\s+\d/u.test(text);
    const says = [...hud.querySelectorAll('.hud__label, .hud__count, .hud__steps > li')].some((n) => n.textContent.trim());
    if ((words < 2 && !unit) || (!says && !unit)) out.errors.push(`HUD does not say what it measures ("${text.slice(0, 40)}"): a bar alone means nothing; use .hud--steps (title + named steps + value), a .hud--readout (title · label · value) or no HUD`);
    if (!hud.querySelector('.hud__title')) out.warnings.push('HUD without .hud__title (what it measures)');
  }
  // Scroll is always there: an interactive stage sits in a pinned, scroll-driven section (layout-system.md §7).
  if (stage && !sec.hasAttribute('data-no-pin')) {
    const pinned = sec.matches('.section--pinned') || !!sec.closest('.section--pinned') || [...sec.querySelectorAll('*')].some((n) => getComputedStyle(n).position === 'sticky');
    if (!pinned) out.warnings.push('interactive .stage in a section that is not pinned: drive it with scroll (.section--pinned + scrollDriver)');
  }
  return out;
}

function auditPage() {
  const out = { errors: [], warnings: [] };
  const over = document.documentElement.scrollWidth - innerWidth;
  if (over > 1) out.errors.push(`horizontal overflow ${over}px`);
  // Fonts: the first family of each role must be a dealt face that actually loaded (references/typography.md).
  const banned = /^(inter|inter tight|roboto|roboto flex|open sans|lato|montserrat|poppins|space grotesk|plus jakarta sans|arial|helvetica|helvetica neue|verdana|tahoma|segoe ui|sf pro( text| display)?|times|times new roman|georgia|courier new|system-ui|-apple-system|blinkmacsystemfont|ui-sans-serif|ui-serif|ui-monospace|sans-serif|serif|monospace|cursive|fantasy|menlo|sf mono)$/i;
  // Headline faces every AI build reaches for: allowed nowhere as the display face.
  const aiDisplay = /^(instrument serif|instrument sans|fraunces|playfair display|cormorant( garamond)?|dm serif display|syne|geist|manrope|outfit|urbanist|dm sans)$/i;
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '').toLowerCase()));
  [['.headline', 'display'], ['body', 'body'], ['.eyebrow, .hud, .hint', 'mono']].forEach(([sel, role]) => {
    const el = document.querySelector(sel); if (!el) return;
    const fam = getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/["']/g, '');
    if (banned.test(fam)) out.errors.push(`${role} font is "${fam}": generic/slop face, deal one with scripts/type.mjs`);
    else if (role === 'display' && aiDisplay.test(fam)) out.errors.push(`display font is "${fam}": an AI-default headline face (library/type.json aiDefault), deal another with scripts/type.mjs`);
    else if (!loaded.has(fam.toLowerCase())) out.errors.push(`${role} font "${fam}" did not load (a fallback is showing)`);
  });
  document.querySelectorAll('img').forEach((img) => { if (img.complete && img.naturalWidth === 0) out.errors.push(`image failed: ${img.getAttribute('src')}`); });
  // Subjects must be real assets: no placeholders left in stages or media (references/assets.md).
  const ph = document.querySelectorAll('[data-placeholder], .stage img[src^="data:image/svg"], .media img[src^="data:image/svg"], .panel img[src^="data:image/svg"]').length;
  if (ph) out.errors.push(`${ph} placeholder(s) still on the page: generate the assets (references/assets.md)`);
  const sections = [...document.querySelectorAll('[data-section]')].map((s) => s.dataset.section);
  if (!sections.length) out.errors.push('no [data-section] found');
  if (document.querySelectorAll('h1').length !== 1) out.warnings.push(`${document.querySelectorAll('h1').length} <h1> on the page (want 1)`);
  return { ...out, sections };
}

async function passThrough(page) {
  await page.evaluate(async () => {
    const H = document.documentElement.scrollHeight;
    for (let y = 0; y < H; y += innerHeight * 0.6) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
    scrollTo(0, 0);
  });
}

const { url, close } = await resolveTarget(target);
const chromium = await loadChromium();
const browser = await launch(chromium, { headed: !!args.headed });

try {
  for (const size of sizes) {
    const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: size.dpr, ...size.touch });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) err(size.name, `console: ${m.text()}`); }); // failed loads are reported with their URL below
    page.on('pageerror', (e) => err(size.name, `page error: ${e.message}`));
    page.on('requestfailed', (r) => {
      const why = (r.failure() && r.failure().errorText) || '';
      if (/favicon/.test(r.url())) return;
      // Chrome aborts media range/metadata fetches as a matter of course (preload, src swaps): not a broken asset.
      if (/ERR_ABORTED/.test(why) && (r.resourceType() === 'media' || /\.(mp4|webm|mov|m4v|mp3|m4a|ogg)(\?|$)/i.test(r.url()))) return;
      err(size.name, `request failed: ${r.url()}${why ? ` (${why})` : ''}`);
    });
    page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) err(size.name, `HTTP ${r.status()}: ${r.url()}`); });
    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(outDir, `${size.name}-00-load.png`) });   // first paint: the hint is still showing
    await passThrough(page);
    const pg = await page.evaluate(auditPage);
    pg.errors.forEach((m) => err(size.name, m)); pg.warnings.forEach((m) => warn(size.name, m));
    const sizeReport = { size: size.name, sections: {} };
    for (const id of pg.sections) {
      await page.evaluate((id) => document.querySelector(`[data-section="${id}"]`).scrollIntoView({ block: 'start' }), id);
      await page.waitForTimeout(1000);
      const r = await page.evaluate(auditSection, { id, min: size.min });
      r.errors.forEach((m) => err(`${size.name} ${id}`, m)); r.warnings.forEach((m) => warn(`${size.name} ${id}`, m));
      sizeReport.sections[id] = r;
      await page.screenshot({ path: path.join(outDir, `${size.name}-${id}.png`) });
    }
    report.sizes.push(sizeReport);
    await ctx.close();
  }

  // Reduced motion: every section's headline and explainer must be visible, with no errors.
  const s0 = sizes[0];
  const ctx = await browser.newContext({ viewport: { width: s0.width, height: s0.height }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => err('reduced-motion', `page error: ${e.message}`));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  const ids = await page.evaluate(() => [...document.querySelectorAll('[data-section]')].map((s) => s.dataset.section));
  for (const id of ids) {
    await page.evaluate((id) => document.querySelector(`[data-section="${id}"]`).scrollIntoView({ block: 'start' }), id);
    await page.waitForTimeout(400);
    const hidden = await page.evaluate((id) => {
      const sec = document.querySelector(`[data-section="${id}"]`);
      return [...sec.querySelectorAll('.headline, .explainer')].filter((el) => {
        let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity);
        return o < 0.5;
      }).map((el) => el.className);
    }, id);
    hidden.forEach((c) => err(`reduced-motion ${id}`, `.${c.split(' ')[0]} hidden under reduced motion`));
  }
  await page.screenshot({ path: path.join(outDir, `reduced-motion-top.png`) });
  await ctx.close();
} finally {
  await browser.close();
  close();
}

fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
console.log(`\nchecked ${report.sizes.length} size(s) · ${report.errors.length} error(s) · ${report.warnings.length} warning(s)`);
report.errors.forEach((m) => console.log('  ✗ ' + m));
report.warnings.forEach((m) => console.log('  ! ' + m));
console.log(`screenshots + report.json in ${outDir}`);
process.exit(report.errors.length ? 1 : 0);
