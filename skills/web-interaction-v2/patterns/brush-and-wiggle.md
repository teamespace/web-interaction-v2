# `brush-and-wiggle` — gosok sampai bersih, goyang sampai copot

| | |
| --- | --- |
| **Referensi** | R18 — Wiggle ([trycloudflare tunnel, es-saas-pediatric-dentist-wiggle](https://per-celebrate-continue-housewares.trycloudflare.com/es-saas-pediatric-dentist-wiggle/)) · satu-satunya section: sikat plak + gigi susu goyang. Feedback tim: "oke, tapi lebih realistis dan rapih layoutnya" |
| **Menjelaskan** | rutinitas perawatan; before → after yang bisa dipegang sendiri |
| **Cocok untuk** | klinik gigi anak, pasta/sikat gigi anak, pembersih lensa atau kaca (embun), deterjen (noda di kain), detailing mobil (debu di cat + baut longgar), skincare (masker dikelupas) |
| **Template layout** | `split` (copy kolom 1–4, stage 6–12, HUD di bawah copy) |
| **Trigger** | drag/scrub (mouse & touch) · tap/klik/Enter · waktu (dorongan idle) |
| **Teknik default** | Standard — plate AI yang teregistrasi + erase Canvas 2D + spring tulisan tangan; semua mekanik di kode, AI hanya render |

## Story contract

- Klinik gigi anak: "Interaksi ini menunjukkan **rutinitas sikat gigi anak** dengan cara **gosok film plak sampai hilang, lalu goyang gigi susu sampai copot**; penonton belajar **plak menumpuk di garis gusi, dan gigi goyang itu normal**."
- Pembersih lensa: "Interaksi ini menunjukkan **kacamata berembun dan bernoda** dengan cara **usap lensa sampai jernih, lalu ketuk sekrup longgar sampai lepas ke kotak**; penonton belajar **satu semprot + satu usap cukup**."

```
eyebrow:   Fig. 03 — Two minutes, twice a day
headline:  Clean teeth, one wobbly hero
explainer: Scrub the yellow film off each tooth. Tap the wobbly one five times and it pops into its box.
hint:      Press and scrub
hud:       Brushing · ▬▬▬▬▬───── · 07 / 12
```

## Anatomi

Urutan yang dilihat penonton:

1. Mulut realistis (render lembut, bukan kartun, bukan foto makro) dengan film plak kuning pucat di garis gusi. Gigi bawah ke-3 sesekali bergoyang sendiri (dorongan idle tiap 4.5 s): affordance tanpa teks. Sikat parkir di samping mulut, bukan di bawahnya.
2. Tekan dan gosok: sikat melompat ke bawah pointer, kepalanya condong mengikuti arah gosok, film plak terhapus dengan tepi lunak di jejaknya.
3. Satu gigi mencapai 92% → sisa film memudar 0.3 s, HUD naik (`07 / 12`).
4. Tap gigi goyang: tiap tap mengayunkannya ke arah berlawanan (spring longgar 2.47 Hz), gigi ikut bergeser sedikit dan celah gusi menggelap sesuai sudut.
5. Tap ke-5: gigi copot, melambung (arc 120) dan mengecil ke kotak simpan, kotak squash sekali. HUD "Tooth out", lalu "All clean · 12 / 12".

Layer stage (belakang → depan), semua dalam satu ruang scene 1000×640: `mouth-base` (plate dengan socket kosong) → sprite gigi goyang (pivot di akar) → bayangan celah gusi → `gum-front` (overlay gusi di depan akar) → canvas plak → area mulut (satu-satunya `touch-action: none`) → tombol tap 48 px → kotak simpan → sikat (`pointer-events: none`).

## Angka dari referensi → CONFIG

| Parameter | Default (R18) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| scene | 1000×640 unit; canvas plak 1600×1024 (1.6×) | | semua logika dalam unit scene |
| `wiggle` | spring k 240, c 6, m 1 (≈ 2.47 Hz, ζ ≈ 0.19), substep 120 Hz | k 180–300, c 4–9 | `createSpring` sudah substep 120 Hz |
| `tapKick` | ±170°/s selang-seling → puncak +8.06° @ 80 ms, −4.34° @ 297 ms, +2.33° @ 496 ms; diam ±1 s | 120–220 | label HUD R18 berganti di progress > 0.12 (tap pertama = 0.2) |
| `taps` | 5 tap, atau ±1800 unit gosokan berbobot (`kick(vx·0.9·dt)`) | 3–7 | gosokan = opsi L1, tidak ada di kode default |
| `idle` | 90°/s tiap 4.5 s sampai disentuh (puncak ±4°) | 3–6 s | tidak mengubah progress |
| pivot + `slide` | akar di `gum + 6` unit; usulan R18: `translateX(deg·0.25 px)` + celah gusi `min(1, |deg|/8)·0.5` | | geser + celah = kritik R18, bukan source |
| `flight` | 0.95 s, arc 120, spin +560° (outCubic), scale → 0.55 (inCubic); x linear, y `0.35t³ + 0.65t − arc·4t(1−t)` | spin 0–560 | 560° terbaca kartun; ±180° untuk versi realistis (rekomendasi) |
| squash kotak | 520 ms, 1 → (1.18, .8) → (.94, 1.08) → 1, `cubic-bezier(.22,1,.36,1)`, origin 50% 100% | | |
| `every` / `erase` / `reach` | stamp + grid sampel tiap 7 unit; erase ±42 × ±17; progress ±48 × ±26, ikut miring sikat | 5–9 unit | progress lebih longgar dari visual = terasa adil |
| `erase.alpha` | usulan R18: stamp radial lunak (tengah .55), bukan lingkaran keras | 0.4–0.7 | |
| `cleanAt` + `fade` | 92%, sisa memudar 0.3 s ("alpha .3 per frame") | 0.88–0.95 | `followToLambda(0.3)` = 21.4/s |
| sikat | lebar 38% stage, origin di ujung bulu; follow λ 26 / pulang λ 5; tilt 18° + clamp(vx·0.011, ±16) λ 10, kecepatan λ 14, istirahat −6° (parkir di bawah mulut); touch diam 1.6 s setelah lepas | | sikat ikut pointer 1:1 saat ditekan; parkir tegak di samping mulut = −80° (rekomendasi) |
| tombol gigi / ambang drag | 48×48 px / 6 px mouse, 10 px touch | ≥ 44 px | |

## Tangga teknik

- **Lite** — hanya gosok-sampai-bersih: dua plate realistis dari satu master (bersih + plak), plak di-erase Canvas 2D, counter per item; tanpa gigi goyang terpisah. R18 menggambar semuanya dengan SVG (0 gambar); itu yang dikritik tim, jadi tidak dipakai lagi sebagai rung.
- **Standard (default)** — "realistis" versi tim: satu master render AI → plate teregistrasi (bersih, socket, plak), sprite gigi + overlay gusi, sikat dan kotak sebagai cutout. Mekanik (erase, sampel, spring, lintasan) tetap kode. Stamp lunak, layout 12 kolom, satu CTA.
- **Rich** — goyang dari image sequence: video image-to-video 3–4 s "loose baby tooth rocking left and right", 24–36 frame di-crop ke area gigi, frame dipilih dari sudut spring (`map(deg, −8…8)`). Paling meyakinkan, tapi kamera/warna sering drift dan harus diselaraskan. Busa = 3–5 sprite gelembung.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Mekanik dan angka R18: spring 240/6, tap ±170°/s, 5 tap atau 1800 unit gosokan, terbang 560° ke amplop + 14 bintang, sikat sebagai cursor (hover), panah keyboard 26/22 unit. |
| 2 Refined | Versi default di file ini: render realistis teregistrasi, stamp lunak, tanpa ghost demo, `touch-action: none` hanya di mulut, state hanya di HUD (tanpa layout shift), 12 kolom, ≤ 4 ukuran font, gusi beda warna dari latar. |
| 3 Adapted | Sikat = produk brand, busa dari warna pasta brand (sprite), kotak simpan = kemasan brand; counter odometer R18 (digit strip `translateY(−n·1.1em)`, .7 s `--ease-spring`); CTA bergoyang sekali saat selesai (R18 1.2 s). |
| 4 Remix | `pick-and-inspect` + pola ini: pilih satu gigi di odontogram, lalu rawat gigi itu (panel menunjukkan % bersih). Atau objek lain: kaca berembun + sekrup longgar, baju bernoda + kancing lepas. |
| 5 Experimental | Plak tumbuh lagi pelan-pelan kalau dibiarkan (opacity naik berbasis waktu), atau gosokan membuka lapisan lain (sinar-X: akar gigi permanen di bawah gigi susu). |

## Aset

| File | ID | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `mouth-clean.png` (master) | `plate` | 1600×1024 (= scene 1000:640) | `Photorealistic studio photograph of a child-size dental model (typodont) with an open, smiling mouth seen straight on: two rows of small primary teeth, deep rose gums clearly darker than the background, soft pink tongue, warm dark gradient inside the mouth. Orthographic front view, mouth centred and filling the middle 76% of the width, calm empty margins left and right. Studio softbox light from above, gentle subsurface scattering on the enamel, matte. Warm cream background. No text, no letters, no words, no watermark, no signature.` |
| `mouth-base.webp` | `plate` (edit) | sama, ≤ 250 KB | `Same image, same camera, same light. Only the third lower tooth from the left is gone: an empty, healthy gum socket remains. Nothing else changes. No text, …` |
| `mouth-plaque.webp` | `plate` (edit dari `mouth-base`) | sama, ≤ 250 KB | `Same image, same camera, same light. Add a thin, matte, semi-transparent pale-yellow plaque film along the gumline and between the teeth of every tooth. Gums, gaps and tongue stay unchanged. Nothing else changes. No text, …` |
| `loose.webp` | `cutout` | crop dari `mouth-clean` (gigi + sedikit gusi di bawahnya), alpha, ±20 KB | — (dipotong, bukan di-generate) |
| `gum-front.webp` | `cutout` | full-frame 1600×1024, hanya strip gusi di depan socket yang opak | — (alpha crop dari `mouth-base`) |
| `brush.webp` | `cutout` | tampak samping lurus 0°, kepala di kiri, ±40 KB | `Photorealistic studio product photograph of a child's toothbrush seen exactly from the side, horizontal, head on the left with the bristles facing down. Same soft studio light as the mouth. Isolated on a pure flat white background, no shadow. No text, …` |
| `tooth-box.webp` | `cutout` | kotak simpan kecil, tutup terbuka, cahaya sama, ±40 KB | `Photorealistic studio product photograph of a small <wooden / enamel> tooth keepsake box with the lid open, front view, same soft studio light. Isolated on a pure flat #00FF00 green background, no shadow. No text, …` |

Catatan rute: semua plate dari **satu master**, selalu edit, tidak pernah generate ulang (prinsip R18). `gen_image.py --ref` dan editor Flow/OpenArt tidak menjamin piksel di luar area edit identik, jadi tempel balik hanya area yang diedit lewat mask berblur:
`ffmpeg -i mouth-base.png -i raw.png -i teeth-mask.png -filter_complex "[1][0]scale2ref[e][b];[b][e][2]maskedmerge" mouth-plaque.png`.
Sprite dan overlay: `ffmpeg -i mouth-clean.png -i loose-mask.png -filter_complex "[1]format=gray[m];[0][m]alphamerge,crop=W:H:X:Y" loose.png` (catat X, Y, W, H sebagai `--lx --ly --lw --lh` dalam unit scene = px ÷ 1.6). Sikat hijau mint jangan di-key dari latar hijau (bulunya ikut hilang): pakai latar putih atau `--transparent`. Rect plak per gigi (`data-items`) = kotak dari `teeth-mask`, tanpa gigi goyang.

## Markup

```html
<section class="section" id="brush" data-section="brush" aria-labelledby="brush-title">
  <div class="grid" data-layout="split">
    <div class="copy">
      <p class="eyebrow">Fig. 03 — Two minutes, twice a day</p>
      <h2 id="brush-title" class="headline">Clean teeth, one wobbly hero</h2>
      <p class="explainer">Scrub the yellow film off each tooth. Tap the wobbly one five times and it pops into its box.</p>
      <span class="hint" data-hint>Press and scrub</span>
      <div class="bw-actions"><a class="cta" href="#visit">Book a first visit</a><button class="bw-ghost" data-auto>Clean for me</button></div>
    </div>
    <div class="stage bw-stage" data-stage style="--lx: 431; --ly: 352; --lw: 64; --lh: 108; --px: 463; --py: 452; --hx: 890; --hy: 610">
      <img class="bw-fill" src="assets/mouth-base.webp" alt="A child's open smile with one wobbly lower tooth">
      <img class="bw-loose" data-loose src="assets/loose.webp" alt="">
      <span class="bw-gap" data-gum-gap></span>
      <img class="bw-fill" src="assets/gum-front.webp" alt="">
      <canvas class="bw-fill" data-plaque data-src="assets/mouth-plaque.webp" aria-hidden="true"></canvas>
      <div class="bw-mouth" data-mouth aria-hidden="true"></div>
      <button class="bw-tap" data-tap aria-label="Wiggle the loose tooth"></button>
      <img class="bw-box" data-box src="assets/tooth-box.webp" alt="Keepsake box for the tooth">
      <img class="bw-brush" data-brush src="assets/brush.webp" alt="">
      <script type="application/json" data-items>[{"x":262,"y":250,"w":74,"h":46},{"x":342,"y":244,"w":74,"h":48}]</script>
    </div>
    <div class="hud" aria-live="polite"><span class="hud__label" data-hud-label>Brushing</span>
      <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>00 / 12</span></div>
  </div>
</section>
```

CSS inti (semua posisi dari angka scene yang sama dengan JS, jadi satu sumber):

```css
.bw-stage { height: auto; min-height: 0; aspect-ratio: 1000 / 640; touch-action: pan-y; user-select: none; }
.bw-stage > * { position: absolute; }
.bw-fill, .bw-mouth { inset: 0; width: 100%; height: 100%; }
.bw-mouth { inset: 14% 11% 8%; width: auto; height: auto; touch-action: none; }   /* the only scroll-trapping area */
.bw-loose { left: calc(var(--lx) / 10 * 1%); top: calc(var(--ly) / 6.4 * 1%); width: calc(var(--lw) / 10 * 1%);
  transform-origin: calc((var(--px) - var(--lx)) / var(--lw) * 100%) calc((var(--py) - var(--ly)) / var(--lh) * 100%); }
.bw-gap { left: calc(var(--lx) / 10 * 1%); top: calc((var(--py) - 10) / 6.4 * 1%); width: calc(var(--lw) / 10 * 1%); height: 3.1%;
  opacity: 0; background: radial-gradient(closest-side, color-mix(in oklab, var(--ink) 70%, transparent), transparent); }
.bw-tap { width: 48px; height: 48px; border: 0; border-radius: 50%; background: transparent; cursor: pointer;
  left: calc((var(--lx) + var(--lw) / 2) / 10 * 1% - 24px); top: calc((var(--ly) + var(--lh) / 2) / 6.4 * 1% - 24px); }
.bw-box { left: 3%; bottom: 12%; width: 11%; transform-origin: 50% 100%; z-index: 5; }
.bw-brush { left: 0; top: 0; width: 38%; translate: -5% -50%; transform-origin: 5% 50%; pointer-events: none; z-index: 7; }
.bw-actions { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s-3); }   /* one primary, equal widths */
.bw-ghost { min-height: 48px; border-radius: 999px; border: 1px solid var(--line); background: none; cursor: pointer; }
```

Aturan layout dari kritik R18 (wajib di versi default):

- **Grid 12 kolom starter** (bukan `minmax(300px, 4.3fr) 8fr` + gap 58 px), hanya token `--s-*`; maks 4 peran tipe, bukan ±11 ukuran, dan counter tidak lebih berat dari headline.
- **State hanya di HUD** (satu baris tinggi tetap); hint statis 1–3 kata yang memudar. R18 mengganti teks hint, wrap jadi 2 baris di klimaks, dan menggeser stage 12 px.
- **Gusi beda warna dari latar.** R18: `--gum #F4B3BE` = background halaman, rahang bawah terbaca bolong. `--bg` diambil dari warna latar plate (krem hangat), gusi rose tua di render.
- **Komposisi stage**: mulut di tengah mengisi ±76% lebar (tanpa pita kosong di bawah), sikat parkir tegak di samping (380 unit tidak muat horizontal), kotak sejajar baseline mulut, tanpa field palsu, satu CTA utama + tombol game ghost sama lebar. Semua muat dalam 900 px tinggi desktop.

## Inti kode

```js
import { defineSection, createSpring, damp, clamp, lerp, ease, followToLambda } from './motion-core.js';
import { hud, armHint, pad } from './kit.js';

const W = 1000, H = 640;                     // R18: one scene space for plates, canvas, sprites and pointer
const CONFIG = {
  rest: [1.6, 5],                            // R18: the brush waits 1.6 s after release, then goes home (damp lambda 5)
  tilt: { base: 18, perSpeed: 0.011, max: 16, rest: -80 }, // R18 (deg); rest -80 = parked upright beside the mouth (R18: -6, under it)
  every: 7,                                  // R18: stamp spacing along a stroke = progress sample grid
  erase: { rx: 42, ry: 17, alpha: 0.55 },    // R18 footprint; soft centre alpha from the R18 realism fix
  reach: { rx: 48, ry: 26 },                 // R18: progress footprint, looser than the erase = feels fair
  cleanAt: 0.92, fade: followToLambda(0.3),  // R18: clean at 92 %, leftovers fade at "alpha .3 per frame" = 21.4/s
  wiggle: { stiffness: 240, damping: 6 },    // R18: 2.47 Hz, zeta 0.19, properly loose
  tapKick: 170, taps: 5, idle: [4.5, 90],    // R18: deg/s per tap, taps to pop, idle nudge (every s, deg/s)
  slide: 0.25,                               // R18 proposal: px of sideways slide per degree of rock
  flight: { dur: 0.95, arc: 120, spin: 560, end: 0.55 }, // R18; spin ~180 reads less cartoonish (recommendation)
};

defineSection(document.querySelector('[data-section="brush"]'), (ctx) => {
  const $ = (s) => ctx.el.querySelector(s);
  const stage = $('[data-stage]'), mouth = $('[data-mouth]'), canvas = $('[data-plaque]'), brush = $('[data-brush]');
  const loose = $('[data-loose]'), tap = $('[data-tap]'), gap = $('[data-gum-gap]'), box = $('[data-box]');
  const items = JSON.parse($('[data-items]').textContent);           // plaque rect per tooth {x, y, w, h}, scene units
  const v = (n) => parseFloat(getComputedStyle(stage).getPropertyValue(n));
  const L = { x: v('--lx'), y: v('--ly'), w: v('--lw'), h: v('--lh') }, home = { x: v('--hx'), y: v('--hy') };
  const g = canvas.getContext('2d'), wob = createSpring(CONFIG.wiggle), setHud = hud(ctx.el);
  const b = { ...home, px: home.x, vx: 0, tilt: CONFIG.tilt.rest, down: false, hold: 0 };
  let u = 1, last = null, ready = false, dir = 1, taps = 0, popped = false, touched = false, idleT = 0;
  armHint(ctx.el);

  // The dirty plate is painted only inside the plaque rects, so the loose tooth is never covered by it.
  const soft = g.createRadialGradient(0, 0, 0, 0, 0, 1);             // unit soft dab, stretched per stamp
  soft.addColorStop(0, `rgba(0,0,0,${CONFIG.erase.alpha})`); soft.addColorStop(1, 'rgba(0,0,0,0)');
  const img = Object.assign(new Image(), { src: canvas.dataset.src });
  img.decode().then(() => {
    const s = (canvas.width = img.naturalWidth) / W; canvas.height = img.naturalHeight; g.setTransform(s, 0, 0, s, 0, 0);
    for (const it of items) {
      g.drawImage(img, it.x * s, it.y * s, it.w * s, it.h * s, it.x, it.y, it.w, it.h);
      it.left = [];                                                  // progress samples on a 7-unit grid
      for (let y = it.y + 3; y < it.y + it.h; y += CONFIG.every) for (let x = it.x + 3; x < it.x + it.w; x += CONFIG.every) it.left.push({ x, y });
      it.total = it.left.length;
    }
    ready = true; report();                                        // HUD now matches the real tooth count
  });
  const finish = (it) => { it.clean = true; if (ctx.reduced) g.clearRect(it.x, it.y, it.w, it.h); else it.fade = 0.3; };
  const stamp = (x, y, rad) => {
    g.save(); g.globalCompositeOperation = 'destination-out';
    g.translate(x, y); g.rotate(rad); g.scale(CONFIG.erase.rx, CONFIG.erase.ry);
    g.fillStyle = soft; g.fillRect(-1, -1, 2, 2); g.restore();
    const c = Math.cos(rad), sn = Math.sin(rad), { rx, ry } = CONFIG.reach;
    for (const it of items) {
      if (it.clean || x < it.x - rx || x > it.x + it.w + rx || y < it.y - rx || y > it.y + it.h + rx) continue;
      it.left = it.left.filter((p) => Math.abs((p.x - x) * c + (p.y - y) * sn) > rx || Math.abs((p.y - y) * c - (p.x - x) * sn) > ry);
      if (1 - it.left.length / it.total >= CONFIG.cleanAt) finish(it);
    }
  };
  const strokeTo = (x, y, rad) => {                                  // walk to the pointer in even 7-unit steps
    if (!last) { stamp(x, y, rad); last = { x, y }; return; }
    for (let d = Math.hypot(x - last.x, y - last.y); d >= CONFIG.every; d -= CONFIG.every) {
      last = { x: lerp(last.x, x, CONFIG.every / d), y: lerp(last.y, y, CONFIG.every / d) };
      stamp(last.x, last.y, rad);
    }
  };
  const report = (done = items.filter((it) => it.clean).length + (popped ? 1 : 0), all = items.length + 1) =>
    setHud(done === all ? 'All clean' : popped ? 'Tooth out' : taps ? 'Almost out' : 'Brushing', done / all, `${pad(done)} / ${pad(all)}`);
  const place = () => { brush.style.transform = `translate(${(b.x * u).toFixed(1)}px, ${(b.y * u).toFixed(1)}px) rotate(${b.tilt.toFixed(2)}deg)`; };
  const pop = () => {                                                // parametric arc, so it always lands in the box
    popped = true; tap.disabled = true; gap.style.opacity = 0;
    const r = box.getBoundingClientRect(), st = stage.getBoundingClientRect(), F = CONFIG.flight;
    const tx = (r.left + r.width / 2 - st.left) / u - (L.x + L.w / 2), ty = (r.top + r.height / 2 - st.top) / u - (L.y + L.h / 2);
    const at = (t) => `translate(${(tx * t * u).toFixed(1)}px, ${((ty * (0.35 * t ** 3 + 0.65 * t) - F.arc * 4 * t * (1 - t)) * u).toFixed(1)}px) ` +
      `rotate(${(wob.value + F.spin * ease.outCubic(t)).toFixed(1)}deg) scale(${lerp(1, F.end, ease.inCubic(t)).toFixed(3)})`;
    const land = () => { box.classList.add('is-full'); report(); if (!ctx.reduced) box.animate(  // R18 squash, origin bottom
      [{ transform: 'scale(1)' }, { transform: 'scale(1.18, .8)' }, { transform: 'scale(.94, 1.08)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' }); };
    Object.assign(loose.style, { zIndex: 6, transformOrigin: '50% 50%' });
    if (ctx.reduced) { loose.style.transform = at(1); land(); return; }
    loose.animate(Array.from({ length: 17 }, (_, i) => ({ transform: at(i / 16) })), { duration: F.dur * 1000, fill: 'forwards' }).finished.then(land);
  };

  // Press and scrub (mouse or touch): the brush jumps under the pointer and stamps come straight from pointer events.
  const onMove = (e) => {
    if (!b.down) return;
    const r = stage.getBoundingClientRect();
    b.x = ((e.clientX - r.left) / r.width) * W; b.y = ((e.clientY - r.top) / r.height) * H;
    if (ready) { strokeTo(b.x, b.y, (b.tilt * Math.PI) / 180); report(); }
    if (ctx.reduced) place();
  };
  const onDown = (e) => {
    if (e.button > 0) return; b.down = touched = true; last = null;
    try { mouth.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } onMove(e);
  };
  const onUp = () => { if (b.down) { b.down = false; last = null; b.hold = CONFIG.rest[0]; } };
  const onTap = () => {                                              // a real <button>: tap, click, Enter, Space
    if (popped) return; touched = true; dir = -dir; wob.kick(CONFIG.tapKick * dir); // alternating kicks rock it
    if (++taps >= CONFIG.taps) pop(); else report();
  };
  const onAuto = () => { touched = true; items.filter((it) => !it.clean).forEach(finish); report(); }; // keyboard path
  const on = [[mouth, 'pointerdown', onDown], [stage, 'pointermove', onMove], [window, 'pointerup', onUp],
    [window, 'pointercancel', onUp], [tap, 'click', onTap], [$('[data-auto]'), 'click', onAuto]];
  on.forEach(([t, type, fn]) => t.addEventListener(type, fn));

  return {
    update(dt) {
      const active = b.down || (b.hold -= dt) > 0, T = CONFIG.tilt;
      if (!active) { b.x = damp(b.x, home.x, CONFIG.rest[1], dt); b.y = damp(b.y, home.y, CONFIG.rest[1], dt); }
      b.vx = damp(b.vx, (b.x - b.px) / dt, 14, dt); b.px = b.x;      // R18: speed smoothed with lambda 14
      b.tilt = damp(b.tilt, active ? T.base + clamp(b.vx * T.perSpeed, -T.max, T.max) : T.rest, 10, dt);
      place();
      for (const it of items) if (it.fade > 0) {                     // leftovers of a clean tooth fade out
        it.fade -= dt; g.save(); g.globalCompositeOperation = 'destination-out';
        g.globalAlpha = it.fade > 0 ? 1 - Math.exp(-CONFIG.fade * dt) : 1; g.fillRect(it.x, it.y, it.w, it.h); g.restore();
      }
      if (!touched && (idleT += dt) > CONFIG.idle[0]) { idleT = 0; wob.kick(CONFIG.idle[1]); }
      const deg = wob.step(dt); if (popped) return;
      loose.style.transform = `translateX(${(deg * CONFIG.slide).toFixed(2)}px) rotate(${deg.toFixed(2)}deg)`;
      gap.style.opacity = (Math.min(1, Math.abs(deg) / 8) * 0.5).toFixed(2); // R18 proposal: the gum gap shows as it rocks
    },
    onResize() { u = stage.clientWidth / W; place(); },
    renderStatic() { report(); },                                    // reduced motion: handlers brush, tap and pop directly
    destroy() { on.forEach(([t, type, fn]) => t.removeEventListener(type, fn)); },
  };
});
```

## Mobile, touch & reduced-motion

- `touch-action: none` **hanya** di `.bw-mouth`; sisa stage `pan-y`. R18 memasang `none` di seluruh stage: jebakan scroll setinggi 234 px (±28% layar 390×844).
- Touch: sikat melompat ke bawah jari dan langsung menyikat, diam 1.6 s setelah jari diangkat lalu pulang. Tombol gigi 48×48 px.
- HP (4 kolom): copy → stage → HUD. Stage 1000:640 selebar kolom (±350 px), jadi plate harus mengisi ±76% lebar dengan mulut supaya gigi tetap ±30 px atau lebih (R18: 33 / 28.5 px). Tombol aksi 2 kolom sama lebar.
- Keyboard: tombol gigi (Enter/Space) dan "Clean for me" (semua gigi memudar bersih). Panah untuk menggerakkan sikat (R18: langkah 26/22 unit, tekan 0.25 s) = opsi L1.
- Reduced-motion: `renderStatic` → tidak ada loop; gosokan tetap menghapus langsung dari event pointer, gigi bersih hilang tanpa fade, gigi goyang tidak berayun, tap ke-5 langsung menaruh gigi di kotak tanpa terbang dan tanpa squash (sama dengan perilaku reduced R18).
- `defineSection` menghentikan loop saat section tidak terlihat (R18 juga melakukannya dengan IO `rootMargin 15%`).

## Jebakan

- **Ghost demo R18** menggosok 2 gigi sendiri 0.9 s setelah load: counter sudah 02 sebelum disentuh. Tidak ada ghost demo di sini; dorongan idle hanya menggoyang gigi, tidak mengubah progress.
- Plate plak tidak boleh menutupi gigi goyang. Rect di `data-items` tidak boleh menyentuh area gigi itu, kalau tidak salinan diam gigi tergambar di atas sprite yang bergoyang.
- Plate yang tidak teregistrasi menghasilkan kotak di tepi tiap rect. Selalu `maskedmerge` kembali ke master.
- Sprite gigi harus membawa sedikit gusi di bawah mahkota dan overlay `gum-front` harus menutupinya; tanpa itu, sudut potongan sprite terlihat saat gigi berayun.
- Jangan naikkan `cleanAt` ke 100%: stamp lunak meninggalkan film tipis di tepi dan "piksel terakhir" tidak akan ketemu. R18 memudarkan sisa dengan "alpha .3 per frame" (tergantung refresh rate): di sini `followToLambda(0.3)`.
- R18 menghaluskan kecepatan sikat dua kali (λ 26 lalu λ 14), sehingga gosokan otomatisnya butuh 6.3 s untuk mencopot gigi. Di sini stamp dari posisi pointer mentah dan gigi copot lewat tap.
- Canvas plak R18 tetap 1600×1024: lunak di desktop retina (stage 826 px × DPR 2 = 1652 px). Kalau stage > ±800 px di layar retina, buat plate 2000×1280 (rekomendasi).
- Spin 560° + amplop + 14 bintang (R18) membuat versi realistis kembali kartun: turunkan spin, ganti bintang dengan kilau kecil di kotak. Saat copot `transform-origin` pindah dari akar ke tengah (lompatan beberapa px, tertutup gerak cepat).
