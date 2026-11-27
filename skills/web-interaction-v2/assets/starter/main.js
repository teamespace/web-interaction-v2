import { defineSection, damp, range, ease } from './motion-core.js';
import { initReveals, armHint, hud, scrollDriver, fitStage } from './kit.js';
import { bindDrag } from './pointer-kit.js';

/* Every number worth tuning lives here, with a comment. */
const CONFIG = {
  steps: ['Front', 'Profile', 'Back', 'Top'], // named steps: the HUD lists them, scroll walks through them
  turnUntil: 0.67,  // progress where the 180° turn ends and the tilt to the top view starts
  maxTurn: 180,     // degrees of yaw over the turn window
  maxTilt: 70,      // degrees the object tips back for the top view
  follow: 10,       // damp lambda: how tightly the object follows the scroll (6–14)
  dragGain: 0.6,    // progress per stage width dragged (a full-width drag moves 60% of the section)
};

initReveals();

/* ---------- example section: replace with the chosen pattern ---------- */
defineSection(document.querySelector('[data-section="example"]'), (ctx) => {
  const obj = ctx.el.querySelector('.example-object');
  const stage = ctx.el.querySelector('.stage');
  const setHud = hud(ctx.el);
  const unfit = fitStage(ctx.el);   // stacked (phone) frame: the stage takes what copy + HUD leave of 100svh
  const used = armHint(ctx.el, ['pointerdown', 'keydown', 'touchstart']); // scroll marks it used below
  const N = CONFIG.steps.length;
  const drive = scrollDriver(ctx.el, { steps: N });  // scroll is the single source of truth
  let p = drive.p;

  // Other inputs move the scroll position, so scroll, drag and keys never disagree.
  const unbind = bindDrag(stage, { onMove: (dx) => drive.nudge((dx / stage.clientWidth) * CONFIG.dragGain) });
  let still = 0; // reduced motion: the section is not pinned, so keys jump between views directly
  const go = (d) => {
    if (!ctx.reduced) return drive.seekStep(drive.step + d);
    still = Math.min(N - 1, Math.max(0, still + d)); draw(still / (N - 1));
  };
  const onKey = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { go(1); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { go(-1); e.preventDefault(); }
  };
  stage.addEventListener('keydown', onKey);

  const draw = (q) => {
    const yaw = ease.inOutCubic(range(q, 0, CONFIG.turnUntil)) * CONFIG.maxTurn;
    const tilt = ease.inOutCubic(range(q, CONFIG.turnUntil, 1)) * CONFIG.maxTilt;
    obj.style.transform = `rotateY(${yaw.toFixed(2)}deg) rotateX(${tilt.toFixed(2)}deg)`;
    const step = Math.min(N - 1, Math.round(q * (N - 1)));
    setHud(CONFIG.steps[step], q, tilt > 1 ? `Tilted ${Math.round(tilt)}°` : `Turned ${Math.round(yaw)}°`, step);
  };

  return {
    update(dt) {
      const target = drive.p;
      if (target > 0.05) used();
      p = damp(p, target, CONFIG.follow, dt);
      draw(p);
    },
    renderStatic() { draw(0); },            // reduced motion: the front view, steps still reachable by keys
    destroy() { unbind(); unfit(); stage.removeEventListener('keydown', onKey); },
  };
});
