# `film-scroll-opening` — film yang di-scrub scroll, lalu portal membuka ke dunia berikutnya

| | |
| --- | --- |
| **Referensi** | R03 — The Varnish ([dribbble-shot.elx.onl/the-varnish](https://dribbble-shot.elx.onl/the-varnish/)) · Interaksi 1 saja: hero video di-scrub scroll, judul 3 lapis parallax keluar, portal mask membuka ke Room I, statement menyala kata per kata |
| **Menjelaskan** | membuka dunia / membangun suasana sebelum produk: asal, tempat, atau semangat brand |
| **Cocok untuk** | roaster kopi (kebun saat fajar), hotel / resort (jalan masuk), museum / galeri (lorong ke ruang pertama), parfum (lanskap asal bahan), peluncuran film / game |
| **Template layout** | `chapters` (pinned; film full-bleed sebagai stage, judul kiri atas, hint bawah, HUD baris bawah, ruang berikutnya di belakang mask) |
| **Trigger** | scroll (scrub murni) · ←/→ / PageUp/PageDown dan tombol chapter di HUD yang menggeser posisi scroll |
| **Teknik default** | Standard — `scrub-clip` all-intra yang di-scrub + portal CSS mask (`radial-gradient` dari CSS var `--hole`) |

## Story contract

- Roaster kopi: "Interaksi ini menunjukkan **dunia asal kopi sebelum produknya muncul** dengan cara **scroll menjalankan film kebun saat fajar, lalu bingkai berlubang dan membuka ke ruang berikutnya**; penonton belajar **brand ini dimulai di lereng kebun, bukan di rak toko**."
- Museum (seperti R03): "Interaksi ini menunjukkan **pameran yang dijelajahi berurutan** dengan cara **scroll membawa masuk lorong, lalu portal terbuka ke ruang pertama**; penonton belajar **setiap ruang adalah babak baru**."

```
eyebrow:   Fig. 00 — Before the first cup
headline:  Morning starts on the slope
explainer: Scroll to walk in. The film moves with you, then the frame opens.
hint:      Scroll to enter
hud:       Walk-in · Rolling · 2.0 s   →  Walk-in · Inside · 07/16 words    steps: 01 Slope · 02 Portal · 03 Room I (tombol)
```

## Anatomi

1. Layer belakang (`.stage`): `<video>` full-bleed, poster di frame pertama, scrim atas-bawah warna `--bg`.
2. `.copy` kiri atas, tiga lapis (eyebrow, headline display, explainer). `.caption` bawah: hint "Scroll to enter" (padanan meta "Scroll to enter ↓" R03, hilang paling awal).
3. Scroll 0–20% hero: tiga lapis judul naik dengan kecepatan berbeda (.95 / .7 / .5 × tinggi viewport) dan memudar di 6–19%.
4. Scroll 0–80% hero: film maju/mundur mengikuti scroll (target waktu di-damp, satu seek dalam satu waktu).
5. Scroll 80–99% hero: lubang lingkaran tumbuh dari tengah. Di dalamnya sudah ada `.room` (ground `--ink`) yang di-mask `radial-gradient` dengan radius `--hole`. Saat penuh, mask dilepas (`is-arrived`).
6. Statement di `.room` naik masuk bersamaan portal, lalu menyala kata per kata (28% → 100%), lalu keluar ke atas.
7. HUD `hud--steps` di atas semuanya: judul "Walk-in" (apa yang diukur), label Rolling → Opening → Inside, nilai dengan satuan (`2.0 s` waktu film, lalu `07/16 words` kata menyala), dan tiga chapter bernama (Slope · Portal · Room I) yang sekaligus tombol. Warna HUD, termasuk daftar chapter, dibalik saat di dalam ruang gelap.
8. Progress dari `scrollDriver(ctx.el, { steps: 3 })`. Tombol chapter dan ←/→ / PageUp/PageDown (saat section ter-pin) memanggil `drive.seek(land)`; smooth scroll memutar film dan portal di antaranya, jadi tidak ada state kedua.

Beda dengan R03: di sini semuanya satu section. R03 memakai dua section (hero + Room I dengan `margin-top: −100vh` dan counter-translate "pre-pin"); satu sticky lebih sederhana dan tidak bisa meleset.

## Angka dari referensi → CONFIG

| Parameter | Default (R03) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `--scroll-length` | hero 620vh (520vh scroll) | 500–820vh | 820vh = 620 + 200vh untuk statement (panjang Room I tidak tercatat di riset; 200vh = rekomendasi) |
| `heroEnd` | .72 = 520 / (520 + 200) | .6–.8 | turunan, bagian section untuk film + judul + portal |
| `filmEnd` | film selesai di 80% hero: `range(p, 0, .8) · .999 + .0005` × (durasi − .05 s) | .7–.85 | sisa 20% untuk portal |
| `follow` | lerp .25/frame → `followToLambda(.25)` ≈ 17 | 10–20 | mengejar target waktu film |
| `minSeek` | seek hanya kalau Δ > 1/60 s dan `!video.seeking` | | |
| `titleSpan`, `speeds` | `k = clamp(p / .2)`, y = −k · speed · vh, speed `[.95, .7, .5]` | speed menurun dari atas ke bawah | |
| `titleFade` | opacity `1 − range(p, .06, .19)` | | |
| Meta / hint | fade `1 − range(p, 0, .08)` | | di sini `armHint` di p > .04 + transisi CSS hint |
| `portal` | `m = range(p, .8, .99)`, `hole = m · (.5 · hypot(w, h) + .35 · h)` px | | rumus sama dipakai shader (Rich) |
| Feather mask (CSS) | hitam sampai `hole − 30vh`, transparan di `hole − 15vh` | band 10–20vh | |
| Arrived | R03: `is-arrived` saat masuk > 96% → `mask-image: none` | | di sini `m ≥ .999` |
| `enter` | `a = 1 − smoothstep(clamp((r + .42) / .5))`; y + a · .45vh; opacity `1 − a · .85` | | `r` negatif selama portal membuka |
| `lit` | `floor(range(r, .08, .66) · jumlahKata)`; warna `.5s cubic-bezier(.22,1,.36,1)`; mati = putih 28% | | easing R03 = token `--ease-out` |
| `exit` | y − `range(r, .82, 1)` · .7vh, drift − r · .05vh | | |
| Semua window | `range` R03 = `smoothstep(clamp(…))` | | di kode: helper `ss()` |
| `land` (p section) | .30 / .648 / .92 | di dalam chapter | tujuan tombol/panah: film di tengah (judul sudah keluar) · portal setengah terbuka (h .9) · semua kata menyala sebelum exit (r .71). Rekomendasi kami |
| Clip | `hero` / `hero-sm` di < 760px, webm vp9 + mp4, poster WebP `fetchpriority="high"` | ≤ 6 MB, 1920 / 960 all-intra | encoding R03 tidak diperiksa |
| Lenis | lerp .075, wheel .95, touch 1.4 | | opsional, mati di reduced-motion |
| Shader rim (Rich) | `e = dist + (fbm(uv·3.2 + t·drift) − .5) · .32 − radius`; band `1 − smoothstep(0, .16, e)`; bintang grid 70×, `uv / (.25 + p · 1.1)`, twinkle `.55 + .45 · sin(t·3 + h·50)`; DPR 1.5, `antialias: false` | | render hanya saat .001 < m < .999 |

Kolom *Rentang aman* adalah rekomendasi kami, bukan angka dari referensi.

## Tangga teknik

- **Lite** — tanpa video: `plate` / `still` hero yang di-scale pelan oleh scroll (1 → 1.08, rekomendasi), judul parallax, portal CSS mask, kata menyala. Atau `sequence` di canvas kalau seek video di iOS patah-patah (`media_prep.sh frames`, paling stabil di iOS).
- **Standard (default)** — `scrub-clip` all-intra (dimuat sekali sebagai Blob) yang di-scrub dengan target waktu di-damp + guard `seeking`; judul tiga lapis; portal = `mask-image: radial-gradient(...)` di `.room` yang membaca `--hole`; statement kata per kata. Tanpa WebGL.
- **Rich** — tambah canvas WebGL di atas tepi lubang: fragment shader fullscreen-triangle (`premultipliedAlpha`, blend `ONE, ONE_MINUS_SRC_ALPHA`) dengan tepi sobek fbm, bintik hitam dithered per sel 2px di rim, dan bintang berkelip yang menyebar saat lubang membesar. Isi lubang di shader = warna ground ruang (`--ink`) supaya menyatu dengan mask CSS. Radius shader memakai rumus yang sama dengan `--hole`.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Hero 620vh, film 0–80%, speed `[.95, .7, .5]`, portal .8–.99 dengan feather 30/15vh, kata menyala .08–.66, mask dilepas saat tiba. |
| 2 Refined | Satu section (statement di sticky yang sama), versi mobile 960 all-intra, Blob load, `renderStatic` dua layar statis, Lenis mati di reduced-motion, damp berbasis dt, scroll dipendekkan ke 500–600vh (rekomendasi). |
| 3 Adapted | Film = dunia brand (kebun saat fajar, jalan masuk resort, lorong galeri) dengan end frame yang menaruh "lubang gelap" (pintu, terowongan, cangkir dilihat dari atas) tepat di tengah, jadi portal tumbuh dari sesuatu yang memang ada di film; statement = manifesto brand. |
| 4 Remix | Portal membuka langsung ke chapter 1 `process-chapters` atau ke kelapa utuh `transform-reveal-3d`; atau subjek film menoleh ke cursor sebelum scroll dimulai (`cursor-gaze-video`). |
| 5 Experimental | Shader rim (Rich); lubang terbuka di posisi cursor (`circle at var(--mx) var(--my)`); film berjalan mundur saat portal membuka; atau video kedua di dalam lubang yang di-scrub sinkron. |

## Aset

| File | ID | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `film-start.png` | `still` | 16:9, 2400w; subjek penting di tengah | `Cinematic film still like <concrete source, e.g. a 1970s Kodachrome travel documentary>: <wide establishing view of the brand's world>. The centre of the frame holds a <dark opening: doorway / tunnel / well / cup seen from above>. Calm empty band across the top third for the title. <light>. <palette>. Fine film grain. No text, no letters, no words, no watermark, no signature.` |
| `film-end.png` | `still` | image2image dari `film-start` | `Same scene, same light, same lens. The camera has moved forward: the dark opening now fills the centre third of the frame. Nothing else changes. No text, no letters, no words, no watermark, no signature.` |
| `film.mp4` + `film-m.mp4` | `scrub-clip` | 24 fps, 4–6 s, 1920 all-intra ≤ 6 MB; mobile 960 all-intra | `One slow, steady push-in toward the dark opening in the centre. No cuts, no camera shake. No people walking, no water, smoke or leaves moving. The motion is continuous from the first frame to the last.` start=`film-start`, end=`film-end` |
| `film-poster.webp` | `still` | frame pertama | `media_prep.sh poster film.mp4 film-poster.jpg 0` lalu `media_prep.sh webp` |
| `film-seq/` (opsional) | `sequence` | 24 fps, ≤ 8 MB | `media_prep.sh frames film.mp4 assets/film-seq 24 1600 78`, kalau seek iOS patah |
| grain | `texture` | CSS/SVG `feTurbulence` | code-only (R03: lapisan grain global, opacity .18) |

Catatan rute: clip **butuh start + end frame** (OpenArt image2video dengan `endFrame`, Flow "Frames to Video", Gemini `image` + `lastFrame`); satu gerakan kamera, satu arah. Encode: `media_prep.sh scrub raw/film.mp4 assets/film.mp4 1920 24 22`. Perintah itu juga membuat `film-m.mp4` (960 lebar, all-intra) untuk scrub di HP. Kalau HP portrait jadi target utama, generate start/end 9:16 sendiri untuk versi mobile.

## Markup

```html
<section class="section section--pinned" id="opening" data-section="opening" style="--scroll-length: 820vh" aria-labelledby="opening-title">
  <div class="sticky">
    <div class="grid" data-layout="chapters">
      <div class="stage" aria-hidden="true">
        <video data-film muted playsinline preload="none" poster="assets/film-poster.webp"
          src="assets/film.mp4" data-src-mobile="assets/film-m.mp4"></video>
      </div>
      <div class="copy" data-title>
        <p class="eyebrow" data-layer>Fig. 00 — Before the first cup</p>
        <h1 id="opening-title" class="headline headline--display" data-layer>Morning starts on the slope</h1>
        <p class="explainer" data-layer>Scroll to walk in. The film moves with you, then the frame opens.</p>
      </div>
      <div class="caption"><span class="hint" data-hint>Scroll to enter</span></div>
      <div class="hud hud--steps"><span class="hud__title">Walk-in</span>
        <span class="hud__label" data-hud-label aria-live="polite">Rolling</span>
        <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>0.0 s</span>
        <ol class="hud__steps" aria-label="Chapters"><li><button type="button" data-go="0">Slope</button></li>
          <li><button type="button" data-go="1">Portal</button></li><li><button type="button" data-go="2">Room I</button></li></ol></div>
    </div>
    <div class="room" data-room>
      <div class="grid"><p class="headline full" data-statement>Every bag we roast begins on a slope at dawn, picked by hand and dried in the sun.</p></div>
    </div>
  </div>
</section>
```

```css
/* film-scroll-opening: scrim, the room behind the portal, lit words, HUD above the room */
[data-section="opening"] .stage::after { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to bottom, color-mix(in oklab, var(--bg) 72%, transparent), transparent 38% 62%, color-mix(in oklab, var(--bg) 72%, transparent)); }
.room { position: absolute; inset: 0; z-index: 1; display: grid; align-content: center; visibility: hidden;
  background: var(--ink); color: var(--bg);
  -webkit-mask-image: radial-gradient(circle at 50% 50%, black calc(var(--hole, 0px) - 30vh), transparent calc(var(--hole, 0px) - 15vh));
  mask-image: radial-gradient(circle at 50% 50%, black calc(var(--hole, 0px) - 30vh), transparent calc(var(--hole, 0px) - 15vh)); }
.room.is-arrived, .is-static .room { -webkit-mask-image: none; mask-image: none; }
.room [data-statement] { max-width: 22ch; }
[data-statement] .sw { color: color-mix(in oklab, var(--bg) 28%, transparent); transition: color .5s var(--ease-out); }
[data-statement] .sw.is-lit { color: var(--bg); }
[data-section="opening"] [data-layout] > .hud { z-index: 2; }
.is-inside .hud { --ink-dim: color-mix(in oklab, var(--bg) 64%, transparent); --line: color-mix(in oklab, var(--bg) 22%, transparent); color: var(--ink-dim); }
.is-inside :is(.hud__label, .hud__steps > li.is-on) { color: var(--bg); }
/* chapter names in the HUD are buttons: the whole step (number + name) is the hit area */
.hud__steps > li:has(button) { position: relative; padding-bottom: var(--s-2); }
.hud__steps button { all: unset; cursor: pointer; }
.hud__steps button::after { content: ""; position: absolute; inset: 0; }
.hud__steps > li:has(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; } /* li clips, so ring the li */
.is-static [data-layout] { position: relative; min-height: 100svh; } /* the poster stays on the first screen */
.is-static .room { position: relative; visibility: visible; min-height: 100svh; }
```

Jangan pasang `data-reveal` di `[data-layer]`: transform-nya bentrok dengan parallax judul.

## Inti kode

```js
import { defineSection, range, clamp, damp, smoothstep } from './motion-core.js';
import { hud, armHint, scrollDriver, pad } from './kit.js';
import { splitText } from './split.js';

const ss = (p, a, b) => smoothstep(range(p, a, b)); // R03 eases every window with smoothstep
const CONFIG = {
  heroEnd: 0.72,            // share of the section for film + title + portal (R03 520vh hero; 200vh statement = recommendation)
  filmEnd: 0.8,             // R03: the film finishes at 80% of the hero, the portal takes the rest
  follow: 17,               // damp lambda chasing the film time (= followToLambda(.25), R03 lerp)
  minSeek: 1 / 60,          // R03: skip seeks smaller than one 60 Hz frame
  titleSpan: 0.2, speeds: [0.95, 0.7, 0.5], titleFade: [0.06, 0.19], // R03 layered title exit
  portal: [0.8, 0.99],      // R03 portal window in hero progress
  enter: [0.42, 0.5, 0.45, 0.85], // R03 statement rise: offset, length, ×vh drop, opacity drop
  lit: [0.08, 0.66],        // R03 words light across this window of statement progress
  exit: [0.82, 1, 0.7, 0.05], // R03 statement leaves: window, ×vh lift, ×vh drift
  land: [0.3, 0.648, 0.92], // section p a chapter button / arrow key scrolls to: mid-film · portal half open · all words lit (ours)
};

defineSection(document.querySelector('[data-section="opening"]'), (ctx) => {
  const $ = (s) => ctx.el.querySelector(s);
  const video = $('[data-film]'), room = $('[data-room]'), title = $('[data-title]'), statement = $('[data-statement]');
  const layers = [...ctx.el.querySelectorAll('[data-layer]')], { words } = splitText(statement);
  const setHud = hud(ctx.el), used = armHint(ctx.el), drive = scrollDriver(ctx.el, { steps: CONFIG.land.length });
  const chapterAt = (p) => { // Slope (film) · Portal (opening) · Room I (statement lighting up)
    const r = (p - CONFIG.heroEnd) / (1 - CONFIG.heroEnd);
    return r >= CONFIG.lit[0] ? 2 : range(p, 0, CONFIG.heroEnd) >= CONFIG.portal[0] ? 1 : 0;
  };
  const go = (i) => ctx.reduced ? (i === 2 ? room : ctx.el).scrollIntoView() // not pinned: room is a plain second screen
    : drive.seek(CONFIG.land[i]);    // other inputs only move the scroll; film, portal and words follow it
  const onClick = (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); };
  const onKey = (e) => {             // ←/→ and PageUp/PageDown step through chapters while the section is pinned
    const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key], r = ctx.el.getBoundingClientRect();
    const to = chapterAt(drive.p) + (d || 0);
    if (!d || r.top > 1 || r.bottom < innerHeight - 1 || to < 0 || to > 2 || e.target.closest('input, textarea, select')) return;
    e.preventDefault(); go(to);      // first/last chapter: the key falls through and the page scrolls on
  };
  ctx.el.addEventListener('click', onClick); addEventListener('keydown', onKey);
  if (ctx.small && video.dataset.srcMobile) video.src = video.dataset.srcMobile;
  let film = 0, lit = -1, ready = false;

  if (!ctx.reduced) (async () => { // one Blob = no range request per seek; play+pause unlocks decoding on iOS
    try { video.src = URL.createObjectURL(await (await fetch(video.src)).blob()); } catch { /* keep streaming */ }
    await video.play().then(() => video.pause()).catch(() => {});
    ready = true;
  })();

  return {
    update(dt) {
      const p = drive.p, h = range(p, 0, CONFIG.heroEnd), H = innerHeight;
      const r = (p - CONFIG.heroEnd) / (1 - CONFIG.heroEnd); // statement progress, negative while the portal opens
      if (p > 0.04) used();
      // 1. film: scroll sets the target time, damp chases it, one seek in flight
      const d = video.duration;
      if (ready && d > 0) {
        film = damp(film, (ss(h, 0, CONFIG.filmEnd) * 0.999 + 0.0005) * (d - 0.05), CONFIG.follow, dt);
        if (!video.seeking && Math.abs(video.currentTime - film) > CONFIG.minSeek) video.currentTime = film;
      }
      // 2. title layers peel away at three speeds, then fade
      const k = clamp(h / CONFIG.titleSpan);
      layers.forEach((el, i) => { el.style.transform = `translate3d(0, ${(-k * CONFIG.speeds[i] * H).toFixed(1)}px, 0)`; });
      title.style.opacity = 1 - ss(h, ...CONFIG.titleFade);
      // 3. portal: the room shows through a growing circle (the CSS mask reads --hole)
      const m = ss(h, ...CONFIG.portal);
      room.style.setProperty('--hole', `${(m * (0.5 * Math.hypot(innerWidth, H) + 0.35 * H)).toFixed(1)}px`);
      room.style.visibility = m > 0 ? 'visible' : 'hidden';
      room.classList.toggle('is-arrived', m >= 0.999);
      ctx.el.classList.toggle('is-inside', m > 0.5);
      // 4. statement rises in with the portal, lights word by word, then leaves upward
      const [o, len, drop, fade] = CONFIG.enter, [xa, xb, lift, drift] = CONFIG.exit;
      const a = 1 - smoothstep(clamp((r + o) / len));
      const y = a * drop * H - ss(r, xa, xb) * lift * H - r * drift * H;
      statement.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      statement.style.opacity = 1 - a * fade;
      const n = Math.floor(ss(r, ...CONFIG.lit) * words.length);
      if (n !== lit) { words.forEach((w, i) => w.classList.toggle('is-lit', i < n)); lit = n; } // only when it changes
      const ch = chapterAt(p); // HUD: what (title) · state · value with a unit · named chapter
      setHud(['Rolling', 'Opening', 'Inside'][ch], p, ch === 2 ? `${pad(n)}/${pad(words.length)} words` : `${video.currentTime.toFixed(1)} s`, ch);
    },
    renderStatic() { // reduced motion: poster + title, then the room as a plain second screen, every word lit
      ctx.el.classList.add('is-static');
      words.forEach((w) => w.classList.add('is-lit'));
      setHud('Still', 1, `${pad(words.length)}/${pad(words.length)} words`, 2);
    },
    destroy() {
      ctx.el.removeEventListener('click', onClick); removeEventListener('keydown', onKey);
      if (video.src.startsWith('blob:')) URL.revokeObjectURL(video.src);
    },
  };
});
```

## Mobile, touch & reduced-motion

- Touch: scroll native menggerakkan film, portal, dan statement; tidak ada gesture lain. Tombol chapter di HUD bisa di-tap (hit area seluruh `li`; di HP hanya chapter aktif yang bernama, yang lain tampil sebagai nomor).
- Keyboard: ←/→ dan PageUp/PageDown hanya diambil saat section ter-pin penuh dan masih ada chapter tujuan; di Slope/Room I tombol diteruskan ke browser. Tombol chapter adalah `<button>` asli (Tab + Enter). `.sticky` memakai `100svh` (aman dari address bar iOS, seperti R03).
- HP memuat `film-m.mp4` (960, all-intra, lihat rute). R03 memakai `hero-sm` di < 760px; breakpoint starter 767px.
- iOS: decode baru jalan setelah `play()` sekali, jadi `play().then(pause)`. Poster tetap tampil sampai frame pertama siap. Kalau seek tetap patah, turun ke rung Lite (`sequence` di canvas).
- Feather mask dalam `vh` dan radius `hypot(w, h)` memastikan lubang menutup sudut layar di rasio apa pun, termasuk portrait.
- Reduced-motion: `renderStatic` → section tidak pinned (CSS starter), poster + judul utuh di layar pertama, `.room` jadi layar kedua biasa tanpa mask dengan semua kata menyala, video tidak diunduh. HUD "Walk-in · Still · 16/16 words" di chapter Room I; tombol chapter men-scroll ke layar poster (Slope/Portal) atau ke room (`scrollIntoView`), karena section tidak pinned. Lenis tidak dinyalakan.
- Off-screen: `defineSection` menghentikan loop; video tidak pernah play, jadi tidak ada decode di latar.

## Jebakan

- Tombol chapter yang men-set `video.currentTime` atau `--hole` langsung membuat dua state: scroll sedikit dan film meloncat balik. Semua input lain hanya `drive.seek(land)`; smooth scroll memutar film di antaranya dan guard seek di bawah tetap berlaku.
- `drive.seekStep(i)` dan `drive.step` membagi section rata; chapter di sini tidak rata (film .576, portal sampai .74, room sisanya), jadi kode memakai `chapterAt()` dan `land` sendiri.
- HUD frame `F 048` tidak berarti bagi penonton. Tampilkan satuan yang terbaca (`2.0 s`, `07/16 words`), `hud__title`, dan nama chapter. Saat di dalam ruang gelap, `--ink-dim` dan `--line` ikut dibalik di `.hud` supaya daftar chapter tetap terbaca.
- Set `currentTime` tiap frame tanpa guard → antrian seek, film patah. R03: lerp ke target, seek hanya kalau Δ > 1/60 s dan `!video.seeking`.
- Encoding video R03 tidak diperiksa. Dengan GOP normal, seek melompat ke keyframe terdekat. Selalu `media_prep.sh scrub` (all-intra, termasuk versi `-m.mp4` untuk HP).
- Reduced-motion di R03 hanya dihormati sebagian: Lenis tetap aktif, video scrub dan portal tetap jalan. Di sini wajib `renderStatic`.
- Safari butuh `-webkit-mask-image`. Mask yang dibiarkan aktif setelah lubang penuh tetap memakan kompositing; lepas dengan `is-arrived` seperti R03.
- Warna isi lubang harus sama dengan ground ruang berikutnya (R03: `#101010` di shader = background Room I). Kalau berbeda, tepi portal terlihat sebagai cincin.
- Radius lubang di CSS dan di shader (Rich) harus dari rumus yang sama; R03 memakai `m · (.5 · diag + .35 · h)` di keduanya.
- Elemen hidup di clip (air, asap, daun, orang) ikut maju-mundur saat di-scrub dan terlihat palsu. Minta "nothing else moves".
- Toggle class setiap kata tiap frame membuang kerja; R03 hanya menulis saat jumlah kata menyala berubah.
- Hero 620vh ditambah section panjang lain = scroll fatigue di HP (dicatat R03). Pendekkan `--scroll-length` di mobile.
- Rich: render canvas portal hanya saat .001 < m < .999 (R03), DPR cap 1.5, `antialias: false`.
