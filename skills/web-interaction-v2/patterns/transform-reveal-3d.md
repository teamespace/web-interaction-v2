# `transform-reveal-3d` — bahan mentah terbuka, produk keluar dari dalamnya

| | |
| --- | --- |
| **Referensi** | R12 — Palmo ([palmo.co.in](https://www.palmo.co.in/)) · sticky canvas: kelapa berputar, terbelah, menyatu, lalu burst (kaleng pop keluar dari dalam), runway kaleng berputar, HUD yang sinkron |
| **Menjelaskan** | asal → produk: bahan mentah berubah jadi produk jadi ("ini memang dari ___") |
| **Cocok untuk** | air kelapa / jus (buah → kaleng/botol), cokelat (buah kakao → batang), kopi (ceri → kantong biji), skincare (bunga/biji → botol serum), teh (daun → tin) |
| **Template layout** | `chapters` (pinned, canvas WebGL transparan full-bleed di belakang, nama produk di caption, HUD baris bawah) |
| **Trigger** | scroll (scrub) · ←/→ / PageUp/PageDown dan tombol chapter di HUD (menggeser posisi scroll) · cursor untuk tilt (desktop) |
| **Teknik default** | Lite (ada generator video) — dua `scrub-clip` hasil generate di-scrub scroll · Standard (ada GLB/generator 3D) — Three.js PBR + range timeline tanpa GSAP; burst di-scrub, **tanpa** scroll lock |

## Story contract

- Air kelapa: "Interaksi ini menunjukkan **kaleng ini memang dari kelapa utuh** dengan cara **scroll memutar dan membuka kelapa, lalu kaleng meletup keluar dari dalamnya**; penonton belajar **isinya air kelapa asli, bukan perisa**."
- Cokelat: "Interaksi ini menunjukkan **batang cokelat berasal dari buah kakao** dengan cara **scroll membelah buah kakao, isinya menghilang, batang cokelat muncul dari tengah**; penonton belajar **asal bahan bakunya**."

```
eyebrow:   Fig. 03 — Where it starts
headline:  Cracked open, straight into the can
explainer: Scroll to open the coconut. Keep going and the can breaks out of it.
hint:      Scroll
hud:       Fruit to can · Cracked open · 062%    steps: 01 Whole fruit · 02 Inside · 03 Burst · 04 Canned (tombol)
```

## Anatomi

1. Layer belakang: `--bg` polos + scrim tipis; canvas WebGL transparan di `.stage` (full-bleed).
2. Scene graph bersarang seperti R12: `tilt > shake > group{ left{core}, right, product }`. Produk disembunyikan **di dalam** bahan mentah dengan scale ~0, jadi "keluar dari dalam" tidak perlu hitung posisi.
3. Fase scrub (satuan timeline R12, 1u ≈ 105vh): putar ke samping (0–1u) → belahan kanan geser + salto, belahan kiri berputar, kamera dolly-in sehingga bagian dalam terlihat (0.5–2u) → hold (2–2.5u) → menyatu lagi (2.5–3.5u) → miring 30° (3.5–4u).
4. Burst (4–5.5u, di-scrub): progress window diubah jadi "burst clock" dalam detik R12 (0–2.8 s). Getar (amplitudo naik lalu turun), isi menghilang, dua belahan terlempar, produk pop dengan overshoot dan miring −60°.
5. Nama produk di `.caption` naik dari mask (R12: judul mendarat 1.9–2.8 s, expo.out).
6. Runway (5.5–6.5u): produk berputar 720°.
7. HUD `hud--steps` dari timeline yang sama: judul "Fruit to can" (apa yang diukur), label fase halus (Turning → Opening → Inside → Closing → Tilting → Shaking → Cracked open → Popping → Canned), nilai `000% → 034% → 062% → 100%` (seberapa jauh menuju kaleng, checkpoint R12), dan empat chapter bernama (Whole fruit · Inside · Burst · Canned) yang sekaligus tombol.
8. Progress dari `scrollDriver(ctx.el, { steps: 4 })`. Tombol chapter dan ←/→ / PageUp/PageDown (saat section ter-pin) memanggil `drive.seek()` ke titik `land` chapter, jadi scroll tetap satu-satunya state dan smooth scroll ikut memutar timeline di antaranya.
9. Sepanjang section: tilt mengikuti cursor (±15°); di touch, sway idle pelan.

## Angka dari referensi → CONFIG

| Parameter | Default (R12) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `--scroll-length` | ±620vh di 5 section; scrub 4u ≈ 420vh | 500–800vh | 780vh = 6.5u × ±105vh + 100vh stage (rekomendasi). 105vh/unit sendiri estimasi R12 |
| `units` | scrub 4u + burst (terkunci, berbasis waktu) + runway 100vh | burst 1–2u | burst 1.5u = rekomendasi pengganti lock; runway 1u ≈ 100vh |
| Putar (show) | rot group (−10°, 90°, −10°), 0–1u, `power2.inOut` | amplitudo ×0.8–1.2 | `power2` GSAP = cubic → `ease.inOutCubic` |
| Buka (open) | belahan kanan x 0→1, rot (−360°, 120.6°), 0.5–2u | | |
| Look | belahan kiri rot (−365°, 8°), kamera z 5 → 3.5, 0.5–1.5u | kamera 3.2–4.2 | dolly-in memperlihatkan isi |
| Hold / tutup | 2–2.5u / 2.5–3.5u | hold 0–0.5u | |
| Miring akhir | rot z 0→30°, 3.5–4u, `power1.out` | | `power1` = quad; di kode pakai `outCubic` (rekomendasi, mirip) |
| Burst clock | ±2.7 s (3D), judul selesai di 2.8 s | | dipetakan ke window 4–5.5u |
| Getar | amp 0→1 dalam .6 s (`power2.out`), berhenti .5 s di 1.0 s (`power2.in`); jitter ±.018 posisi, ±1.6–2.2° rotasi, tiap .04 s | | di kode: sinus ±0.08 s per ayunan |
| Isi (core) | scale 1→0, 0–1.2 s, `power2.in` | | |
| Belah | x ∓1.35, 1.0–2.6 s, `power2.in` | 1–1.6 | |
| Pop | scale 0→3, rot z 0→−60°, 1.3–2.7 s, `back.out(1.6)` | overshoot 1.2–2 | |
| Judul produk | yPercent 115→0, .9 s `expo.out` di 1.9 s, stagger .035 dari tengah | | di kode tanpa split per huruf (rekomendasi) |
| HUD | 4 label, counter 000→100, titik 0/34/62/100 | | dipasang ke waktu event R12: shake 0 s, burst 1.0 s, can 1.3 s, selesai 2.7 s. Di sini counter diberi satuan `%` dan label fase dipecah per window `u` (rekomendasi) |
| `chapters` [awal, land] (u) | — | land di dalam chapter | Whole fruit [0, 1] · Inside [1.5, 2.25] (hold) · Burst [3.5, 5] (produk sudah keluar) · Canned [5.5, 6.2]. Rekomendasi kami; batas mengikuti fase R12 |
| Runway | rot 720°, 100vh (50vh mobile), scrub .6 | 360–720° | di kode berputar di sumbu Y supaya label terbaca (R12: Z) |
| Tilt | ±15°, lerp `dt·3` | 6–15°, λ 2–5 | `damp(…, 3, dt)` |
| Skala model | 12 desktop / 7 di ≤ 1025px | | `mobileScale` 7/12 |
| DPR | `[1, 2]` | cap 1.5 di HP (rekomendasi) | |
| Env | HDRI 1.67 MB, `environmentIntensity` .4 + ambient .4 | | default di sini: `RoomEnvironment` (0 byte) |
| Reverse (Rich, lock) | `timeScale` 1.2 | | hanya kalau memakai scroll lock |
| Riak air (Rich) | RT 512² float ping-pong, Fresnel F0 .02 | `HalfFloatType` | |
| Lenis | lerp .075, wheel .8, touch .9, `syncTouch` | | opsional |

Kolom *Rentang aman* adalah rekomendasi kami, bukan angka dari referensi.

## Tangga teknik

- **Lite (default kalau ada generator video)** — tanpa 3D: dua `scrub-clip` hasil generate (clip 1 = putar + belah, clip 2 = produk muncul) atau keduanya sebagai satu `sequence` di canvas, di-scrub di window yang sama (scrub 0–4u, burst 4–5.5u). HUD dan nama produk tetap dari burst clock. Runway bisa diganti clip ketiga (turntable produk). Paling realistis per byte, karena isinya video fotoreal.
- **Standard (default kalau ada GLB atau generator 3D, atau tidak ada generator sama sekali)** — Three.js r160 dengan 4 part GLB (`left`, `right`, `core`, `product`), atau part prosedural **realistis** mengikuti `three-realism.md` (kulit dari `IcosahedronGeometry` + noise + tekstur generate, isi dengan material tembus cahaya, kaleng `LatheGeometry` logam + label `CanvasTexture`). Stand-in polos di kode hanya pratinjau layout: section diberi `data-placeholder` sampai model/part realistis terpasang. Timeline adalah fungsi murni `pose(u)`: scroll balik memutar ulang semuanya dengan tepat, refresh di tengah halaman aman, dan tidak perlu GSAP. Burst di-scrub, tidak mengunci scroll.
- **Rich** — burst R12 asli: begitu scrub melewati 4u, scroll dikunci (Lenis `stop()` / overflow hidden, pin jadi `position: fixed`), lalu burst clock maju oleh **waktu** (`s += dt`) memakai `pose()` yang sama; scroll balik melewati titik itu memutar mundur 1.2× lebih cepat. HUD disinkron lewat event + budget (`budget = sisa durasi / timeScale`, durasi tween HUD = `min(jarak label, budget − .15)`). Tambahan: riak air GPU di `core` yang bereaksi ke cursor, tilt gyroscope di HP (izin iOS di gesture pertama). Hanya untuk level 4–5.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Timeline R12 lengkap (putar, buka, hold, tutup, miring, burst, runway 720°), label HUD 4 fase dan counter 000→100. Satu perubahan sengaja: burst di-scrub, bukan dikunci. |
| 2 Refined | Sama, plus GLB ≤ 2 MB (Draco/Meshopt), `RoomEnvironment` pengganti HDRI, `renderStatic` di pose akhir, skala mobile 7/12, runway di sumbu Y agar label terbaca, sway idle di touch. |
| 3 Adapted | Bahan dan produk brand sendiri (kakao → batang, ceri kopi → kantong, bunga → serum); label kaleng dari `still` + nama produk digambar dengan font brand di `CanvasTexture`; HUD menamai fase dengan bahasa brand; nama produk mendarat di caption. |
| 4 Remix | Burst dengan scroll lock (rung Rich) dan HUD event budget; atau gabung dengan `process-chapters` (setelah produk keluar, tiga chapter menjelaskan pembuatannya); atau `variant-spin-swap` di runway (putaran ganti varian di puncak). |
| 5 Experimental | Penonton sendiri yang membelah: drag dua belahan menjauh (`bindDrag`), produk pop saat jarak melewati `split`; riak air mengikuti cursor; atau warna halaman berubah dari warna kulit ke warna produk sepanjang burst clock. |

## Aset

| File | ID | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `origin.glb` | `model` | ≤ 2 MB Draco/Meshopt, ≤ 50k tris, 4 node bernama `left`, `right`, `core` (anak `left`), `product`; pivot di bidang belah, transform di-apply, produk di tengah dengan skala 1 | generator 3D / user: `Photoreal <raw ingredient> cut cleanly in half along its vertical axis, the two halves slightly apart, <inside: flesh / liquid / seeds> visible. Neutral studio light, plain background. No text, no letters, no words, no watermark, no signature.` → pisah jadi 4 node di Blender |
| `label.webp` | `still` | 2048×1024 (bungkus 2:1), tepi kiri-kanan menyambung | `Flat packaging artwork for a <can / bottle> wrap: <motif taken from the ingredient>, <palette>, seamless left and right edges, flat even light, no perspective. No text, no letters, no words, no watermark, no signature.` → nama produk ditulis di `CanvasTexture` dengan font brand |
| `origin-whole.png` | `still` | Lite: 16:9, objek di tengah | `Studio product photograph like <concrete source>: a whole <raw ingredient> on <surface>. Locked-off camera, object centred, empty space around it. <light>. <palette>. No text, no letters, no words, no watermark, no signature.` |
| `origin-open.png`, `origin-product.png` | `still` | Lite: image2image berantai | `Same photo, same camera, same light. The <ingredient> is split into two halves pulled apart; <inside> visible.` lalu `Same photo. The halves rest at both sides; a <product> stands upright between them.` |
| `split.mp4`, `pop.mp4` | `scrub-clip` | Lite: 24 fps, 4–6 s, 1920 all-intra ≤ 6 MB | `Locked-off camera, no camera movement. <the ingredient turns and splits into two halves> in one continuous motion. Nothing else moves. No cuts.` start/end = still berurutan |
| `origin-end.webp` | `still` | pose akhir, fallback kalau WebGL gagal | render `renderStatic` atau frame terakhir `pop.mp4` (`media_prep.sh poster`) |

Catatan rute: rung Lite **butuh start + end frame** di setiap clip, dan start `pop` = end `split` (hand-off). Lalu `media_prep.sh scrub raw/split.mp4 assets/split.mp4 1920 24 22`. Versi `-m.mp4` (960 lebar, all-intra) ikut dibuat untuk HP; atau pakai `media_prep.sh frames` untuk sequence. Model 3D: dari user, generator 3D kalau terhubung (mis. MCP Higgsfield `generate_3d` dari foto produk hasil generate), atau part prosedural realistis (`three-realism.md`) dengan tekstur hasil generate. Stand-in polos tidak pernah diserahkan.

## Markup

```html
<section class="section section--pinned" id="origin" data-section="origin" style="--scroll-length: 780vh" aria-labelledby="origin-title">
  <div class="sticky">
    <div class="grid" data-layout="chapters">
      <div class="stage" aria-hidden="true"></div><!-- the WebGL canvas is appended here -->
      <div class="copy">
        <p class="eyebrow">Fig. 03 — Where it starts</p>
        <h2 id="origin-title" class="headline">Cracked open, straight into the can</h2>
        <p class="explainer">Scroll to open the coconut. Keep going and the can breaks out of it.</p>
        <span class="hint" data-hint>Scroll</span>
      </div>
      <div class="caption"><p class="headline" data-name>Coconut water, canned</p></div>
      <div class="hud hud--steps"><span class="hud__title">Fruit to can</span>
        <span class="hud__label" data-hud-label aria-live="polite">Turning</span>
        <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>000%</span>
        <ol class="hud__steps" aria-label="Chapters"><li><button type="button" data-go="0">Whole fruit</button></li>
          <li><button type="button" data-go="1">Inside</button></li><li><button type="button" data-go="2">Burst</button></li>
          <li><button type="button" data-go="3">Canned</button></li></ol></div>
    </div>
  </div>
</section>
```

```css
/* transform-reveal-3d: soft scrim, the product name rises out of a mask */
[data-section="origin"] .stage::after { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to top, color-mix(in oklab, var(--bg) 80%, transparent), transparent 40%); }
[data-section="origin"] .caption { overflow: clip; }
[data-section="origin"] [data-name] { opacity: 0; will-change: transform; }
/* chapter names in the HUD are buttons: the whole step (number + name) is the hit area */
.hud__steps > li:has(button) { position: relative; padding-bottom: var(--s-2); }
.hud__steps button { all: unset; cursor: pointer; }
.hud__steps button::after { content: ""; position: absolute; inset: 0; }
.hud__steps > li:has(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; } /* li clips, so ring the li */
```

## Inti kode

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { defineSection, range, damp, lerp, ease } from './motion-core.js';
import { hud, armHint, scrollDriver, pad } from './kit.js';

const D = Math.PI / 180, io = ease.inOutCubic; // GSAP power2.inOut = cubic
const CONFIG = {
  model: '',               // 'assets/origin.glb' (nodes left, right, core, product); '' = plain stand-ins = layout preview only
  units: 6.5, follow: 6,   // R12 units (1u ≈ 105vh): scrub 4 + burst 1.5 + runway 1; damp lambda (recommendation)
  camZ: [5, 3.5],          // R12 dolly-in so the inside fills the frame
  burst: [4, 5.5], burstSec: 2.8, // scrubbed window (u) carrying R12's timed burst (3D 2.7 s, title lands 2.8 s)
  split: 1.35, pop: 3, popTilt: -60, overshoot: 1.6, // R12: halves ±1.35, product 0→3 and -60°, back.out(1.6)
  jitter: 0.018, jitterRot: 2, spin: 720, // R12: shake ±0.018 / ±1.6–2.2°; runway degrees
  tilt: 15, tiltFollow: 3, mobileScale: 7 / 12, // R12: pointer tilt degrees, lerp dt*3; model scale 7 vs 12
  wide: { shiftX: 0.2, scale: 0.75 }, // ≥1200 px: move the object right of the copy column and shrink it a little (ours)
  chapters: [[0, 1], [1.5, 2.25], [3.5, 5], [5.5, 6.2]], // [starts at u, land u] for Whole fruit · Inside · Burst · Canned
  labels: [[0, 'Turning'], [0.5, 'Opening'], [2, 'Inside'], [2.5, 'Closing'], [3.5, 'Tilting'], [4, 'Shaking'],
    [4.536, 'Cracked open'], [4.696, 'Popping'], [5.5, 'Canned']], // [from u, HUD label]; 4.536 / 4.696 u = burst 1.0 / 1.3 s
  counter: [[0, 1, 34], [1, 1.3, 62], [1.3, 2.7, 100]], // burst seconds [from, to] -> HUD counter (R12 checkpoints)
};

defineSection(document.querySelector('[data-section="origin"]'), (ctx) => {
  const stage = ctx.el.querySelector('.stage'), name = ctx.el.querySelector('[data-name]');
  const token = (v) => new THREE.Color(getComputedStyle(ctx.el).getPropertyValue(v).trim());
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); stage.append(renderer.domElement);
  renderer.setPixelRatio(Math.min(devicePixelRatio, ctx.small ? 1.5 : 2)); // R12 dpr [1, 2]
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; // R02 product-shot look
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50); // fov: recommendation
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.AmbientLight(0xffffff, 0.4)); // R12 ambient .4
  // tilt > shake > group{ left{core}, right, product }: the product hides inside the origin (R12)
  const [tilt, shake, group] = [0, 1, 2].map(() => new THREE.Group());
  const mat = (v, o) => new THREE.MeshPhysicalMaterial({ color: token(v), roughness: 0.6, side: THREE.DoubleSide, ...o });
  const half = (phi) => new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, phi, Math.PI), mat('--ink'));
  let left = half(-Math.PI / 2), right = half(Math.PI / 2);
  let core = new THREE.Mesh(new THREE.CircleGeometry(0.92, 48), mat('--bg', { roughness: 0.1 }));
  let product = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.4, 48), mat('--accent', { metalness: 0.6, roughness: 0.3 }));
  core.rotation.y = Math.PI / 2; left.add(core); group.add(left, right, product); shake.add(group); tilt.add(shake); scene.add(tilt);
  if (!CONFIG.model) ctx.el.dataset.placeholder = ''; // plain stand-ins never ship: check.mjs fails until a model/realistic parts are in
  if (CONFIG.model) new GLTFLoader().load(CONFIG.model, ({ scene: m }) => {
    const parts = ['left', 'right', 'core', 'product'].map((n) => m.getObjectByName(n));
    if (parts.includes(undefined)) return console.warn('origin.glb needs nodes left, right, core, product');
    group.clear(); [left, right, core, product] = parts; group.add(left, right, product);
    if (core.parent !== left) left.attach(core); if (ctx.reduced) api.renderStatic();
  });
  let px = 0, py = 0, sp = 0; const onMove = (e) => { px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1; };
  if (ctx.fine) addEventListener('pointermove', onMove, { passive: true });
  const setHud = hud(ctx.el), used = armHint(ctx.el), drive = scrollDriver(ctx.el, { steps: CONFIG.chapters.length });
  const at = (u, T) => T.findLastIndex(([a]) => u >= a); // index of the last row starting at or before u
  const go = (i, u = CONFIG.chapters[i][1]) => ctx.reduced ? (pose(u, 0), renderer.render(scene, camera)) // not pinned: show that pose
    : drive.seek(u / CONFIG.units); // otherwise buttons and keys only move the scroll; the timeline follows it
  const onClick = (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); };
  const onKey = (e) => {             // ←/→ and PageUp/PageDown step through chapters while the section is pinned
    const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key], r = ctx.el.getBoundingClientRect();
    const to = at(drive.p * CONFIG.units, CONFIG.chapters) + (d || 0);
    if (!d || r.top > 1 || r.bottom < innerHeight - 1 || to < 0 || to >= CONFIG.chapters.length || e.target.closest('input, textarea, select')) return;
    e.preventDefault(); go(to);      // first/last chapter: the key falls through and the page scrolls on
  };
  ctx.el.addEventListener('click', onClick); addEventListener('keydown', onKey);
  // Pure function of timeline units: scrolling back replays everything exactly, no lock, no GSAP.
  const pose = (u, t) => {
    const back = 1 - io(range(u, 2.5, 3.5)); // R12: hold 2–2.5u, then everything returns to rest
    const show = io(range(u, 0, 1)) * back, open = io(range(u, 0.5, 2)) * back, look = io(range(u, 0.5, 1.5)) * back;
    const s = range(u, ...CONFIG.burst) * CONFIG.burstSec; // burst clock in R12 seconds
    const crack = ease.inCubic(range(s, 1, 2.6)) * CONFIG.split, pop = ease.outBack(range(s, 1.3, 2.7), CONFIG.overshoot);
    const amp = ease.outCubic(range(s, 0, 0.6)) * (1 - ease.inCubic(range(s, 1, 1.5)));
    group.rotation.set(-10 * D * show, 90 * D * show, (-10 * show + 30 * ease.outCubic(range(u, 3.5, 4))) * D);
    right.position.x = open + crack; right.rotation.set(-360 * D * open, 120.6 * D * open, 0);
    left.position.x = -crack; left.rotation.set(-365 * D * look, 0, 8 * D * look);
    camera.position.z = lerp(CONFIG.camZ[0], CONFIG.camZ[1], look);
    core.scale.setScalar(Math.max(1e-3, 1 - ease.inCubic(range(s, 0, 1.2))));
    product.scale.setScalar(Math.max(1e-3, pop * CONFIG.pop)); // never 0: a zero scale breaks the matrix
    product.rotation.set(0, range(u, CONFIG.burst[1], CONFIG.units) * CONFIG.spin * D, CONFIG.popTilt * D * pop, 'ZYX');
    shake.position.set(Math.sin(t * 79) * amp * CONFIG.jitter, Math.sin(t * 61 + 2) * amp * CONFIG.jitter, 0); // ~0.04 s swings
    shake.rotation.z = Math.sin(t * 71 + 4) * amp * CONFIG.jitterRot * D;
    const n = CONFIG.counter.reduce((v, [a, b, to]) => (s > a ? v + (to - v) * range(s, a, b) : v), 0);
    setHud(CONFIG.labels[at(u, CONFIG.labels)][1], n / 100, `${pad(Math.round(n), 3)}%`, at(u, CONFIG.chapters));
    name.style.opacity = range(s, 1.9, 2.8); // R12: the product name lands at 1.9 s over 0.9 s, expo.out
    name.style.transform = `translateY(${((1 - ease.outExpo(range(s, 1.9, 2.8))) * 115).toFixed(1)}%)`;
  };
  const api = {
    update(dt, t) {
      if ((sp = damp(sp, drive.p, CONFIG.follow, dt)) > 0.05) used();
      pose(sp * CONFIG.units, t);
      const f = ctx.fine; // touch: slow idle sway (R02 wobble) instead of pointer tilt
      tilt.rotation.x = damp(tilt.rotation.x, f ? -py * CONFIG.tilt * D : Math.sin(t * 0.4) * 0.03, CONFIG.tiltFollow, dt);
      tilt.rotation.y = damp(tilt.rotation.y, f ? px * CONFIG.tilt * D : Math.sin(t * 0.3) * 0.03, CONFIG.tiltFollow, dt);
      renderer.render(scene, camera);
    },
    onResize() {
      const { clientWidth: w, clientHeight: h } = stage;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      const wide = innerWidth >= 1200;   // keep the copy column (cols 1–5) clear: shift the projection, not the scene
      if (wide) camera.setViewOffset(w, h, -w * CONFIG.wide.shiftX, 0, w, h); else camera.clearViewOffset();
      tilt.scale.setScalar(ctx.small ? CONFIG.mobileScale : wide ? CONFIG.wide.scale : 1); camera.updateProjectionMatrix();
      if (ctx.reduced) api.renderStatic();
    },
    renderStatic() { pose(CONFIG.burst[1], 0); renderer.render(scene, camera); }, // product out, halves aside, no shake
    destroy() {
      removeEventListener('pointermove', onMove); removeEventListener('keydown', onKey); ctx.el.removeEventListener('click', onClick); renderer.dispose();
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    },
  };
  return api;
});
```

Untuk GLB: part harus punya transform identitas di pivot belahnya, karena `pose()` menulis posisi dan rotasi absolut. Untuk label kaleng, beri `product` material dengan `map` dari `label.webp`.

## Mobile, touch & reduced-motion

- Touch: scroll native menggerakkan timeline; tombol chapter di HUD bisa di-tap (hit area seluruh `li`; di HP hanya chapter aktif yang bernama, yang lain tampil sebagai nomor). Keyboard: ←/→ dan PageUp/PageDown saat section ter-pin, `<button>` asli untuk Tab + Enter. Tilt cursor diganti sway idle (`sin(t·.3–.4)·.03` rad, angka wobble R02). Gyroscope R12 hanya di rung Rich, dengan `DeviceOrientationEvent.requestPermission()` di gesture pertama untuk iOS.
- HP: skala 7/12 (R12), DPR cap 1.5. R12 memendekkan runway ke 50vh di mobile; di sini cukup perkecil `--scroll-length` lewat media query, karena timeline berbasis `p`.
- Reduced-motion: `renderStatic` → pose akhir (produk sudah keluar, belahan di samping, tanpa getar/tilt/spin), HUD "Fruit to can · Canned · 100%" dengan chapter Canned aktif, nama produk tampil. Section tidak pinned di mode ini, jadi tombol chapter langsung menggambar pose `land` chapter itu (still, tanpa getar) alih-alih `seek`. Section tidak lagi pinned (CSS starter). R12 tidak menghormati reduced-motion untuk sekuens 3D.
- Off-screen: `defineSection` menghentikan render (R12: `frameloop` "never" saat tidak terlihat).
- WebGL gagal: tangkap error dari `new THREE.WebGLRenderer`, taruh `<img class="fill" src="assets/origin-end.webp" alt="">` di `.stage`, dan biarkan HUD di "Canned · 100%".

## Jebakan

- **Tombol yang memutar timeline sendiri.** Kalau tombol chapter atau panah menganimasikan `pose()` langsung, scroll dan tampilan berbeda state; scroll sedikit dan objek meloncat. Semua input lain hanya `drive.seek()`, smooth scroll yang memutar timeline di antaranya.
- **`seekStep` membagi rata.** `drive.seekStep(i)` mendarat di `i / (N − 1)`; fase R12 tidak rata (burst di 4–5.5u dari 6.5u), jadi pola ini memakai `seek(land / units)` per chapter dan menghitung chapter aktif dari `u`, bukan dari `drive.step`.
- **Panah global memerangkap keyboard.** Ambil ←/→ dan PageUp/PageDown hanya saat section ter-pin penuh dan masih ada chapter tujuan; di ujung, biarkan browser scroll keluar.
- **HUD tanpa arti.** Counter `062` saja tidak menjelaskan apa pun: selalu `hud__title` ("Fruit to can"), satuan (`%`), dan nama chapter.
- **Scroll lock (R12)**: scroll dikunci ±2.7 s saat burst. User yang scroll cepat merasa "nyangkut"; scroll balik mengunci lagi untuk reverse; `lenis.scrollTo(…, { lock: true })` belum terbukti di semua browser; pin harus diubah ke `position: fixed` supaya iOS tidak loncat. Karena itu default di sini burst di-scrub. Kalau tetap memakai lock (L4–L5): lewati di reduced-motion, batasi ≤ 2.7 s, jangan kunci keyboard, dan uji scroll balik.
- State berbasis waktu tidak bisa diturunkan dari posisi scroll, jadi R12 memaksa `scrollRestoration = 'manual'` + `scrollTo(0)` saat mount. Versi scrub adalah fungsi murni `p`, refresh di tengah halaman tetap benar.
- Model berat: `coconut.glb` 4.65 MB tanpa Draco/KTX2, HDRI 1.67 MB. Budget model ≤ 2 MB; `RoomEnvironment` gratis.
- Sim air ke float render target gagal di sebagian GPU mobile lama → `HalfFloatType` dan matikan sim kalau tidak didukung (Rich).
- `TessellateModifier` + `mergeVertices` saat mount = spike CPU. Tessellate di Blender, bukan di runtime.
- R12 ikut men-deploy perekam debug yang push objek ke `window.__fcrec` setiap frame (cap 30k entri). Jangan log per frame.
- Banyak `<Canvas>` (kartu flavour R12) = banyak WebGL context. Satu canvas per section.
- 1u ≈ 105vh hanya estimasi dari kelas Tailwind R12. Jangan hard-code vh per gerakan; pakai window di `p`/`u`.
- Terjemahan easing GSAP: `power1` = quad, `power2` = cubic, `power3` = quart. Salah terjemah membuat gerak terasa lain.
- Tilt, getar, dan spin di satu objek membuat sudut Euler saling mengganggu. Pakai group bersarang seperti R12, dan urutan `'ZYX'` untuk produk supaya berputar di porosnya sendiri saat miring.
