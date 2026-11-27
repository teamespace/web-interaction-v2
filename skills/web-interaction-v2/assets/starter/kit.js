/* kit.js — explain-layer helpers every section uses (see references/layout-system.md).
 *   initReveals()        [data-reveal] fades/rises in once when it enters the viewport
 *   armHint(section, events)  .hint[data-hint] gets .is-used after the first real interaction.
 *                        Default: press, wheel, key, touch. Hovering is NOT using it, so cursor-driven
 *                        sections opt in: armHint(el, ['pointermove', 'pointerdown', 'keydown', 'touchstart'])
 *   hud(section)         returns set(label, progress0to1, counterText) for the .hud slot
 *   pad(n, width)        "7" -> "07" for counters
 */

export function initReveals(root = document) {
  const els = root.querySelectorAll('[data-reveal]:not(.is-in)');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  els.forEach((el) => io.observe(el));
}

export function armHint(section, events = ['pointerdown', 'wheel', 'keydown', 'touchstart']) {
  const hint = section.querySelector('[data-hint]');
  if (!hint) return () => {};
  const used = () => { hint.classList.add('is-used'); off(); };
  const off = () => events.forEach((t) => section.removeEventListener(t, used));
  events.forEach((t) => section.addEventListener(t, used, { passive: true }));
  return used; // call it yourself for scroll-driven sections (e.g. when progress > 0.05)
}

export function hud(section) {
  const label = section.querySelector('[data-hud-label]');
  const bar = section.querySelector('[data-hud-bar]');
  const count = section.querySelector('[data-hud-count]');
  let lastLabel = '', lastCount = '', lastP = -1;
  return (text, p = 0, n) => {
    if (label && text !== undefined && text !== lastLabel) { label.textContent = text; lastLabel = text; }
    const q = Math.round(p * 1000) / 1000;
    if (bar && q !== lastP) { bar.style.setProperty('--p', q); lastP = q; }
    if (count && n !== undefined && n !== lastCount) { count.textContent = n; lastCount = n; }
  };
}

export const pad = (n, width = 2) => String(n).padStart(width, '0');
