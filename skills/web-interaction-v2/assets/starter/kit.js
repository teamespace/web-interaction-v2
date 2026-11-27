/* kit.js — explain-layer helpers every section uses (see references/layout-system.md).
 *   initReveals()        [data-reveal] fades/rises in once when it enters the viewport
 *   armHint(section, events)  .hint[data-hint] gets .is-used after the first real interaction.
 *                        Default: press, wheel, key, touch. Hovering is NOT using it, so cursor-driven
 *                        sections opt in: armHint(el, ['pointermove', 'pointerdown', 'keydown', 'touchstart'])
 *                        Text variants: data-hint-touch (touch screens) and data-hint-reduced (reduced motion:
 *                        the section is not pinned, so the hint must not say "Scroll").
 *   hud(section)         returns set(label, progress0to1, counterText, stepIndex) for the .hud slot.
 *                        Missing parts are skipped, so it drives all forms: .hud--steps (title + named steps +
 *                        value), .hud--readout (title · label · value) or a [data-hud-label] caption. Never a bare line.
 *   scrollDriver(section, { steps, stops })  scroll is the single source of truth for a pinned section:
 *                        .p (0..1), .step, seek(p), seekStep(i), nudge(dp). Drag, keys, wheel and clicks
 *                        call seek/nudge, which scroll the page, so every input stays in sync.
 *                        Uneven chapters: stops = [0, .18, .5, 1] (progress of each stop) → .stop, seekStop(i),
 *                        nextStop(), prevStop(); landing is pixel-safe in both directions.
 *   fitStage(section)    stacked layouts (phones, center/track/panel): shrinks the stage so the pinned frame
 *                        (copy + stage + HUD) fits 100svh whatever the headline wraps to. Returns a cleanup.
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
  const alt = matchMedia('(prefers-reduced-motion: reduce)').matches ? hint.dataset.hintReduced
    : matchMedia('(hover: none), (pointer: coarse)').matches ? hint.dataset.hintTouch : null;
  if (alt) hint.textContent = alt;
  const used = () => { hint.classList.add('is-used'); off(); };
  const off = () => events.forEach((t) => section.removeEventListener(t, used));
  events.forEach((t) => section.addEventListener(t, used, { passive: true }));
  return used; // call it yourself for scroll-driven sections (e.g. when progress > 0.05)
}

export function hud(section) {
  const label = section.querySelector('[data-hud-label]');
  const bar = section.querySelector('[data-hud-bar]');
  const count = section.querySelector('[data-hud-count]');
  const steps = [...section.querySelectorAll('.hud__steps > li')];
  let lastLabel = '', lastCount = '', lastP = -1, lastStep = -1;
  return (text, p = 0, n, step) => {
    if (label && text !== undefined && text !== lastLabel) { label.textContent = text; lastLabel = text; }
    const q = Math.round(p * 1000) / 1000;
    if (bar && q !== lastP) { bar.style.setProperty('--p', q); lastP = q; }
    if (count && n !== undefined && n !== lastCount) { count.textContent = n; lastCount = n; }
    if (steps.length && step !== undefined && step !== lastStep) {
      steps.forEach((li, i) => { li.classList.toggle('is-on', i === step); li.classList.toggle('is-done', i < step); });
      if (steps[step]) steps[step].setAttribute('aria-current', 'step');
      if (steps[lastStep]) steps[lastStep].removeAttribute('aria-current');
      lastStep = step;
    }
  };
}

/** Scroll drives a pinned section (.section--pinned). Everything else (drag, keys, wheel, clicks) moves the
 *  scroll position through seek/nudge, so there is one state and the page scrollbar always tells the truth.
 *  Under reduced motion seek jumps instead of smooth-scrolling.
 *  stops: progress values of uneven chapters (sorted, 0..1). scrollTo rounds to whole pixels, so seekStop lands
 *  1 px past the stop and next/prev look 2 px away from the current position: arrows never land on the same stop. */
export function scrollDriver(section, { steps = 0, stops = null } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const range = () => {
    const top = section.getBoundingClientRect().top + scrollY;
    return { top, span: Math.max(1, section.offsetHeight - innerHeight) };
  };
  const S = stops ? [...stops].sort((a, b) => a - b) : null;
  if (S) steps = S.length;
  const px = (n) => n / range().span;   // n pixels in progress units
  const api = {
    get p() { const { top, span } = range(); return Math.min(1, Math.max(0, (scrollY - top) / span)); },
    get step() { return S ? api.stop : steps ? Math.min(steps - 1, Math.round(api.p * (steps - 1))) : 0; },
    get stop() { const p = api.p + px(0.5); let i = 0; if (S) S.forEach((s, k) => { if (s <= p) i = k; }); return i; },
    seek(p, { smooth = true } = {}) {
      const { top, span } = range();
      window.scrollTo({ top: top + Math.min(1, Math.max(0, p)) * span, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    },
    seekStep(i, opts) {
      if (S) return api.seekStop(i, opts);
      if (steps > 1) api.seek(Math.min(steps - 1, Math.max(0, i)) / (steps - 1), opts);
    },
    seekStop(i, opts) { if (S) api.seek(Math.min(1, S[Math.min(S.length - 1, Math.max(0, i))] + px(1)), opts); },
    nextStop(opts) { const p = api.p, i = S ? S.findIndex((s) => s > p + px(2)) : -1; if (i >= 0) api.seekStop(i, opts); return i; },
    prevStop(opts) { const p = api.p, i = S ? S.findLastIndex((s) => s < p - px(2)) : -1; if (i >= 0) api.seekStop(i, opts); return i; },
    nudge(dp) { api.seek(api.p + dp, { smooth: false }); },   // for drag: follow the finger 1:1
  };
  return api;
}

/** Stacked layouts: the stage takes what the pinned frame has left after copy, picker and HUD, between `min` px and
 *  the template's --stage-h. Measured, so a two-line headline or a wide display face never pushes the HUD out of the
 *  frame. Does nothing while the stage sits beside the copy (split ≥ 768px) or behind it (chapters, overlay). */
export function fitStage(section, { min = 200 } = {}) {
  const stage = section.querySelector('.stage'), grid = stage && stage.closest('.grid');
  if (!grid) return () => {};
  const sticky = section.querySelector('.sticky');
  const fit = () => {
    stage.style.removeProperty('--stage-h'); stage.style.removeProperty('min-height');
    if (getComputedStyle(stage).position === 'absolute') return;
    const gs = getComputedStyle(grid);
    const inner = grid.clientWidth - parseFloat(gs.paddingLeft) - parseFloat(gs.paddingRight);
    if (stage.getBoundingClientRect().width < inner - 2) return;        // beside the copy: nothing stacked on it
    const pinned = sticky && getComputedStyle(sticky).position === 'sticky';
    const ss = pinned ? getComputedStyle(sticky) : null;
    const avail = pinned ? sticky.clientHeight - parseFloat(ss.paddingTop) - parseFloat(ss.paddingBottom) : innerHeight;
    const room = Math.floor(avail - (grid.offsetHeight - stage.offsetHeight));
    if (room < stage.offsetHeight) { stage.style.setProperty('--stage-h', `${Math.max(min, room)}px`); stage.style.minHeight = `${min}px`; }
  };
  let raf = 0;
  const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  const ro = new ResizeObserver(queue);
  [...grid.children].filter((c) => c !== stage).forEach((c) => ro.observe(c));
  addEventListener('resize', queue);
  document.fonts?.ready.then(queue);
  fit();
  return () => { ro.disconnect(); removeEventListener('resize', queue); cancelAnimationFrame(raf); };
}

export const pad = (n, width = 2) => String(n).padStart(width, '0');
