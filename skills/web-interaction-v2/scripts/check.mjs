#!/usr/bin/env node
// check.mjs — automated part of the quality gate (references/quality-gate.md).
//
//   node scripts/check.mjs <build-folder|url> [--sizes 1440x900,390x844] [--out <dir>] [--headed]
//
// For every size it loads the page, scrolls through it (so reveals fire), then per [data-section]:
// (sizes under 768 wide run as a touch phone: isMobile + hasTouch, so (hover: hover) / (pointer: fine) are false)
//   - explain layer present (eyebrow, headline, explainer; hint + hud when there is a .stage)
//   - slots sit on the grid columns, copy blocks share one left edge, explain-layer boxes don't overlap
//   - text is not too small (labels ≥ 11px, explainer ≥ 15px)
//   - at most 5 distinct font sizes per section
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

const sizes = String(args.sizes || '1440x900,390x844').split(',').map((s) => {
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
  if (stage && !hud && !sec.hasAttribute('data-no-hud')) out.warnings.push('interactive .stage without .hud (live state)');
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
    if (vis(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) sizes.add(Math.round(px(el)));
  });
  out.fontSizes = sizes.size;
  if (sizes.size > 5) out.warnings.push(`${sizes.size} distinct font sizes (max 5 roles)`);
  return out;
}

function auditPage() {
  const out = { errors: [], warnings: [] };
  const over = document.documentElement.scrollWidth - innerWidth;
  if (over > 1) out.errors.push(`horizontal overflow ${over}px`);
  // Fonts: the first family of each role must be a dealt face that actually loaded (references/typography.md).
  const banned = /^(inter|inter tight|roboto|roboto flex|open sans|lato|montserrat|poppins|space grotesk|plus jakarta sans|arial|helvetica|helvetica neue|verdana|tahoma|segoe ui|sf pro( text| display)?|times|times new roman|georgia|courier new|system-ui|-apple-system|blinkmacsystemfont|ui-sans-serif|ui-serif|ui-monospace|sans-serif|serif|monospace|cursive|fantasy|menlo|sf mono)$/i;
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '').toLowerCase()));
  [['.headline', 'display'], ['body', 'body'], ['.eyebrow, .hud, .hint', 'mono']].forEach(([sel, role]) => {
    const el = document.querySelector(sel); if (!el) return;
    const fam = getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/["']/g, '');
    if (banned.test(fam)) out.errors.push(`${role} font is "${fam}": generic/slop face, deal one with scripts/type.mjs`);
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
    page.on('requestfailed', (r) => { if (!/favicon/.test(r.url())) err(size.name, `request failed: ${r.url()}`); });
    page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) err(size.name, `HTTP ${r.status()}: ${r.url()}`); });
    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.waitForTimeout(1200);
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
