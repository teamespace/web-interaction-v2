# `depth-fly-through` — kamera CSS 3D yang terbang menembus dunia brand

| | |
| --- | --- |
| **Referensi** | R20 — Superplay ([superplay.co](https://www.superplay.co/)) · homepage "It's only fun if you're winning": kamera maju di sumbu Z saat scroll, objek melayang, warna berganti per chapter |
| **Menjelaskan** | ekosistem / dunia brand / beberapa "zona" yang dilewati berurutan ("di dunia ini ada A, B, C") |
| **Cocok untuk** | studio game, festival musik (panggung, kuliner, camping), taman bermain/edukasi anak, aplikasi dengan 3 fitur utama, brand mainan atau permen |
| **Template layout** | `chapters` (pinned, stage 3D di belakang, caption + HUD di slot tetap) |
| **Trigger** | scroll (native, tanpa scroll-jacking) · ←/→ / PageUp/PageDown dan tombol zona di HUD yang menggeser posisi scroll |
| **Teknik default** | Standard — CSS 3D (`perspective`) + satu transform kamera per frame yang di-`damp`, tanpa library |

## Story contract

- Festival musik: "Interaksi ini menunjukkan **tiga zona festival (panggung, kuliner, camping)** dengan cara **scroll menerbangkan kamera melewati kata dan objek yang melayang, warna berganti per zona**; penonton belajar **apa saja yang ada di festival dan urutannya**."
- Studio game: "Interaksi ini menunjukkan **dunia game: karakter, koleksi, hadiah** dengan cara **scroll maju menembus tiap 'pulau' dunia itu**; penonton belajar **tiga hal yang bisa dilakukan pemain**."

```
eyebrow:   Fig. 04 — The grounds
headline:  Three stages, one weekend
explainer: Scroll to fly through the festival. Each stop is one zone; the colour tells you where you are.
hint:      Scroll
hud:       The grounds · Main stage · Zone 01 / 03    steps: 01 Listen · 02 Taste · 03 Stay (tombol)
caption:   Main stage: forty acts over three nights.    (berganti per chapter)
```

## Anatomi

1. Section pinned (`.section--pinned`, `--scroll-length` = 100vh + 100vh per chapter, aturan layout-system §7; jarak tempuh kamera diatur terpisah). Frame sticky berisi stage 3D di belakang, copy di atas, caption + HUD di bawah, scrim gradient atas-bawah dari `--bg`.
2. Stage = ruang dengan `perspective: 500px`. Di dalamnya **satu** scene `preserve-3d` yang digeser kamera; semua layer diletakkan di kedalaman `--z` masing-masing.
3. Chapter = kata besar di bidang z 0 / −1000 / −3650, makin tinggi di Y (0 / −30vh / −140vh), jadi lintasan kamera diagonal: maju sambil naik.
4. Di antara chapter: cluster objek cutout tersebar +700…−1150 px di sekitar bidang cluster. Yang depan lewat di samping kamera, yang belakang memberi kedalaman.
5. Progress scroll → kamera lewat `path(p)`: di tiap chapter kamera **menahan** (`hold` 12% scroll, masih maju `creep` 160 px), di antaranya terbang ke chapter berikutnya. R20 memakai 1 px scroll = 1 px z (4250 px + 100svh untuk 3 chapter); itu melanggar batas ≤ 100vh per langkah, jadi di sini mapping tidak 1:1. Objek dekat otomatis bergerak lebih cepat (proyeksi perspektif browser, tanpa angka "speed"). Skala sebuah layer = `P / (P − d)`, dengan `d` = jarak kamera melewati bidangnya (d = −500 → 0,5×, 250 → 2×, 400 → 5×).
6. Tiap layer punya jendela tampil (px z kamera, dibaca dari z target). Sebelum layer menembus kamera, opacity-nya turun dalam 0,35 s.
7. Warna latar berganti per zona (band = chapter terdekat; pink → ungu → kuning di R20), objek punya loop idle lambat (drift + spin, bob, wobble).
8. HUD `hud--steps`: judul "The grounds" (apa yang diukur) · nama zona terdekat (`data-label`, mis. Main stage) · `Zone 01 / 03` · tiga chapter bernama (`Listen · Taste · Stay`) yang sekaligus tombol. Caption menjelaskan chapter itu dalam satu kalimat.
9. Progress dari `scrollDriver(ctx.el, { steps: 3 })`. Tombol zona dan ←/→ / PageUp/PageDown (saat section ter-pin) memanggil `drive.seek(holdEnd(i))`: halaman ter-scroll ke akhir hold chapter itu dan kamera terbang ke sana lewat jalur yang sama dengan scroll biasa.

## Angka dari referensi → CONFIG

| Parameter | Default (R20) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `perspective` | 500 px (halaman careers: 100vh) | 400–800 px | makin kecil, makin dramatis kedalamannya |
| Rasio scroll : z | 1 px scroll = 1 px z | dipetakan | R20 1:1 butuh 4250 px + 100svh untuk 3 chapter (> 100vh per langkah, bentrok dengan layout-system §7). Default: `--scroll-length: calc(100vh + N * 100vh)` dan `path(p)` memetakan progress ke z |
| `hold` / `creep` | — (R20 tidak berhenti) | 0,10–0,16 / 120–220 px | porsi scroll per chapter yang menahan kamera / jarak yang masih ditempuh selama hold. Lowtide: 0,12 / 160 (nama lineup tiba tiap 40 px creep) |
| Chapter z / y | 0 / −1000 (−30vh) / −3650 (−140vh) / −6350 (−350vh) | jarak 1000–2700 px | y ch1 = −25vh − 5vh teks. Mode satu section: 3 chapter (R20 menyarankan potong jadi 2–3) |
| Kamera y | 0 → 50vh (1600) → 150vh (3900) → 315vh (5750) → 350vh (6350) | | di sini dihitung linear antar chapter: kamera tiba di chapter saat y-nya = −y chapter (runtime R20: 31,19vh di scroll 1000) |
| Cluster | foto ±−2200 (y −80vh), domino ±−4300, objek +700…−1150 di sekitar bidang | | |
| Jendela tampil (px) | hero 0–400 · ch1 375–1700 · foto 1150–3500 · ch2 1900–4250 · domino 4000–6500 | akhir jendela teks ≤ bidang + 400 | 400 = 0,8·P (hero R20: 5× lalu hilang). Kode memakai ch1 375–1400 dengan aturan ini |
| Fade jendela | 0,35 s ease-out | 0,25–0,5 s | CSS transition di leaf |
| band | pink 0–1600 · ungu 1600–3900 · kuning 3900–5750 · pink 5750– | satu per zona | warna `#E61A66 / #AA33FF / #FFD400`; di sini band = chapter terdekat. Token `--band-1..3`: dari palet multi-field, atau dari palet satu field dengan campuran hitam/putih (lihat Markup) |
| Transisi warna | 0,4 s ease-out | 0,3–0,6 s | `@property --bg` + `transition` |
| `tau` (smoothing) | CSS transition 0,5 s ease-out, retarget ±80 ms via FastDOM + `setTimeout 30` | 0,15–0,2 s | τ adalah usulan catatan riset, bukan angka R20 |
| `maxSpeed` | limiter: Δ > 200 px → `scrollTo(last + 0,555·Δ)` | 4000–8000 px/s | **jangan** tiru limiter-nya; cap di kamera saja (6000 rekomendasi kita) |
| Dwell akhir | z beku di 6350, lalu hanya Y (CTA + footer) | = hold terakhir | Mode satu section: hold chapter terakhir berlangsung sampai p = 1, lalu pin lepas |
| Drift + spin | 10–24 s per arah, `alternate`, geser −25% / +25%, rotate 0 → 420°, maju 25 / 150 px di Z | | `--dur`, `--dz` per objek |
| Bob | 2–5 s, 0,75–5vh, `ease` alternate | | |
| Wobble | 0 → 6° → 0, 6 s ease-in-out, delay 0,5–1,6 s | | |
| Levitation (subhalaman) | 4–6 s ease-in-out, 4–26 px, rotasi dasar tetap | | variasi `float-bob` |
| Partikel (Rich) | 64 / 42 (phone), tampil 16 / 10, z0 −250, step 20, gap 350, 5 / 3 per grup, fade 0,65 s linear, aktif sampai scroll 5100 | | |
| Intro judul (opsional) | `translateY(-100px) rotateX(90deg)` → 0, 0,5 s linear | | |
| Burst koin (Rich) | dari tengah 80 px → posisi 125 px, 180° di 25%, 2 s ease-out, delay 0,75 s | | pakai transform, bukan left/top/width |

## Tangga teknik

- **Lite** — tanpa `preserve-3d`: tiap layer 2D diberi `scale = P / (P − d)` dan opacity dari `scrollDriver(...).p`, dengan rumus R20 di atas. Untuk perangkat lemah atau kalau objek sangat banyak. Opsi nol-JS: `animation-timeline: scroll()` pada scene, cek dukungan browser target dulu dan siapkan fallback.
- **Standard (default)** — CSS 3D: `perspective` 500 px, satu `translate3d` kamera per frame dengan `damp`, layer `translateZ`, loop idle CSS di cutout WebP. Tanpa library, ±50 baris JS.
- **Rich** — + partikel kedalaman (64/42, 16/10 tampil), burst intro koin, kata 3D dari CSS (`text-shadow` bertumpuk sebagai extrude + sapuan cahaya) pengganti Lottie R20. Untuk L5: data scene yang sama dipindah ke Three.js 0.160.0 dengan kabut dan partikel instanced.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Perspective 500 px, 1 px scroll = 1 px z (`hold: 0, creep: 0`, `--scroll-length: calc(4250px + 100svh)`: melebihi batas §7, hanya kalau brief minta persis R20), chapter 0 / −1000 / −3650, cluster di −2200, band pink → ungu → kuning di 1600 / 3900, fade 0,35 s, loop drift/bob/wobble dengan durasi R20, cutout mainan glossy. |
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
<!-- --scroll-length = 100vh + chapters × 100vh (layout-system §7); camera travel lives in the --z values, not in the scroll length -->
<section class="section section--pinned depth" id="depth" data-section="depth" data-band="1"
  aria-labelledby="depth-title" style="--scroll-length: calc(100vh + 3 * 100vh)">
  <div class="sticky"><div class="grid" data-layout="chapters">
    <div class="copy">
      <p class="eyebrow">Fig. 04 — The grounds</p>
      <h2 id="depth-title" class="headline">Three stages, one weekend</h2>
      <p class="explainer">Scroll to fly through the festival. Each stop is one zone; the colour tells you where you are.</p>
      <span class="hint" data-hint>Scroll</span>
    </div>
    <p class="caption" aria-live="polite">Main stage: forty acts over three nights.</p>
    <div class="hud hud--steps"><span class="hud__title">The grounds</span><span class="hud__label" data-hud-label aria-live="polite">Main stage</span>
      <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>Zone 01 / 03</span>
      <ol class="hud__steps" aria-label="Zones"><li><button type="button" data-go="0">Listen</button></li>
        <li><button type="button" data-go="1">Taste</button></li><li><button type="button" data-go="2">Stay</button></li></ol></div>
    <div class="stage depth__space"><div class="depth__scene" data-scene>
      <!-- data-show = camera z range (px). The first hold creeps in from -creep, so the first window starts below 0 -->
      <div class="depth__layer" data-chapter data-label="Main stage" data-note="Main stage: forty acts over three nights."
        data-show="-400,400" style="--z:0px"><p class="depth__word">Listen</p></div>
      <div class="depth__obj" data-show="-400,400" style="--z:120px; --zm:-150px; left:80%; top:70%">
        <img class="float-spin" src="assets/obj-guitar-30.webp" alt="" style="--dur:16s; --dz:150px"></div>
      <div class="depth__layer" data-chapter data-label="Food hall" data-note="Forty kitchens from six islands."
        data-show="375,1400" style="--z:-1000px; --y:-30vh"><p class="depth__word">Taste</p></div>
      <div class="depth__cluster" data-show="1150,3500" style="--z:-2200px; --y:-80vh">
        <div class="depth__obj" style="--z:550px; left:16%; top:38%"><img class="float-bob" src="assets/obj-lantern.webp" alt="" style="--dur:3s"></div>
        <!-- 6–10 objects between +700 and -1150 px around the cluster plane (R20) -->
      </div>
      <div class="depth__layer" data-chapter data-label="Campsite" data-note="Tents, showers and quiet hours after two."
        data-show="1900,4250" style="--z:-3650px; --y:-140vh"><p class="depth__word">Stay</p></div>
    </div></div>
  </div></div>
</section>
```

```css
/* Band tokens (one colour per zone) live with the palette in :root. Multi-field palette: one field each.
   Single-field palette (fields: []): derive by mixing the one field with black (dark field) or white (light field). */
:root { --band-1: var(--bg);   /* resolved at :root from the palette's --bg */
   --band-2: color-mix(in oklab, var(--bg), black 28%); --band-3: color-mix(in oklab, var(--bg), black 58%); }
/* @property needs a literal initial-value (var() is not allowed): copy band 1's hex from palette.mjs, never a stock beige */
@property --bg { syntax: '<color>'; inherits: true; initial-value: #0034eb; }
.depth[data-band="1"] { --bg: var(--band-1); }
.depth[data-band="2"] { --bg: var(--band-2); }
.depth[data-band="3"] { --bg: var(--band-3); }   /* set --ink per band too if a band crosses the light/dark line */
/* Component */
.depth { background: var(--bg); color: var(--ink); transition: --bg .4s var(--ease-out);
  --ink-dim: color-mix(in oklab, var(--ink) 64%, transparent); --line: color-mix(in oklab, var(--ink) 16%, transparent); }
.depth__space { perspective: 500px; overflow: hidden; }
.depth__space::after { content: ""; position: absolute; inset: 0; pointer-events: none;   /* scrim for copy (top), caption + HUD (bottom) */
  background: linear-gradient(var(--bg), color-mix(in oklab, var(--bg) 60%, transparent) 12%, transparent 22%,
    transparent 70%, color-mix(in oklab, var(--bg) 80%, transparent) 82%, var(--bg)); }
@media (max-width: 767px) {   /* phones: the copy fills the top third, so the scrim holds the ground longer */
  .depth__space::after { background: linear-gradient(var(--bg), color-mix(in oklab, var(--bg) 88%, transparent) 30%, transparent 42%,
    transparent 62%, color-mix(in oklab, var(--bg) 85%, transparent) 74%, var(--bg)); } }
.depth__scene, .depth__layer, .depth__cluster { position: absolute; inset: 0; transform-style: preserve-3d; }
.depth__layer, .depth__cluster { transform: translate3d(var(--x, 0px), var(--y, 0px), var(--z, 0px)); }   /* --x: the path may bend */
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
/* Zone names in the HUD are buttons: the whole step (number + name) is the hit area */
.hud__steps > li:has(button) { position: relative; padding-bottom: var(--s-2); }
.hud__steps button { all: unset; cursor: pointer; }
.hud__steps button::after { content: ""; position: absolute; inset: 0; }
.hud__steps > li:has(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; } /* li clips, so ring the li */
```

## Inti kode

```js
import { defineSection, damp, clamp } from './motion-core.js';
import { hud, armHint, scrollDriver, pad } from './kit.js';

const CONFIG = {
  hold: 0.12,       // share of the scroll each chapter holds (creep), so its text can be read; 3 holds + 2 flights = 1
  creep: 160,       // px the camera still moves during a hold (it never stops dead)
  tau: 0.18,        // s camera smoothing (research proposal 0.15–0.2; R20 used a .5 s CSS transition retargeted every ~80 ms)
  maxSpeed: 6000,   // px/s camera cap (ours). Replaces R20's limiter that scrolled the page back: never fight the user's scroll
};

defineSection(document.querySelector('[data-section="depth"]'), (ctx) => {
  const scene = ctx.el.querySelector('[data-scene]'), caption = ctx.el.querySelector('.caption');
  const num = (el, k) => parseFloat(el.style.getPropertyValue(k)) || 0;
  // Camera stops = chapter planes: arriving at a chapter means camera z = -(its --z), y = -(its --y), x = -(its --x).
  const stops = [...ctx.el.querySelectorAll('[data-chapter]')]
    .map((el) => ({ el, z: -num(el, '--z'), x: -num(el, '--x'), y: -num(el, '--y') })).sort((a, b) => a.z - b.z);
  const shows = [...ctx.el.querySelectorAll('[data-show]')].map((el) => [el, ...el.dataset.show.split(',').map(Number)]);
  const N = stops.length, H = CONFIG.hold, F = (1 - N * H) / (N - 1);  // flight share between two chapters
  const setHud = hud(ctx.el), used = armHint(ctx.el, []);   // scroll-driven: we mark the hint used ourselves
  const drive = scrollDriver(ctx.el, { steps: N });
  let z = 0, x = 0, y = 0, band = 1, chapter = -1, snap = true;

  // progress → camera [z, x, y]. Hold i: creep from (plane − creep) to the plane. Flight: plane i → (plane i+1 − creep).
  // The mapping is NOT 1:1 any more: travel (z px) and scroll length (layout-system §7) are set independently.
  const path = (p) => {
    for (let i = 0; i < N; i++) {
      const a = i * (H + F), s = stops[i];
      if (p <= a + H || i === N - 1) return [s.z - CONFIG.creep * (1 - (H ? clamp((p - a) / H) : 1)), s.x, s.y];
      if (p <= a + H + F) {
        const t = clamp((p - a - H) / F), b = stops[i + 1], e = t * t * (3 - 2 * t);   // eased bend of the path
        return [s.z + (b.z - CONFIG.creep - s.z) * t, s.x + (b.x - s.x) * e, s.y + (b.y - s.y) * e];
      }
    }
  };
  const holdEnd = (i) => (i === N - 1 ? 1 : i * (H + F) + H);    // a button lands where the chapter is fully in
  const nearest = (cz) => stops.reduce((m, st, i) => (Math.abs(cz - st.z) < Math.abs(cz - stops[m].z) ? i : m), 0);
  // Buttons and keys only move the scroll: the page lands on the chapter's hold and the camera flies there as usual.
  const go = (i) => ctx.reduced ? stops[i].el.scrollIntoView({ block: 'center' }) : drive.seek(holdEnd(i));
  const onClick = (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); };
  const onKey = (e) => {             // ←/→ and PageUp/PageDown step through zones while the section is pinned
    const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key], r = ctx.el.getBoundingClientRect();
    const to = nearest(path(drive.p)[0]) + (d || 0);
    if (!d || r.top > 1 || r.bottom < innerHeight - 1 || to < 0 || to >= N || e.target.closest('input, textarea, select')) return;
    e.preventDefault(); go(to);      // first/last zone: the key falls through and the page scrolls on
  };
  ctx.el.addEventListener('click', onClick); addEventListener('keydown', onKey);

  const sync = (tz, p) => { // windows, colour band, readout: keyed on the TARGET z, which leads the damped camera
    for (const [el, a, b] of shows) el.classList.toggle('is-on', tz >= a && tz <= b);   // data-show = camera z range (px)
    const c = nearest(tz);
    if (c + 1 !== band) ctx.el.dataset.band = band = c + 1;  // one colour band per zone (R20 switched at its own px marks)
    if (c !== chapter) { chapter = c; caption.textContent = stops[c].el.dataset.note; }
    setHud(stops[c].el.dataset.label, p, `Zone ${pad(c + 1)} / ${pad(N)}`, c);
    if (p > 0.02) used();
  };
  if (!ctx.reduced) ctx.el.classList.add('is-live');        // windows hide layers only once JS runs

  return {
    update(dt) {
      const p = drive.p, [tz, tx, ty] = path(p), lim = CONFIG.maxSpeed * dt;
      if (snap) { z = tz; x = tx; y = ty; snap = false; }   // entering mid-way (reload, anchor, scrolling up): no fly-in
      z += clamp(damp(z, tz, 1 / CONFIG.tau, dt) - z, -lim, lim);
      x = damp(x, tx, 1 / CONFIG.tau, dt); y = damp(y, ty, 1 / CONFIG.tau, dt);
      scene.style.transform = `translate3d(${x.toFixed(2)}vw, ${y.toFixed(2)}vh, ${z.toFixed(1)}px)`;
      sync(tz, p);
    },
    onEnter() { snap = true; ctx.el.classList.remove('is-paused'); },
    onLeave() { ctx.el.classList.add('is-paused'); },       // CSS pauses every idle loop off screen
    renderStatic() {
      ctx.el.classList.add('is-flat'); shows.forEach(([el]) => el.classList.add('is-on'));
      setHud('All zones', 1, `${pad(N)} zones`, N - 1);    // every zone is on screen, stacked
    },
    destroy() { ctx.el.removeEventListener('click', onClick); removeEventListener('keydown', onKey); },
  };
});
```

Satu transform per frame menggerakkan semua layer; kedalaman, jendela, dan warna semuanya data di markup. Jendela, band, dan readout memakai **z target** (hasil `path(p)`, bukan kamera yang di-damp dan bukan px scroll), jadi tetap benar walau scroll ke z tidak 1:1 dan layer selalu memudar **sebelum** kamera menembusnya.

**Hold-and-creep.** Tanpa hold, kata chapter hanya lewat sekejap dan caption/HUD berganti sebelum terbaca (round 2, Lowtide). Tiap chapter menahan `hold` (12%) dari scroll; selama itu kamera masih maju `creep` px (160), jadi gambar tidak pernah membeku. Konten chapter bisa tiba bertahap di dalam creep: tiap `<li data-in="k">` muncul saat `tz ≥ planeZ − creep + k × 40` (Lowtide: empat nama lineup naik satu per satu). Tombol zona dan panah mendarat di **akhir** hold (`holdEnd`), tempat semua isi chapter sudah tampil.

**Jendela otomatis (opsional).** Lowtide tidak menulis `data-show` per layer: layer terlihat selama `−far < tz − layerZ < near` (`far` 2300, `near` 380 = ≤ 0,8 × perspective, kata chapter `wordFar` 1100 supaya hanya satu kata chapter tampil sekaligus). Pakai ini kalau layer banyak; `--z` tiap objek harus ditulis di objek itu sendiri.

## Mobile, touch & reduced-motion

- Touch: scroll native, ditambah tombol zona di HUD yang bisa di-tap (hit area seluruh `li`; di HP hanya zona aktif yang bernama, yang lain tampil sebagai nomor). Tap = smooth scroll ke bidang chapter, jadi penerbangannya tetap terlihat.
- Keyboard: ←/→ dan PageUp/PageDown hanya diambil saat section ter-pin penuh dan masih ada zona tujuan; di zona pertama/terakhir tombol diteruskan ke browser. Tombol zona adalah `<button>` asli (Tab + Enter). Mapping yang sama di semua lebar (R20 baru mematikan limiter di ≤ 524 px; versi ini tidak punya limiter sama sekali).
- Phone: objek memakai `--zm` kalau ada (R20 memindahkan objek mobile lebih jauh ke belakang lewat media query, mis. koin sampai −1650). Kata chapter tetap `--t-display`, jangan ada teks kecil di bidang jauh.
- Budget layer: ≤ 40 objek `preserve-3d` dalam satu section (rekomendasi kita). R20 memakai ±110 layer dan rasanya di Safari iOS belum diverifikasi.
- Reduced-motion: R20 tidak menanganinya sama sekali. Di sini `renderStatic` menambah `.is-flat`: section tidak lagi pinned (starter), scene dipipihkan, chapter jadi blok bertumpuk biasa, objek disembunyikan, loop mati, semua teks terlihat. HUD "The grounds · All zones · 03 zones". Tombol zona men-scroll blok chapter-nya ke tengah (`scrollIntoView`), karena section tidak lagi pinned.
- Off-screen: `onLeave` mem-pause semua loop CSS, dan objek di luar jendela tampil juga di-pause (R20 menjalankan loop walau opacity 0, dan Lottie-nya tidak pernah di-pause).
- Resize/rotasi: Y memakai `vh`, panjang section diukur ulang di `onResize` (R20 menghitung `isMobile` dan tinggi sekali saat load).

## Jebakan

- **Tombol yang menggerakkan kamera sendiri.** Kalau tombol zona menulis `z` kamera langsung, scroll dan kamera jadi dua state dan kamera meloncat balik di scroll berikutnya. Tombol dan panah hanya `drive.seek(holdEnd(i))`; `maxSpeed` membatasi kamera selama smooth scroll itu, persis seperti flick.
- **`seekStep` membagi rata.** Hold chapter ada di p 0–0,12 / 0,44–0,56 / 0,88–1, bukan 0 / ½ / 1, dan tombol harus mendarat di akhir hold. Pakai `seek(holdEnd(i))` dan `nearest(path(p)[0])`, bukan `seekStep` / `drive.step`.
- **Jendela di px scroll.** Begitu scroll tidak 1:1 ke z (hold, panjang section dari §7), jendela `data-show` dalam px scroll meleset. Semua jendela, band, dan readout dibaca dari z target `path(p)`.
- **Tanpa hold, teks tidak terbaca.** Kamera yang terus maju melewati kata chapter dan caption dalam ±0,3 s per chapter. `hold` + `creep` memberi tiap chapter ±12% scroll.
- **Scrim terlalu kuat di sepertiga atas.** Gradient `--bg → transparent 28%` menutupi objek yang lewat di atas; scrim di sini hanya pekat di 12% teratas, lalu memanjang di HP (copy mengisi sepertiga atas).
- **HUD tanpa arti.** `01 / 03` saja tidak menjelaskan apa-apa: selalu `hud__title` ("The grounds"), nama zona (`data-label`), dan nama chapter di `hud__steps`.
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
