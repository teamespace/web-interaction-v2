# `brush-and-wiggle` — gosok sampai bersih, goyang sampai copot

| | |
| --- | --- |
| **Referensi** | R18 — Wiggle ([trycloudflare tunnel, es-saas-pediatric-dentist-wiggle](https://per-celebrate-continue-housewares.trycloudflare.com/es-saas-pediatric-dentist-wiggle/)) · satu-satunya section: sikat plak + gigi susu goyang. Feedback tim: "oke, tapi lebih realistis dan rapih layoutnya" |
| **Menjelaskan** | rutinitas perawatan; before → after yang bisa dipegang sendiri |
| **Cocok untuk** | klinik gigi anak, pasta/sikat gigi anak, pembersih lensa atau kaca (embun), deterjen (noda di kain), detailing mobil (debu di cat + baut longgar), skincare (masker dikelupas) |
| **Template layout** | `split` di dalam section pinned (copy kolom 1–4, stage 6–12, HUD langkah di bawah copy) |
| **Trigger** | scroll (pinned: menjalankan seluruh rutinitas) · drag/scrub dan tap/klik/Enter yang memajukan posisi scroll · waktu (dorongan idle) |
| **Teknik default** | Standard — plate AI yang teregistrasi + erase Canvas 2D + spring tulisan tangan; semua mekanik di kode, AI hanya render |

## Story contract

- Klinik gigi anak: "Interaksi ini menunjukkan **rutinitas sikat gigi anak** dengan cara **scroll menyikat gigi satu per satu lalu menggoyang gigi susu sampai copot (atau gosok dan tap sendiri)**; penonton belajar **plak menumpuk di garis gusi, dan gigi goyang itu normal**."
- Pembersih lensa: "Interaksi ini menunjukkan **kacamata berembun dan bernoda** dengan cara **usap lensa sampai jernih, lalu ketuk sekrup longgar sampai lepas ke kotak**; penonton belajar **satu semprot + satu usap cukup**."

```
eyebrow:   Fig. 03 — Two minutes, twice a day
headline:  Clean teeth, one wobbly hero
explainer: Scroll and the brush sweeps each tooth clean, then the wobbly one rocks loose. Or scrub and tap it yourself.
hint:      Scroll or scrub
hud:       Routine · Brushing · 7 of 11 clean   + langkah: 01 Brushing · 02 Wiggling · 03 Tooth out
```

## Anatomi

Urutan yang dilihat penonton (section pinned; panjangnya dihitung dari jumlah gigi dan tap):

1. Section menempel. Mulut realistis (render lembut, bukan kartun) dengan film plak kuning pucat di garis gusi. Gigi goyang sesekali bergoyang sendiri (dorongan idle tiap 4.5 s). Sikat parkir tegak di samping mulut. HUD: "Routine · Brushing · 0 of 11 clean".
2. **Scroll, tahap Brushing** (≈ 25vh per gigi): sikat menunggangi sapuan, gigi demi gigi dari kiri; plak di gigi itu terhapus dari kiri ke kanan mengikuti scroll, counter naik (`7 of 11 clean`). Scroll balik = plak kembali; state selalu = posisi scroll.
3. **Gosok sendiri** kapan saja: geser menyamping di mulut (mouse atau jari) = `drive.nudge` maju, jadi gosokan menjalankan sapuan yang sama dengan scroll; tap mulut = gigi berikutnya. Gosokan tidak punya state sendiri, jadi scroll dan gosokan tidak pernah berselisih.
4. **Tahap Wiggling** (≈ 20vh per tap): tiap ambang tap yang dilewati scroll menendang gigi ke arah berlawanan (spring longgar 2.47 Hz), gigi bergeser sedikit dan celah gusi menggelap. Tap gigi = maju satu ambang. Tap sebelum gigi bersih hanya menggoyang (sikat dulu).
5. **Ambang ke-5 → Tooth out**: gigi copot, melambung ke kotak simpan, kotak squash. HUD "Tooth out · 1 tooth in the box". Sisa ±60vh = hold, lalu pin lepas. Scroll balik melewati ambang ini mengembalikan gigi.

Layer stage (belakang → depan), semua dalam satu ruang scene 1000×640, di dalam `.sticky`: `mouth-base` (plate dengan socket kosong) → sprite gigi goyang (pivot di akar) → bayangan celah gusi → `gum-front` (overlay gusi di depan akar) → canvas plak → area mulut (satu-satunya `touch-action: none`) → tombol tap 48 px → kotak simpan → sikat (`pointer-events: none`).

## Angka dari referensi → CONFIG

| Parameter | Default (R18) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| scene | 1000×640 unit; canvas plak 1600×1024 (1.6×) | | semua logika dalam unit scene |
| `vh` (scroll) | — (R18 tanpa scroll) | gigi 20–35, tap 15–25, hold 40–80 | `--scroll-length = 100vh + gigi × 25 + tap × 20 + 60` (vh): 11 gigi + 5 tap = 535vh, ±80–100vh per tahap HUD wiggle/out dan ±25vh per gigi. JS menyetelnya, nilai markup fallback |
| `stages` | — | 3 | nama langkah HUD = isi `<li>`: Brushing · Wiggling · Tooth out |
| `wiggle` | spring k 240, c 6, m 1 (≈ 2.47 Hz, ζ ≈ 0.19), substep 120 Hz | k 180–300, c 4–9 | `createSpring` sudah substep 120 Hz |
| `tapKick` | ±170°/s selang-seling → puncak +8.06° @ 80 ms, −4.34° @ 297 ms, +2.33° @ 496 ms; diam ±1 s | 120–220 | label HUD R18 berganti di progress > 0.12 (tap pertama = 0.2) |
| `taps` | 5 tap, atau ±1800 unit gosokan berbobot (`kick(vx·0.9·dt)`) | 3–7 | gosokan = opsi L1, tidak ada di kode default |
| `idle` | 90°/s tiap 4.5 s sampai disentuh (puncak ±4°) | 3–6 s | tidak mengubah progress |
| pivot + `slide` | akar di `gum + 6` unit; usulan R18: `translateX(deg·0.25 px)` + celah gusi `min(1, |deg|/8)·0.5` | | geser + celah = kritik R18, bukan source |
| `flight` | 0.95 s, arc 120, spin +560° (outCubic), scale → 0.55 (inCubic); x linear, y `0.35t³ + 0.65t − arc·4t(1−t)` | spin 0–560 | default 180° (560° terbaca kartun); arc 5 keyframe dari rect gigi ke rect kotak, jadi selalu mendarat |
| squash kotak | 520 ms, 1 → (1.18, .8) → (.94, 1.08) → 1, `cubic-bezier(.22,1,.36,1)`, origin 50% 100% | | |
| `dragGain` | — (R18: stamp di jejak pointer, ±1800 unit) | 0,06–0,12 | progress per lebar stage gosokan menyamping (Little Molars 0,09 ≈ 1 region per 0,6 lebar stage). Arah kiri atau kanan sama-sama maju |
| stamp (L1 saja) | grid sampel tiap 7 unit; erase ±42 × ±17, alpha 0,55; progress ±48 × ±26; bersih di 92% | | gosok bebas R18; butuh state per gigi, lihat catatan di bawah Inti kode |
| sikat | lebar 38% stage, origin di ujung bulu; follow λ 26 / pulang λ 5; tilt 18° + clamp(vx·0.011, ±16) λ 10, kecepatan λ 14, istirahat −6° (parkir di bawah mulut) | | di sini sikat menunggangi posisi scroll (λ 14), tidak mengikuti pointer; parkir tegak di samping mulut = −80° (rekomendasi) |
| tombol gigi / ambang drag | 48×48 px / 6 px mouse, 10 px touch | ≥ 44 px | |

## Tangga teknik

- **Lite** — hanya gosok-sampai-bersih: dua plate realistis dari satu master (bersih + plak), plak di-erase Canvas 2D, counter per item; tanpa gigi goyang terpisah. R18 menggambar semuanya dengan SVG (0 gambar); itu yang dikritik tim, jadi tidak dipakai lagi sebagai rung.
- **Standard (default)** — "realistis" versi tim: satu master render AI → plate teregistrasi (bersih, socket, plak), sprite gigi + overlay gusi, sikat dan kotak sebagai cutout. Mekanik (erase, sampel, spring, lintasan) tetap kode. Stamp lunak, layout 12 kolom, satu CTA.
- **Rich** — goyang dari image sequence: video image-to-video 3–4 s "loose baby tooth rocking left and right", 24–36 frame di-crop ke area gigi, frame dipilih dari sudut spring (`map(deg, −8…8)`). Paling meyakinkan, tapi kamera/warna sering drift dan harus diselaraskan. Busa = 3–5 sprite gelembung.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Mekanik dan angka R18: spring 240/6, tap ±170°/s, 5 tap atau 1800 unit gosokan, terbang 560° ke amplop + 14 bintang, sikat sebagai cursor (hover), panah keyboard 26/22 unit. |
| 2 Refined | Versi default di file ini: render realistis teregistrasi, gosokan = scroll (satu state), tanpa ghost demo, `touch-action: none` hanya di mulut, state hanya di HUD (tanpa layout shift), 12 kolom, ≤ 4 ukuran font, gusi beda warna dari latar. |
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
| `brush.webp` | `cutout` | tampak samping lurus 0°, kepala di kiri, ±40 KB | `Photorealistic studio product photograph of a child's toothbrush seen exactly from the side, horizontal, head on the left with the bristles facing down. Same soft studio light as the mouth. Isolated on a pure flat #0000FF blue background, no shadow on the background. No text, …` → `media_prep.sh key brush.png brush.webp 0x0000ff` (bulu putih + gagang hijau/mint: key biru, bukan putih atau hijau) |
| `tooth-box.webp` | `cutout` | kotak simpan kecil, tutup terbuka, cahaya sama, ±40 KB | `Photorealistic studio product photograph of a small <wooden / enamel> tooth keepsake box with the lid open, front view, same soft studio light. Isolated on a pure flat #00FF00 green background, no shadow. No text, …` |

Catatan rute: semua plate dari **satu master**, selalu edit, tidak pernah generate ulang (prinsip R18). `gen_image.py --ref` dan editor Flow/OpenArt tidak menjamin piksel di luar area edit identik, jadi tempel balik hanya area yang diedit lewat mask berblur:
`ffmpeg -i mouth-base.png -i raw.png -i teeth-mask.png -filter_complex "[1][0]scale2ref[e][b];[b]format=gbrp[b2];[e]format=gbrp[e2];[2]format=gbrp[m];[b2][e2][m]maskedmerge" mouth-plaque.png` (`format=gbrp` di ketiga input wajib: tanpa itu `maskedmerge` mencampur plane YUV dan warna bocor di tepi mask).
Sprite dan overlay: `ffmpeg -i mouth-clean.png -i loose-mask.png -filter_complex "[1]format=gray[m];[0][m]alphamerge,crop=W:H:X:Y" loose.png` (catat X, Y, W, H sebagai `--lx --ly --lw --lh` dalam unit scene = px ÷ 1.6). Sikat hijau/mint jangan di-key dari latar hijau (gagangnya ikut hilang) dan jangan dari putih (bulu putihnya ikut hilang): generate di #0000FF lalu `media_prep.sh key … 0x0000ff` (matte biru + despill biru; diuji pada sikat mint Little Molars, bulu utuh di latar terang dan gelap), atau `--transparent`. Setiap edit plate (socket, plak): `media_prep.sh diff master.png edit.png diff.png` dan lihat bahwa hanya area yang diminta berubah (round 2: edit "hapus satu gigi" menghapus dua). Rect plak per gigi (`data-items`) = kotak dari `teeth-mask`, tanpa gigi goyang.

## Markup

```html
<!-- Pinned: --scroll-length = 100vh + teeth * 25vh + taps * 20vh + 60vh (11 teeth + 5 taps = 535vh). JS sets it from the data; this is the fallback. -->
<section class="section section--pinned" id="brush" data-section="brush" style="--scroll-length: 535vh" aria-labelledby="brush-title">
  <div class="sticky">
    <div class="grid" data-layout="split">
      <div class="copy">
        <p class="eyebrow">Fig. 03 — Two minutes, twice a day</p>
        <h2 id="brush-title" class="headline">Clean teeth, one wobbly hero</h2>
        <p class="explainer">Scroll and the brush sweeps each tooth clean, then the wobbly one rocks loose. Or scrub and tap it yourself.</p>
        <span class="hint" data-hint>Scroll or scrub</span>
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
        <!-- Plaque rect per tooth in scene units, left to right = the order scroll brushes them. Never over the loose tooth. -->
        <script type="application/json" data-items>[{"x":262,"y":250,"w":74,"h":46},{"x":342,"y":244,"w":74,"h":48}]</script>
      </div>
      <div class="hud hud--steps" aria-live="polite"><span class="hud__title">Routine</span><span class="hud__label" data-hud-label>Brushing</span>
        <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>0 of 11 clean</span>
        <ol class="hud__steps"><li>Brushing</li><li>Wiggling</li><li>Tooth out</li></ol></div>
    </div>
  </div>
</section>
```

CSS inti (semua posisi dari angka scene yang sama dengan JS, jadi satu sumber):

```css
.bw-stage { height: auto; min-height: 0; aspect-ratio: 1000 / 640; touch-action: pan-y; user-select: none; }
.bw-stage > * { position: absolute; }
.bw-fill, .bw-mouth { inset: 0; width: 100%; height: 100%; }
.bw-mouth { inset: 14% 11% 8%; width: auto; height: auto; touch-action: pan-y; cursor: grab; } /* sideways scrub brushes, vertical swipe scrolls */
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
- **State hanya di HUD** (`hud--steps`, satu baris tinggi tetap + daftar langkah); hint statis 1–3 kata yang memudar. R18 mengganti teks hint, wrap jadi 2 baris di klimaks, dan menggeser stage 12 px.
- **Gusi beda warna dari latar.** R18: `--gum #F4B3BE` = background halaman, rahang bawah terbaca bolong. `--bg` diambil dari warna latar plate (krem hangat), gusi rose tua di render.
- **Komposisi stage**: mulut di tengah mengisi ±76% lebar, sikat parkir tegak di samping, kotak sejajar baseline mulut, satu CTA utama + tombol ghost sama lebar. Copy + stage + HUD muat dalam satu frame pinned (100svh) di desktop dan di 390×844.

## Inti kode

```js
import { defineSection, createSpring, damp, clamp, lerp, range } from './motion-core.js';
import { bindDrag } from './pointer-kit.js';
import { hud, armHint, scrollDriver } from './kit.js';

const W = 1000, H = 640;                     // R18: one scene space for plates, canvas, sprites and pointer
const CONFIG = {
  vh: { tooth: 25, tap: 20, out: 60 }, stages: ['Brushing', 'Wiggling', 'Tooth out'], // scroll per action (vh); HUD steps = the <li>
  dragGain: 0.09,                            // scrub: progress per stage width of sideways rubbing (either direction brushes forward)
  follow: 14, tilt: { base: 18, perSpeed: 0.011, max: 16, rest: -80 }, // R18: brush lambda; tilt (deg) at work / parked
  slide: 0.25,                               // R18 proposal: px of sideways slide per degree of rock
  wiggle: { stiffness: 240, damping: 6 }, tapKick: 170, taps: 5, idle: [4.5, 90], // R18: loose spring, deg/s per tap, taps, idle nudge
  flight: { dur: 0.95, arc: 120, spin: 180, end: 0.55 }, // R18 spun 560 deg; 180 reads less cartoonish
};

defineSection(document.querySelector('[data-section="brush"]'), (ctx) => {
  const $ = (s) => ctx.el.querySelector(s);
  const stage = $('[data-stage]'), mouth = $('[data-mouth]'), canvas = $('[data-plaque]'), brush = $('[data-brush]');
  const loose = $('[data-loose]'), tap = $('[data-tap]'), gap = $('[data-gum-gap]'), box = $('[data-box]');
  const items = JSON.parse($('[data-items]').textContent), N = items.length; // plaque rect per tooth {x, y, w, h}, brushing order
  const V = CONFIG.vh, T = CONFIG.taps, sum = N * V.tooth + T * V.tap + V.out; ctx.el.style.setProperty('--scroll-length', `${100 + sum}vh`);
  const B = (N * V.tooth) / sum, Wg = B + (T * V.tap) / sum;          // progress where brushing / wiggling end
  // Scroll is the ONLY state. Reduced motion has no pin, so a local progress stands in (with nudge, so scrubbing still works).
  const drive = ctx.reduced ? { p: 0, seek(p) { this.p = clamp(p); sync(); }, nudge(dp) { this.seek(this.p + dp); } } : scrollDriver(ctx.el);
  const v = (n) => parseFloat(getComputedStyle(stage).getPropertyValue(n)), home = { x: v('--hx'), y: v('--hy') };
  const g = canvas.getContext('2d'), wob = createSpring(CONFIG.wiggle), setHud = hud(ctx.el), used = armHint(ctx.el);
  const b = { ...home, px: home.x, vx: 0, tilt: CONFIG.tilt.rest };
  let u = 1, k = 1, img = null, dir = 1, taps = 0, popped = false, touched = false, idleT = 0, flight;
  // One tooth's state f (0..1) comes from scroll: plaque left of x + f * w is gone. The dirty plate is drawn only inside the rects.
  const wipe = (it, f) => {
    if (f === it.f) return; const x0 = it.x + it.w * f; it.f = f;
    g.clearRect(it.x, it.y, it.w, it.h); if (f === 1) return;
    g.drawImage(img, x0 * k, it.y * k, (it.x + it.w - x0) * k, it.h * k, x0, it.y, it.x + it.w - x0, it.h);
  };
  const sync = () => {                                                // progress -> clean teeth, wiggles, pop, HUD
    const p = drive.p, s = range(p, 0, B) * N, t = Math.min(T, Math.floor(range(p, B, Wg) * T + 1e-4));
    if (img) items.forEach((it, m) => wipe(it, clamp(s - m)));
    if (t !== taps) { dir = -dir; if (!ctx.reduced) wob.kick(CONFIG.tapKick * dir); taps = t; if ((t === T) !== popped) (popped ? unpop : pop)(); }
    const st = popped ? 2 : s >= N ? 1 : 0;
    setHud(CONFIG.stages[st], p, [`${Math.floor(s + 1e-6)} of ${N} clean`, `${taps} of ${T} wiggles`, '1 tooth in the box'][st], st);
    return s;
  };
  const pop = () => {                                                 // an arc measured from the live rects: it always lands in the box
    popped = true; gap.style.opacity = 0; Object.assign(loose.style, { zIndex: 6, transformOrigin: '50% 50%' });
    const r = box.getBoundingClientRect(), o = loose.getBoundingClientRect(), F = CONFIG.flight;
    const dx = r.left + r.width / 2 - o.left - o.width / 2, dy = r.top + r.height / 2 - o.top - o.height / 2;
    const at = (t) => `translate(${(dx * t).toFixed(1)}px, ${(dy * t - F.arc * u * 4 * t * (1 - t)).toFixed(1)}px) rotate(${F.spin * t}deg) scale(${lerp(1, F.end, t)})`;
    const land = () => { box.classList.add('is-full'); if (!ctx.reduced) box.animate(  // R18 squash, origin bottom
      [{ transform: 'scale(1)' }, { transform: 'scale(1.18, .8)' }, { transform: 'scale(.94, 1.08)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' }); };
    if (ctx.reduced) { loose.style.transform = at(1); land(); return; }
    flight = loose.animate([0, 0.25, 0.5, 0.75, 1].map((t) => ({ transform: at(t) })), { duration: F.dur * 1000, easing: 'cubic-bezier(.3,0,.6,1)', fill: 'forwards' });
    flight.finished.then(land, () => {});
  };
  const unpop = () => { popped = false; flight?.cancel(); box.classList.remove('is-full'); Object.assign(loose.style, { zIndex: '', transformOrigin: '', transform: '' }); };
  const place = () => { brush.style.transform = `translate(${(b.x * u).toFixed(1)}px, ${(b.y * u).toFixed(1)}px) rotate(${b.tilt.toFixed(2)}deg)`; };
  // Scrub = move the scroll. Rubbing sideways on the mouth advances the brushing; the brush itself always rides the scroll.
  const unbind = bindDrag(mouth, {
    onMove: (dx, dy) => { touched = true; if (drive.p < B && Math.abs(dx) > Math.abs(dy)) drive.nudge((Math.abs(dx) / stage.clientWidth) * CONFIG.dragGain); },
    onTap: () => { touched = true; const m = Math.floor(range(drive.p, 0, B) * N + 1e-6); if (m < N) drive.seek(((m + 1) / N) * B + 1e-3); }, // tap = next tooth
  });
  const onTap = () => {                                               // a real <button>: tap, click, Enter, Space
    touched = true;
    if (drive.p < B - 1e-3 || popped) { dir = -dir; wob.kick(CONFIG.tapKick * dir); return; } // brush first: it only rocks
    drive.seek(B + ((taps + 1) / T) * (Wg - B) + 1e-3, { smooth: false }); // one tap = one wiggle step of scroll
  };
  const onAuto = () => drive.seek(B + 1e-3);                          // "Clean for me": glide through the brushing
  tap.addEventListener('click', onTap); $('[data-auto]').addEventListener('click', onAuto);
  const plate = Object.assign(new Image(), { src: canvas.dataset.src });
  plate.decode().then(() => {
    k = (canvas.width = plate.naturalWidth) / W; canvas.height = plate.naturalHeight; g.setTransform(k, 0, 0, k, 0, 0);
    items.forEach((it) => { it.f = -1; }); img = plate; sync();
  }, () => {});                                                      // a missing plate leaves the clean base visible
  return {
    update(dt) {
      const s = sync(), Tl = CONFIG.tilt, on = s > 0 && s < N, it = items[Math.min(N - 1, Math.floor(s))];
      const to = on ? { x: it.x + it.w * (s % 1), y: it.y + it.h / 2 } : home;   // brushing: ride the sweep; else park
      b.x = damp(b.x, to.x, CONFIG.follow, dt); b.y = damp(b.y, to.y, CONFIG.follow, dt);
      b.vx = damp(b.vx, (b.x - b.px) / dt, 14, dt); b.px = b.x;       // R18: speed smoothed with lambda 14
      b.tilt = damp(b.tilt, on ? Tl.base + clamp(b.vx * Tl.perSpeed, -Tl.max, Tl.max) : Tl.rest, 10, dt);
      place(); if (drive.p > 0.01) used();
      if (!touched && (idleT += dt) > CONFIG.idle[0]) { idleT = 0; wob.kick(CONFIG.idle[1]); }
      const deg = wob.step(dt); if (popped) return;
      loose.style.transform = `translateX(${(deg * CONFIG.slide).toFixed(2)}px) rotate(${deg.toFixed(2)}deg)`;
      gap.style.opacity = (Math.min(1, Math.abs(deg) / 8) * 0.5).toFixed(2); // R18 proposal: the gum gap shows as it rocks
    },
    onResize() { u = stage.clientWidth / W; place(); },
    renderStatic() { sync(); },                                       // reduced motion: scrub, taps and the button move the local progress
    destroy() { unbind(); tap.removeEventListener('click', onTap); $('[data-auto]').removeEventListener('click', onAuto); flight?.cancel(); },
  };
});
```

Gosokan tidak punya state sendiri: geseran menyamping di mulut hanya `drive.nudge`, dan sikat selalu menunggangi posisi scroll. Jadi tidak ada "gigi bersih" yang harus dikejar scroll (versi sebelumnya: stamp menghapus canvas sendiri, lalu `seek` menyusul; dua state yang bisa berselisih). **Gosok bebas R18 (L1)** — stamp lunak di jejak pointer (`destination-out`, elips 42 × 17, alpha 0,55, sampel tiap 7 unit, gigi bersih di 92%) — hanya kalau brief meminta "gosok di mana saja"; ia butuh state per gigi + `seek` penyusul, dan scroll balik harus menggambar ulang plak.

### Variant: foto yang diberikan (16:9) + wipe per region (Little Molars)

Klien sering memberi satu foto 16:9 (mis. 1920×1072) + versi plak, bukan plate 1000:640 yang di-generate untuk pola ini. Build Little Molars memakai:

- **Scene = ukuran foto** (`W = 1920, H = 1072`), semua angka dalam piksel foto. Stage adalah **jendela crop** ke foto itu, per breakpoint: `--vx --vy --vw --vh` (phone crop lebih rapat supaya gigi tetap besar: `290 50 1340 990`; ≥ 768 px `160 0 1600 1072`). `.stage { aspect-ratio: calc(var(--vw) / var(--vh)) }`, scene `left: calc(var(--vx) / var(--vw) * -100%)`, `width: calc(1920 / var(--vw) * 100%)`. Tepi crop di-feather ke `--bg` (mask linear 8% / 5%), `--bg` di-sample dari tepi foto.
- **Region, bukan rect per gigi.** Foto asli tidak punya rect gigi yang rapi; bagi tiap lengkung jadi 5 pita (x 480–1440), atas kiri → kanan lalu bawah kanan → kiri (ular, tanpa lompat). Plak per region dihapus dengan **front lunak** (`createLinearGradient` 46 px, `destination-out`) yang mengikuti sikat, bukan potongan tegak.
- **Sikat orientasi apa pun.** Anchor = titik tengah ujung bulu sebagai pecahan gambar (`tip: [0.894, 0.069]` untuk sikat horizontal kepala di kanan), sama dengan `transform-origin` CSS. Sudut dari **garis gusi** (`gumU` / `gumL`, 9 titik `[x, y]` dibaca dari plate plak, interpolasi linear + `atan2`), dan `scaleY(−1)` saat pindah ke lengkung bawah supaya bulu tetap menghadap gusi. Sikat vertikal: ukur `tip` ulang dan tambah 90° ke sudut.
- **Sikat melewati tepi stage** (lapisan atas tanpa `overflow: hidden`), jadi di template `split` gagangnya menyeberang ke kolom copy. Pakai `data-flip` (stage kiri, copy + HUD kanan) supaya gagang mengarah keluar halaman, atau parkir sikat di sisi yang jauh dari copy.
- Stops untuk panah: tiap region bersih, sikat parkir, tiap goyangan, gigi di kotak; `seek(stop + 1e-3, { smooth: false })` maju, dan cari stop sebelumnya dengan `< p − 2e-3` (offset dua arah).

```js
// Region wipe for a provided plate: regions in brushing order, a soft front that follows the brush.
const Bd = { x0: 480, x1: 1440, n: 5, upper: [280, 560], lower: [560, 830] }, FEATHER = 46, bw = (Bd.x1 - Bd.x0) / Bd.n, regions = [];
for (let i = 0; i < Bd.n; i++) regions.push({ x: Bd.x0 + i * bw, y: Bd.upper[0], w: bw, h: Bd.upper[1] - Bd.upper[0], dir: 1 });
for (let i = Bd.n - 1; i >= 0; i--) regions.push({ x: Bd.x0 + i * bw, y: Bd.lower[0], w: bw, h: Bd.lower[1] - Bd.lower[0], dir: -1 });
const drawPlaque = (g, img, s) => {          // s = regions brushed (0..N, fractional), straight from scroll progress
  g.clearRect(0, 0, 1920, 1072);
  regions.forEach((r, m) => {
    const f = Math.min(1, Math.max(0, s - m)); if (f >= 1) return;
    g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
    g.drawImage(img, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
    if (f > 0) {
      const front = r.dir > 0 ? r.x + (r.w + FEATHER) * f : r.x + r.w - (r.w + FEATHER) * f;
      const gr = g.createLinearGradient(front - FEATHER * r.dir, 0, front, 0);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr;
      r.dir > 0 ? g.fillRect(r.x, r.y, front - r.x, r.h) : g.fillRect(front, r.y, r.x + r.w - front, r.h);
    }
    g.restore();
  });
};
const gum = (pts, x) => {                    // piecewise-linear gumline: y and slope (deg) at x
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0] || i === pts.length - 1) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
    return { y: y0 + (y1 - y0) * t, a: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI };
  }
};
```

## Mobile, touch & reduced-motion

- **Scroll = jalur utama di HP.** Tidak ada area yang menjebak scroll: stage dan mulut `touch-action: pan-y`. Swipe vertikal di mana pun men-scroll halaman dan menjalankan rutinitas; gosokan menyamping di mulut tetap menyikat (gerakan sikat gigi yang wajar). R18 memasang `none` di seluruh stage: jebakan scroll setinggi 234 px.
- Touch: gosokan hanya dihitung saat geseran lebih menyamping daripada vertikal; swipe vertikal = scroll halaman (yang juga menyikat). Kalau browser mengambil gesture sebagai pan, `pointercancel` mengakhiri gosokan tanpa efek samping (tidak ada state yang tertinggal). Tombol gigi 48×48 px.
- HP (4 kolom): copy → stage → HUD di dalam `.sticky` 100svh. Stage 1000:640 selebar kolom (±350 px), jadi plate harus mengisi ±76% lebar dengan mulut supaya gigi tetap ±30 px atau lebih. Foto yang diberikan dengan margin lebar: crop lebih rapat di HP lewat `--vx --vy --vw --vh` (Variant foto; Little Molars memotong 1920×1072 jadi 1340×990 di HP), dan cek posisi parkir sikat di crop itu (`parkPhone`). HUD HP hanya menamai langkah aktif (starter).
- Keyboard: scroll halaman (spasi, PageDown, panah) menjalankan rutinitas; tombol gigi (Enter/Space) memajukan satu goyangan; "Clean for me" meluncurkan halaman ke akhir tahap Brushing.
- Reduced-motion: starter melepas pin, jadi progress lokal menggantikan scroll (`drive` lokal). `renderStatic` → tidak ada loop; `drive` lokal punya `seek` **dan** `nudge`, jadi gosokan, tap mulut, dan "Clean for me" tetap memajukan progress dan plak langsung hilang, tap memajukan goyangan tanpa ayunan, tap ke-5 menaruh gigi di kotak tanpa terbang dan squash.
- `defineSection` menghentikan loop saat section tidak terlihat.

## Jebakan

- **Dua sumber state = berselisih.** Gosokan tidak menyimpan "gigi bersih" sendiri: ia hanya `nudge` posisi scroll. Kalau gosokan dicatat terpisah (stamp + catch-up), scroll balik menampilkan gigi bersih dengan counter yang salah.
- **Gagang sikat menyeberang ke copy.** Sikat sengaja boleh keluar dari stage; di `split` biasa (copy kiri, stage kanan) gagang sikat horizontal yang kepalanya di kanan menutup kolom copy saat menyikat sisi kiri. Pakai `data-flip`, atau balik gambar sikat supaya gagang mengarah ke tepi halaman.
- **Reduced-motion tanpa `nudge`.** `drive` lokal yang hanya punya `seek` membuat gosokan melempar error di reduced-motion. Selalu sediakan keduanya.
- **`scrollTo` dibulatkan ke piksel.** `seek` ke ambang tepat bisa mendarat 1 px sebelum ambang dan `floor()` memberi angka lama. Tambahkan epsilon kecil (`+ 1e-3`) di setiap `seek` ke ambang.
- **Ghost demo R18** menggosok 2 gigi sendiri 0.9 s setelah load: counter sudah 02 sebelum disentuh. Tidak ada ghost demo; dorongan idle hanya menggoyang gigi.
- Plate plak tidak boleh menutupi gigi goyang. Rect di `data-items` tidak boleh menyentuh area gigi itu.
- Plate yang tidak teregistrasi menghasilkan kotak di tepi tiap rect. Selalu `maskedmerge` (dengan `format=gbrp`) kembali ke master.
- Sprite gigi harus membawa sedikit gusi di bawah mahkota dan overlay `gum-front` harus menutupinya; tanpa itu, sudut potongan sprite terlihat saat gigi berayun.
- (Stamp L1) Jangan naikkan ambang bersih ke 100%: stamp lunak meninggalkan film tipis di tepi dan "piksel terakhir" tidak akan ketemu.
- Canvas plak 1600×1024 lunak di desktop retina (stage 826 px × DPR 2). Kalau stage > ±800 px di layar retina, buat plate 2000×1280.
- Spin 560° + amplop + 14 bintang (R18) membuat versi realistis kembali kartun: spin 180°, kilau kecil di kotak. Animasi terbang di-`cancel()` kalau scroll balik melewati ambang copot; `finished` lalu reject, jadi selalu beri handler kedua.
- Dengan Lenis aktif, `window.scrollTo` di `seek` dilawan Lenis; arahkan ke `lenis.scrollTo(y, { immediate: true })`.
