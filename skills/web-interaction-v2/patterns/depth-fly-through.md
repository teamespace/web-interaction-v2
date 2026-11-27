# `depth-fly-through` — kamera CSS 3D yang terbang menembus dunia brand

| | |
| --- | --- |
| **Referensi** | R20 — Superplay ([superplay.co](https://www.superplay.co/)) · homepage "It's only fun if you're winning": kamera maju di sumbu Z saat scroll, objek melayang, warna berganti per chapter |
| **Menjelaskan** | ekosistem / dunia brand / beberapa "zona" yang dilewati berurutan ("di dunia ini ada A, B, C") |
| **Cocok untuk** | studio game, festival musik (panggung, kuliner, camping), taman bermain/edukasi anak, aplikasi dengan 3 fitur utama, brand mainan atau permen |
| **Template layout** | `chapters` (pinned, stage 3D di belakang, caption + HUD di slot tetap) |
| **Trigger** | scroll (native, tanpa scroll-jacking) |
| **Teknik default** | Standard — CSS 3D (`perspective`) + satu transform kamera per frame yang di-`damp`, tanpa library |

## Story contract

- Festival musik: "Interaksi ini menunjukkan **tiga zona festival (panggung, kuliner, camping)** dengan cara **scroll menerbangkan kamera melewati kata dan objek yang melayang, warna berganti per zona**; penonton belajar **apa saja yang ada di festival dan urutannya**."
- Studio game: "Interaksi ini menunjukkan **dunia game: karakter, koleksi, hadiah** dengan cara **scroll maju menembus tiap 'pulau' dunia itu**; penonton belajar **tiga hal yang bisa dilakukan pemain**."

```
eyebrow:   Fig. 04 — The grounds
headline:  Three stages, one weekend
explainer: Scroll to fly through the festival. Each stop is one zone; the colour tells you where you are.
hint:      Scroll
hud:       Listen · ▬▬▬──── · 01 / 03
caption:   Main stage: forty acts over three nights.    (berganti per chapter)
```

## Anatomi

1. Section pinned (`.section--pinned`, tinggi = jarak tempuh kamera + 100svh). Frame sticky berisi stage 3D di belakang, copy di atas, caption + HUD di bawah, scrim gradient atas-bawah dari `--bg`.
2. Stage = ruang dengan `perspective: 500px`. Di dalamnya **satu** scene `preserve-3d` yang digeser kamera; semua layer diletakkan di kedalaman `--z` masing-masing.
3. Chapter = kata besar di bidang z 0 / −1000 / −3650, makin tinggi di Y (0 / −30vh / −140vh), jadi lintasan kamera diagonal: maju sambil naik.
4. Di antara chapter: cluster objek cutout tersebar +700…−1150 px di sekitar bidang cluster. Yang depan lewat di samping kamera, yang belakang memberi kedalaman.
5. Scroll 1 px = kamera maju 1 px. Objek dekat otomatis bergerak lebih cepat (proyeksi perspektif browser, tanpa angka "speed"). Skala sebuah layer = `P / (P − d)`, dengan `d` = jarak kamera melewati bidangnya (d = −500 → 0,5×, 250 → 2×, 400 → 5×).
6. Tiap layer punya jendela tampil (px scroll). Sebelum layer menembus kamera, opacity-nya turun dalam 0,35 s.
7. Warna latar berganti per band (pink → ungu → kuning), objek punya loop idle lambat (drift + spin, bob, wobble).
8. HUD: label chapter terdekat · progress perjalanan · nomor chapter. Caption menjelaskan chapter itu dalam satu kalimat.

## Angka dari referensi → CONFIG

| Parameter | Default (R20) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `perspective` | 500 px (halaman careers: 100vh) | 400–800 px | makin kecil, makin dramatis kedalamannya |
| Rasio scroll : z | 1 px scroll = 1 px z | tetap 1:1 | tinggi section = travel + dwell + 100svh |
| Chapter z / y | 0 / −1000 (−30vh) / −3650 (−140vh) / −6350 (−350vh) | jarak 1000–2700 px | y ch1 = −25vh − 5vh teks. Mode satu section: 3 chapter (R20 menyarankan potong jadi 2–3) |
| Kamera y | 0 → 50vh (1600) → 150vh (3900) → 315vh (5750) → 350vh (6350) | | di sini dihitung linear antar chapter: kamera tiba di chapter saat y-nya = −y chapter (runtime R20: 31,19vh di scroll 1000) |
| Cluster | foto ±−2200 (y −80vh), domino ±−4300, objek +700…−1150 di sekitar bidang | | |
| Jendela tampil (px) | hero 0–400 · ch1 375–1700 · foto 1150–3500 · ch2 1900–4250 · domino 4000–6500 | akhir jendela teks ≤ bidang + 400 | 400 = 0,8·P (hero R20: 5× lalu hilang). Kode memakai ch1 375–1400 dengan aturan ini |
| Fade jendela | 0,35 s ease-out | 0,25–0,5 s | CSS transition di leaf |
| `bands` | pink 0–1600 · ungu 1600–3900 · kuning 3900–5750 · pink 5750– | | warna `#E61A66 / #AA33FF / #FFD400`; ganti dengan token brand |
| Transisi warna | 0,4 s ease-out | 0,3–0,6 s | `@property --bg` + `transition` |
| `tau` (smoothing) | CSS transition 0,5 s ease-out, retarget ±80 ms via FastDOM + `setTimeout 30` | 0,15–0,2 s | τ adalah usulan catatan riset, bukan angka R20 |
| `maxSpeed` | limiter: Δ > 200 px → `scrollTo(last + 0,555·Δ)` | 4000–8000 px/s | **jangan** tiru limiter-nya; cap di kamera saja (6000 rekomendasi kita) |
| Dwell akhir | z beku di 6350, lalu hanya Y (CTA + footer) | 400–800 px | Mode satu section: z beku di chapter terakhir, 600 px dwell (rekomendasi kita) → total 4250 = akhir jendela ch2 R20 |
| Drift + spin | 10–24 s per arah, `alternate`, geser −25% / +25%, rotate 0 → 420°, maju 25 / 150 px di Z | | `--dur`, `--dz` per objek |
| Bob | 2–5 s, 0,75–5vh, `ease` alternate | | |
| Wobble | 0 → 6° → 0, 6 s ease-in-out, delay 0,5–1,6 s | | |
| Levitation (subhalaman) | 4–6 s ease-in-out, 4–26 px, rotasi dasar tetap | | variasi `float-bob` |
| Partikel (Rich) | 64 / 42 (phone), tampil 16 / 10, z0 −250, step 20, gap 350, 5 / 3 per grup, fade 0,65 s linear, aktif sampai scroll 5100 | | |
| Intro judul (opsional) | `translateY(-100px) rotateX(90deg)` → 0, 0,5 s linear | | |
| Burst koin (Rich) | dari tengah 80 px → posisi 125 px, 180° di 25%, 2 s ease-out, delay 0,75 s | | pakai transform, bukan left/top/width |

## Tangga teknik

- **Lite** — tanpa `preserve-3d`: tiap layer 2D diberi `scale = P / (P − d)` dan opacity dari `stickyProgress`, dengan rumus R20 di atas. Untuk perangkat lemah atau kalau objek sangat banyak. Opsi nol-JS: `animation-timeline: scroll()` pada scene, cek dukungan browser target dulu dan siapkan fallback.
- **Standard (default)** — CSS 3D: `perspective` 500 px, satu `translate3d` kamera per frame dengan `damp`, layer `translateZ`, loop idle CSS di cutout WebP. Tanpa library, ±50 baris JS.
- **Rich** — + partikel kedalaman (64/42, 16/10 tampil), burst intro koin, kata 3D dari CSS (`text-shadow` bertumpuk sebagai extrude + sapuan cahaya) pengganti Lottie R20. Untuk L5: data scene yang sama dipindah ke Three.js 0.160.0 dengan kabut dan partikel instanced.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Perspective 500 px, 1 px scroll = 1 px z, chapter 0 / −1000 / −3650, cluster di −2200, band pink → ungu → kuning di 1600 / 3900, fade 0,35 s, loop drift/bob/wobble dengan durasi R20, cutout mainan glossy. |
| 2 Refined | Kamera `damp` τ 0,18 s (tanpa transition 0,5 s, `setTimeout`, atau limiter), reduced-motion jadi tumpukan chapter datar, loop di-pause off-screen dan di luar jendela, resize ditangani, WebP/WebM alpha (bukan PNG/GIF), `alt=""` untuk dekorasi, caption + HUD per chapter. |
| 3 Adapted | Objek dari dunia brand (alat musik, makanan, tiket), kata chapter = kata kerja cerita ("Listen / Taste / Stay"). Di desktop, `perspective-origin` mengikuti cursor ±6% sehingga parallax asli muncul gratis (usulan kita). Intro judul flip-down 0,5 s seperti hero R20. |
| 4 Remix | Gabung dengan `orbit-gallery`: koleksi mengorbit di chapter pertama, scroll terbang masuk ke salah satu dunianya. Atau dengan `variant-spin-swap`: kamera mendarat di produk pada chapter terakhir, lalu produk bisa diganti variannya. Atau kata chapter jadi tombol yang berubah pill ↔ kata 3D (R20 memakai Lottie; di sini CSS extrude). Atau + partikel kedalaman. |
| 5 Experimental | Kamera berbelok: path x + `rotateY` di tikungan seperti lorong. Atau `perspective` mengecil saat scroll cepat (500 → 350 px, efek warp; usulan kita). Atau scene dipindah ke Three.js dengan kabut dan partikel instanced. |

## Aset

| File | ID (`assets.md`) | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `obj-<name>-<angle>.webp` | `cutout` | WebP alpha, sisi panjang 400–600 px, ≤ 120 KB (koin PNG R20 279–592 px, 37–181 KB) | `Glossy toy-like 3D render like a mobile-game marketing illustration: a single <object> tilted 30 degrees, centred, filling 80% of the frame. Isolated on a pure flat #00FF00 green background, no shadow on the background, soft studio light from the upper left. <palette>. Smooth plastic finish with soft highlights. No text, no letters, no words, no watermark, no signature.` |
| `obj-<name>-<angle2>.webp` | `variant-set` | sama, objek sama dari sudut lain | image2image dari sudut pertama: `Same <object>, same render style, same light and colours. Now tilted 60 degrees and turned slightly to the right. Pure flat #00FF00 green background. No text, no letters, no words, no watermark, no signature.` (R20 memalsukan rotasi 3D dengan banyak sudut + `rotate` 2D) |
| `mascot-<pose>.webp` | `variant-set` | ±800 px, ≤ 250 KB | buat character sheet dulu, lalu per pose: `Same character as the reference image, same proportions, colours and render style. New pose: <pose>. Full body, centred, pure flat #00FF00 green background, no shadow. No text, no letters, no words, no watermark, no signature.` |
| `mascot-wave.webm` (+ `.webp` animasi) | `loop-clip` | 2–3 s, ±800 px, alpha, frame awal = akhir | video: `Locked-off camera, no camera movement. The character waves its hand twice and returns to the exact starting pose. Flat solid #00FF00 background, nothing else moves. No cuts.` start = end = `mascot-hello.png` |
| `photo-<n>.webp` | `still` | 800 × 600, ≤ 120 KB, radius via CSS | **foto asli** brand/tim. Jangan generate "foto tim" untuk klien sungguhan. |
| kata chapter, band warna, partikel | code | token + CSS | code-only |

Catatan rute: cutout di latar hijau lalu `media_prep.sh key` (atau `--transparent` di rute OpenAI). Kalau objeknya hijau, pakai latar biru atau magenta polos dan `key` dengan warna itu. Variasi sudut selalu image2image dari sudut pertama supaya emboss dan warnanya sama. Clip maskot **butuh model video dengan start + end frame** (start = end untuk loop). Model video tidak mengeluarkan alpha, jadi latar harus warna chroma yang jauh dari warna subjek, lalu key dengan ffmpeg ke WebM VP9 alpha (`media_prep.sh key` hanya untuk gambar). Safari butuh HEVC alpha (encoder Apple) atau fallback animated WebP:

```bash
# green-screen clip -> WebM with alpha. R20 started from colorkey similarity 0.28 / blend 0.08: tune per clip.
ffmpeg -i raw/mascot-wave.mp4 -t 2.4 -an -vf "colorkey=0x00ff00:0.28:0.08,despill=type=green,scale=800:-2,fps=30" \
  -c:v libvpx-vp9 -pix_fmt yuva420p -crf 32 -b:v 0 assets/mascot-wave.webm
# Safari fallback. Decode with libvpx-vp9, the native vp9 decoder drops the alpha channel.
ffmpeg -c:v libvpx-vp9 -i assets/mascot-wave.webm -c:v libwebp -q:v 70 -loop 0 assets/mascot-wave.webp
```

Potong clip supaya frame terakhir sama dengan frame pertama sebelum key, lalu cek loop-nya di latar gelap dan terang.

## Markup

```html
<section class="section section--pinned depth" id="depth" data-section="depth" data-band="1"
  aria-labelledby="depth-title" style="--scroll-length: calc(4250px + 100svh)">
  <div class="sticky"><div class="grid" data-layout="chapters">
    <div class="copy">
      <p class="eyebrow">Fig. 04 — The grounds</p>
      <h2 id="depth-title" class="headline">Three stages, one weekend</h2>
      <p class="explainer">Scroll to fly through the festival. Each stop is one zone; the colour tells you where you are.</p>
      <span class="hint" data-hint>Scroll</span>
    </div>
    <p class="caption" aria-live="polite">Main stage: forty acts over three nights.</p>
    <div class="hud"><span class="hud__label" data-hud-label>Listen</span>
      <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>01 / 03</span></div>
    <div class="stage depth__space"><div class="depth__scene" data-scene>
      <div class="depth__layer" data-chapter data-label="Listen" data-note="Main stage: forty acts over three nights."
        data-show="0,400" style="--z:0px"><p class="depth__word">Listen</p></div>
      <div class="depth__obj" data-show="0,400" style="--z:120px; --zm:-150px; left:80%; top:70%">
        <img class="float-spin" src="assets/obj-guitar-30.webp" alt="" style="--dur:16s; --dz:150px"></div>
      <div class="depth__layer" data-chapter data-label="Taste" data-note="Forty kitchens from six islands."
        data-show="375,1400" style="--z:-1000px; --y:-30vh"><p class="depth__word">Taste</p></div>
      <div class="depth__cluster" data-show="1150,3500" style="--z:-2200px; --y:-80vh">
        <div class="depth__obj" style="--z:550px; left:16%; top:38%"><img class="float-bob" src="assets/obj-lantern.webp" alt="" style="--dur:3s"></div>
        <!-- 6–10 objects between +700 and -1150 px around the cluster plane (R20) -->
      </div>
      <div class="depth__layer" data-chapter data-label="Stay" data-note="Tents, showers and quiet hours after two."
        data-show="1900,4250" style="--z:-3650px; --y:-140vh"><p class="depth__word">Stay</p></div>
    </div></div>
  </div></div>
</section>
```

```css
/* Brand tokens block: one colour per band (R20 used pink → purple → yellow) */
@property --bg { syntax: '<color>'; inherits: true; initial-value: #efe9df; }
@property --ink { syntax: '<color>'; inherits: true; initial-value: #17130f; }
.depth[data-band="1"] { --bg: #ff5a8a; --ink: #1c0b24; }
.depth[data-band="2"] { --bg: #9b4dff; --ink: #fff6ec; }
.depth[data-band="3"] { --bg: #ffd23f; --ink: #1c0b24; }
/* Component */
.depth { background: var(--bg); color: var(--ink); transition: --bg .4s var(--ease-out), --ink .4s var(--ease-out);
  --ink-dim: color-mix(in oklab, var(--ink) 64%, transparent); --line: color-mix(in oklab, var(--ink) 16%, transparent); }
.depth__space { perspective: 500px; overflow: hidden; }
.depth__space::after { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(var(--bg), transparent 28%, transparent 66%, var(--bg)); }   /* scrim for copy, caption, HUD */
.depth__scene, .depth__layer, .depth__cluster { position: absolute; inset: 0; transform-style: preserve-3d; }
.depth__layer, .depth__cluster { transform: translate3d(0, var(--y, 0), var(--z, 0)); }
.depth__layer { display: grid; place-items: center; }
.depth__word { font: 400 var(--t-display)/var(--lh-tight) var(--font-display); text-transform: uppercase; }
.depth__obj { position: absolute; width: clamp(64px, 11%, 220px); transform-style: preserve-3d; transform: translate3d(-50%, -50%, var(--z, 0)); }
@media (max-width: 767px) { .depth__obj { transform: translate3d(-50%, -50%, var(--zm, var(--z, 0))); } }
.depth__obj > img { width: 100%; }
/* Fade only the leaves: opacity < 1 on a preserve-3d parent flattens its children */
.depth__word, .depth__obj > img { transition: opacity .35s var(--ease-out); }
.depth.is-live [data-show]:not(.is-on) :is(.depth__word, img) { opacity: 0; }
/* Idle loops on the inner img, so keyframes never overwrite the wrapper's translateZ */
.float-spin { animation: drift var(--dur, 16s) ease infinite alternate; }
@keyframes drift { to { transform: translate3d(-25%, 25%, var(--dz, 25px)) rotate(420deg); } }
.float-bob { animation: bob var(--dur, 3s) ease infinite alternate; }
@keyframes bob { to { translate: var(--dx, .75vh) var(--dy, 2vh); } }
.float-wobble { animation: wobble 6s ease-in-out var(--delay, .5s) infinite; }
@keyframes wobble { 50% { rotate: 6deg; } }
.depth.is-paused img, .depth [data-show]:not(.is-on) img { animation-play-state: paused; }
/* Reduced motion: chapters become plain stacked blocks */
.depth.is-flat .depth__space { perspective: none; }
.depth.is-flat [data-layout="chapters"] > .stage { position: relative; inset: auto; height: auto; }
.depth.is-flat :is(.depth__scene, .depth__layer) { position: relative; transform: none; }
.depth.is-flat .depth__layer { min-height: 40svh; }
.depth.is-flat :is(.depth__cluster, .depth__obj), .depth.is-flat .depth__space::after { display: none; }
```

## Inti kode

```js
import { defineSection, damp, clamp, stickyProgress } from './motion-core.js';
import { hud, armHint, pad } from './kit.js';

const CONFIG = {
  tau: 0.18,        // s camera smoothing (research proposal 0.15–0.2; R20 used a .5 s CSS transition retargeted every ~80 ms)
  maxSpeed: 6000,   // px/s camera cap (ours). Replaces R20's limiter that scrolled the page back: never fight the user's scroll
  bands: [[0, 1], [1600, 2], [3900, 3]], // [scroll px, band]: R20 pink → purple → yellow
};

defineSection(document.querySelector('[data-section="depth"]'), (ctx) => {
  const scene = ctx.el.querySelector('[data-scene]'), caption = ctx.el.querySelector('.caption');
  const num = (el, k) => parseFloat(el.style.getPropertyValue(k)) || 0;
  // Camera stops = chapter planes: arriving at a chapter means camera z = -(its --z) and y = -(its --y).
  const stops = [...ctx.el.querySelectorAll('[data-chapter]')]
    .map((el) => ({ el, z: -num(el, '--z'), y: -num(el, '--y') })).sort((a, b) => a.z - b.z);
  const shows = [...ctx.el.querySelectorAll('[data-show]')].map((el) => [el, ...el.dataset.show.split(',').map(Number)]);
  const setHud = hud(ctx.el), used = armHint(ctx.el, []);   // scroll-driven: we mark the hint used ourselves
  let span = 1, z = 0, y = 0, band = 1, chapter = -1, snap = true;

  const path = (s) => {     // z = scroll px (1:1, R20); y linear between stops; z freezes at the last stop
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1], b = stops[i];
      if (s <= b.z) return [s, a.y + (b.y - a.y) * clamp((s - a.z) / (b.z - a.z))];
    }
    return [stops.at(-1).z, stops.at(-1).y];
  };
  const sync = (s) => {     // windows, colour band, chapter readout: keyed on scroll px, which leads the damped camera
    for (const [el, a, b] of shows) el.classList.toggle('is-on', s >= a && s <= b);
    const bd = CONFIG.bands.reduce((v, [from, n]) => (s >= from ? n : v), 1);
    if (bd !== band) ctx.el.dataset.band = band = bd;
    const c = stops.reduce((m, st, i) => (Math.abs(s - st.z) < Math.abs(s - stops[m].z) ? i : m), 0);
    if (c !== chapter) { chapter = c; caption.textContent = stops[c].el.dataset.note; }
    setHud(stops[c].el.dataset.label, clamp(s / span), `${pad(c + 1)} / ${pad(stops.length)}`);
    if (s > 24) used();
  };
  if (!ctx.reduced) ctx.el.classList.add('is-live');        // windows hide layers only once JS runs

  return {
    onResize() { span = Math.max(1, ctx.el.offsetHeight - innerHeight); },
    update(dt) {
      const s = stickyProgress(ctx.el) * span, [tz, ty] = path(s), lim = CONFIG.maxSpeed * dt;
      if (snap) { z = tz; y = ty; snap = false; }           // entering mid-way (reload, anchor, scrolling up): no fly-in
      z += clamp(damp(z, tz, 1 / CONFIG.tau, dt) - z, -lim, lim);
      y = damp(y, ty, 1 / CONFIG.tau, dt);
      scene.style.transform = `translate3d(0, ${y.toFixed(2)}vh, ${z.toFixed(1)}px)`;
      sync(s);
    },
    onEnter() { snap = true; ctx.el.classList.remove('is-paused'); },
    onLeave() { ctx.el.classList.add('is-paused'); },       // CSS pauses every idle loop off screen
    renderStatic() {
      ctx.el.classList.add('is-flat'); shows.forEach(([el]) => el.classList.add('is-on'));
      setHud(stops[0].el.dataset.label, 0, `01 / ${pad(stops.length)}`);
    },
  };
});
```

Satu transform per frame menggerakkan semua layer; kedalaman, jendela, dan warna semuanya data di markup. Jendela dan band memakai posisi scroll (bukan kamera yang di-damp), jadi layer selalu memudar **sebelum** kamera menembusnya.

## Mobile, touch & reduced-motion

- Touch: scroll native, tidak ada input khusus. Mapping 1:1 di semua lebar (R20 baru mematikan limiter di ≤ 524 px; versi ini tidak punya limiter sama sekali).
- Phone: objek memakai `--zm` kalau ada (R20 memindahkan objek mobile lebih jauh ke belakang lewat media query, mis. koin sampai −1650). Kata chapter tetap `--t-display`, jangan ada teks kecil di bidang jauh.
- Budget layer: ≤ 40 objek `preserve-3d` dalam satu section (rekomendasi kita). R20 memakai ±110 layer dan rasanya di Safari iOS belum diverifikasi.
- Reduced-motion: R20 tidak menanganinya sama sekali. Di sini `renderStatic` menambah `.is-flat`: section tidak lagi pinned (starter), scene dipipihkan, chapter jadi blok bertumpuk biasa, objek disembunyikan, loop mati, semua teks terlihat.
- Off-screen: `onLeave` mem-pause semua loop CSS, dan objek di luar jendela tampil juga di-pause (R20 menjalankan loop walau opacity 0, dan Lottie-nya tidak pernah di-pause).
- Resize/rotasi: Y memakai `vh`, panjang section diukur ulang di `onResize` (R20 menghitung `isMobile` dan tinggi sekali saat load).

## Jebakan

- **Speed limiter melawan user.** R20 menarik halaman mundur (`Δ > 200 px → scrollTo(last + 0,555·Δ)`), sehingga flick cepat tersendat. Batasi kecepatan kamera saja (`maxSpeed`).
- **Jeda karena CSS transition.** Transition 0,5 s yang di-retarget tiap ±80 ms + FastDOM + `setTimeout 30` memberi jeda ±0,5 s dan membuang event saat "busy". Ganti dengan satu `damp` per frame.
- **Layer di belakang kamera.** Layer yang sudah lewat bidang `P` harus disembunyikan lewat jendela opacity (catatan R20). Akhiri jendela teks paling lambat 400 px setelah bidangnya.
- **Opacity di parent `preserve-3d`.** Opacity < 1 memaksa parent jadi datar (grouping property CSS), sehingga cluster "pipih" sesaat selama fade. Fade hanya di leaf (`.depth__word`, `img`), seperti struktur yang dipakai catatan R20.
- **`--z` diwarisi.** Custom property turun ke anak. Objek di dalam cluster yang tidak menulis `--z` sendiri mewarisi `--z` cluster, dan jaraknya jadi dobel. Tulis `--z` di setiap `.depth__obj`.
- **Keyframe menimpa translateZ.** R20 menulis ulang z di tiap keyframe. Taruh posisi + `--z` di wrapper dan animasi idle di `img` di dalamnya.
- **Animasi layout.** Intro koin R20 menganimasikan `left/top/width/height` selama 2 s. Pakai `transform` + `scale`.
- **Aset berat.** PNG cutout 2,5 MB, GIF maskot 2,05 MB, Lottie + lottie-web ±0,66 MB (total home ±6,5 MB). Pakai WebP alpha, WebM alpha, dan kata 3D dari CSS.
- **Dekorasi dibacakan.** R20 memberi `alt="coin"` / `"unit"` pada objek dekoratif. Pakai `alt=""`; kata chapter tetap teks HTML asli.
- **`scroll-behavior: smooth` di `html`.** Di uji headless R20, `window.scrollTo` per frame jadi tidak menggerakkan halaman. Jangan set smooth global di build; kalau perlu smooth scroll, pakai `setupSmoothScroll` (Lenis) dari starter.
- **Turunan warna.** `--ink-dim` dan `--line` di starter dihitung di `:root`, jadi tidak ikut band. Deklarasikan ulang di `.depth` (sudah ada di CSS di atas).
