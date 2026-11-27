import { defineSection, damp, clamp } from './motion-core.js';
import { initReveals, armHint, hud, pad } from './kit.js';

/* Every number worth tuning lives here, with a comment. */
const CONFIG = {
  maxTilt: 18,      // degrees the object leans toward the cursor
  follow: 8,        // damp lambda: higher follows the cursor more tightly (6–14)
  idleSway: 6,      // degrees of slow sway on touch / before the first move
};

initReveals();

/* ---------- example section: replace with the chosen pattern ---------- */
defineSection(document.querySelector('[data-section="example"]'), (ctx) => {
  const obj = ctx.el.querySelector('.example-object');
  const stage = ctx.el.querySelector('.stage');
  const setHud = hud(ctx.el);
  armHint(ctx.el, ['pointermove', 'pointerdown', 'keydown', 'touchstart']); // cursor-driven: hovering is using it
  let tx = 0, ty = 0, x = 0, y = 0, moved = false;

  const onMove = (e) => {
    const r = stage.getBoundingClientRect();
    tx = clamp((e.clientX - r.left) / r.width) * 2 - 1;
    ty = clamp((e.clientY - r.top) / r.height) * 2 - 1;
    moved = true;
  };
  ctx.el.addEventListener('pointermove', onMove);

  return {
    update(dt, t) {
      const ax = moved ? tx : Math.sin(t * 0.6) * (CONFIG.idleSway / CONFIG.maxTilt);
      x = damp(x, ax, CONFIG.follow, dt);
      y = damp(y, moved ? ty : 0, CONFIG.follow, dt);
      obj.style.transform = `rotateY(${(x * CONFIG.maxTilt).toFixed(2)}deg) rotateX(${(-y * CONFIG.maxTilt).toFixed(2)}deg)`;
      const lean = Math.min(1, Math.hypot(x, y));
      setHud(lean > 0.6 ? 'Leaning' : lean > 0.15 ? 'Following' : 'Resting', lean, pad(Math.round(lean * 100)));
    },
    renderStatic() { obj.style.transform = 'none'; setHud('Static', 0, '00'); },
    destroy() { ctx.el.removeEventListener('pointermove', onMove); },
  };
});
