# `cursor-gaze-video` — subjek yang menoleh mengikuti scroll dan cursor

| | |
| --- | --- |
| **Referensi** | R04 — Breeder ([dribbble-shot.elx.onl/breeder-landing](https://dribbble-shot.elx.onl/breeder-landing/)) · hero, anjing menoleh ke arah cursor |
| **Menjelaskan** | kepribadian / reaksi: subjek "memperhatikan" penonton; atau rotasi produk 360° yang dikendalikan tangan |
| **Cocok untuk** | pet care, maskot brand, fashion (model menoleh), sepatu/jam tangan diputar, helm/kamera (produk 360°), mekanisme buka-tutup |
| **Template layout** | `overlay` (subjek full-bleed) atau `split` (produk di stage kanan), di dalam `.section--pinned > .sticky` |
| **Trigger** | scroll (arah dasar) · cursor horizontal (offset hidup, pointer halus) · drag horizontal · ←/→ |
| **Teknik default** | Standard — satu video all-intra yang `currentTime`-nya di-scrub, bukan 3D |

## Story contract

- Pet food: "Interaksi ini menunjukkan **anjing yang selalu memperhatikanmu** dengan cara **scroll, ketiganya menoleh dari kiri ke kanan, dan cursor menarik pandangannya**; penonton belajar **brand ini tentang kedekatan, bukan sekadar makanan**."
- Sneaker: "Interaksi ini menunjukkan **setiap sisi sepatu** dengan cara **scroll memutar sepatu 180°, cursor atau drag memutarnya sedikit lagi**; penonton belajar **detail sol dan jahitannya**."

```
eyebrow:   01 — Meet the pack
headline:  They notice you first
explainer: Scroll and the dogs turn their heads. Move your cursor and they follow it.
hint:      Scroll or move your cursor   (touch: Scroll or drag)
hud:       Head turn · Looking left · −52° · [01 Left · 02 At you · 03 Right]
```

## Anatomi

1. Section `.section--pinned` setinggi `--scroll-length`; isinya `.sticky` yang menempel satu layar selama progress scroll 0 → 1.
2. Layer belakang: `<video>` full-bleed `object-fit: cover`, poster di frame tengah.
3. Scrim gradient dari bawah (warna `--bg`) supaya headline terbaca dan section menyambung ke section berikutnya.
4. Copy kiri bawah (template overlay) dengan line-mask reveal saat masuk.
5. **Scroll = arah dasar**: progress `scrollDriver` dipetakan `scrollFrom → scrollTo` (kiri → kanan). Pengunjung yang hanya scroll melihat seluruh gerakan menoleh.
6. **Cursor = offset hidup** (hanya pointer halus): posisi X di section menambah ±`cursorDeg` (dikonversi ke porsi clip) di atas arah dasar, kembali ke 0 saat cursor keluar. Drag horizontal dan ←/→ tidak punya state sendiri: keduanya menggeser posisi scroll (`nudge` / `seek` ke `at` langkah berikutnya).
7. Target = clamp(dasar + offset) → dikejar dengan damping → di-snap ke frame terdekat → seek (satu seek sekaligus).
8. HUD `hud--steps`: judul "Head turn", tiga langkah bernama (Left · At you · Right), label arah, nilai dalam derajat.

## Angka dari referensi → CONFIG

| Parameter | Default (R04) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `--scroll-length` | — (R04 tidak pinned) | `100vh + (langkah − 1) × 80vh` | 3 langkah → `calc(100vh + 2 * 80vh)` = 260vh. 60–100vh per langkah |
| `scrollFrom` / `scrollTo` | — | 0 / 1 | arah pandang di awal dan akhir scroll (0 = kiri, 1 = kanan). 0,5 / 1 = mulai menghadap kamera |
| `cursorDeg` | mapping relative 0.8 | 20–35% dari putaran clip | offset maksimum cursor (derajat) di atas arah dasar, absolute: posisi cursor = offset, tidak drift. Kode membaginya dengan total putaran (`angle`), jadi clip 180° dan 360° memakai angka yang sama artinya |
| `steps[].at` | — | 0–1 | posisi clip tiap langkah bernama. Gaze: 0 / 0,5 / 1. Turntable: frame yang benar-benar menunjukkan sisi itu (tidak rata) |
| `angle` | — | | `[posisi clip, derajat]`, linear di antaranya. Gaze `[[0, −90], [1, 90]]`; turntable 360° butuh 4–5 titik karena putaran AI tidak rata |
| `follow` (damp lambda) | lerp 0.12/frame ≈ 7.7/s | 5–12 | `followToLambda(0.12)` = 7.7. Lebih kecil = lebih "berat" |
| `fps` | 24 | sama dengan clip | snap ke `round(t·fps)/fps` |
| `deadZone` | 0 | 0–0.04 | zona tengah cursor supaya tidak goyang |
| `dragGain` | — (R04 tanpa touch) | 0,6–1,4 | progress section per drag selebar layar |
| Clip | 145 frame, 6.04 s, 1920×1068, 15.8 MB all-intra | 4–6 s, 1600–1920 lebar, ≤ 6 MB | R04 terlalu berat untuk mobile |
| Line reveal headline | 0.9 s, stagger 90 ms, `cubic-bezier(.22,.61,.36,1)` | | |

## Tangga teknik

- **Lite** — image sequence 24–36 frame di `<canvas>` (`media_prep.sh frames --fps 6`), atau CSS tilt pada cutout. Untuk produk kecil yang cukup berputar sedikit.
- **Standard (default)** — satu `scrub-clip` all-intra, dimuat ke Blob lalu di-scrub. Murah di CPU, kualitas foto.
- **Rich** — dua sumbu: clip menoleh kiri-kanan + clip menunduk-mendongak dipilih berdasarkan Y, atau GLB dengan bone kepala. Jarang sepadan dengan biayanya.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Satu clip, scroll menggerakkan arah dasar, cursor offset lebar (`cursorDeg` 90 = setengah clip 180°), lerp 0.12, hero full-bleed seperti R04. |
| 2 Refined | Mapping absolute, `scrollFrom` 0,5 (mulai dari tengah), pause saat off-screen, versi mobile 960px + drag yang menggeser scroll, damping berbasis dt. |
| 3 Adapted | Subjek dan latar sesuai brand; HUD menamai arah dengan bahasa brand ("Watching you"), poster di frame tengah, satu detail kecil ikut bereaksi (telinga/kerah berkibar di clip). |
| 4 Remix | Gabung dengan `variant-spin-swap`: langkah scroll berikutnya mengganti subjek (anjing lain/warna sepatu) dengan blur di puncak gerak; atau `parallax-float-world`: layer depan bergerak berlawanan arah. |
| 5 Experimental | Pandangan mengikuti hal lain selain cursor: elemen yang di-hover (subjek melihat tombol CTA), atau dua subjek saling menoleh sepanjang scroll. |

## Aset

| File | ID | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `gaze-start.png` | `still` | rasio final (16:9 desktop), subjek menoleh penuh ke kiri layar | `Photograph: <subject> in <place>, head turned fully to the viewer's left. Locked-off camera at eye level, subject centred, calm empty area on the left third. <light>. <palette>. No text…` |
| `gaze-end.png` | `still` | image2image dari start, hanya kepala menoleh ke kanan | `Same photo, same camera, same light, same background. Only the head is now turned fully to the viewer's right. Nothing else changes.` |
| `gaze.mp4` + `gaze-m.mp4` | `scrub-clip` | 24 fps, 5–6 s, 1920 lebar all-intra ≤ 6 MB; mobile 960 | video: `Locked-off camera, no camera movement. The <subject> slowly and evenly turns its head from the viewer's left to the viewer's right in one continuous motion. Nothing else moves. No cuts.` start=`gaze-start`, end=`gaze-end` |
| `gaze-poster.webp` | `still` | frame tengah clip | `media_prep.sh poster gaze.mp4 gaze-poster.webp 3` |
| `turn.mp4` + `turn-m.mp4` (Variant 360°) | `scrub-clip` | 24 fps, ±5 s (Kestrel: 121 frame, 1264×720 3,8 MB / 960 lebar 1,0 MB) | video: `Locked-off camera, no camera movement. The <product> rotates one full turn on a turntable at an even speed, ending exactly where it started. Plain seamless <--bg hex> background, nothing else moves. No cuts.` start = end = foto depan produk. Poster = frame 0 (`poster turn.mp4 turn.webp 0`) |

Catatan rute: pola ini **butuh model video yang menerima start + end frame** (OpenArt `veo3-1`/`kling-v3` image2video dengan `endFrame`; Flow "Frames to Video"; Gemini `image` + `lastFrame`). Setelah generate: `media_prep.sh scrub raw/gaze.mp4 assets/gaze.mp4 1920 24 22`. Cek bahwa gerakan monoton (tidak bolak-balik); kalau ada patahan, potong dengan `ffmpeg -ss/-to` sebelum `scrub`.

## Markup

```html
<!-- --scroll-length = 100vh + (steps − 1) × 80vh; 3 steps here -->
<section class="section section--pinned" id="gaze" data-section="gaze" aria-labelledby="gaze-title"
  style="--scroll-length: calc(100vh + 2 * 80vh)">
  <div class="sticky" tabindex="0" aria-label="Dogs turning their heads, use the arrow keys">
    <div class="grid" data-layout="overlay">
      <!-- no src: JS picks desktop/phone, fetches it once and assigns only the Blob (no aborted media request) -->
      <div class="media"><video data-gaze muted playsinline preload="auto" poster="assets/gaze-poster.webp"
        data-src="assets/gaze.mp4" data-src-mobile="assets/gaze-m.mp4" aria-hidden="true"></video></div>
      <div class="copy">
        <p class="eyebrow">01 — Meet the pack</p>
        <h1 id="gaze-title" class="headline headline--display">They notice you first</h1>
        <p class="explainer">Scroll and the dogs turn their heads. Move your cursor and they follow it.</p>
        <span class="hint" data-hint data-hint-touch="Scroll or drag">Scroll or move your cursor</span>
      </div>
      <div class="aside hud hud--steps" aria-live="polite"><span class="hud__title">Head turn</span>
        <span class="hud__label" data-hud-label>Looking left</span><span class="hud__bar" data-hud-bar></span>
        <span class="hud__count" data-hud-count>−90°</span>
        <ol class="hud__steps"><li>Left</li><li>At you</li><li>Right</li></ol></div>
    </div>
  </div>
</section>
```

```css
/* overlay fills the sticky frame itself (it has its own padding), so the frame drops its padding */
#gaze > .sticky { padding-block: 0; touch-action: pan-y; }   /* vertical swipes scroll the page */
#gaze > .sticky:focus-visible { outline-offset: -4px; }
```

## Inti kode

```js
import { defineSection, damp, clamp, smallScreen } from './motion-core.js';
import { bindDrag } from './pointer-kit.js';
import { hud, armHint, scrollDriver } from './kit.js';

const CONFIG = {
  fps: 24,                    // must match the clip
  follow: 7.7,                // damp lambda (R04 lerp 0.12/frame at 60 Hz)
  scrollFrom: 0, scrollTo: 1, // clip position at scroll 0 → 1 (0 = looking left, 1 = looking right)
  cursorDeg: 63,              // fine pointer: ± this many degrees on top of the scroll base (63 of 180 = R04-ish 0.35)
  deadZone: 0.03,             // ignore tiny cursor moves around the centre
  dragGain: 1,                // drag: section progress per screen-width drag
  // Named steps at their own clip position (0..1). Uneven is fine: keys seek each step's `at`.
  steps: [{ label: 'Looking left', at: 0 }, { label: 'Looking at you', at: 0.5 }, { label: 'Looking right', at: 1 }],
  angle: [[0, -90], [1, 90]], // [clip position, degrees]: the HUD value and the cursor range. Add keys if the turn is uneven
  value: (deg) => `${deg > 0 ? '+' : deg < 0 ? '−' : ''}${Math.abs(deg)}°`,
};

defineSection(document.querySelector('[data-section="gaze"]'), (ctx) => {
  const video = ctx.el.querySelector('[data-gaze]'), frame = ctx.el.querySelector('.sticky');
  const S = CONFIG.steps, A = CONFIG.angle, turn = Math.abs(A.at(-1)[1] - A[0][1]) || 1;
  const cursorRange = CONFIG.cursorDeg / turn;              // degrees → share of the clip
  const hint = ctx.el.querySelector('[data-hint]'); if (hint && !ctx.fine) hint.textContent = hint.dataset.hintTouch;
  const driver = scrollDriver(ctx.el, { steps: S.length }), setHud = hud(ctx.el);
  const used = armHint(ctx.el, ['pointermove', 'pointerdown', 'keydown', 'touchstart']);
  let ready = false, busy = false, lastSeek = -1, offset = 0, smooth = -1;

  // Pick the source BEFORE any request (currentSrc is empty until the browser has chosen one), fetch it once into
  // a Blob and assign only the Blob URL: no streamed request that is started and then aborted (net::ERR_ABORTED).
  const src = smallScreen() && video.dataset.srcMobile ? video.dataset.srcMobile : video.dataset.src;
  (async () => {
    const meta = new Promise((ok) => video.addEventListener('loadedmetadata', ok, { once: true })); // iOS fires no loadeddata before play
    try {
      const res = await fetch(src, { cache: 'force-cache' }); if (!res.ok) throw new Error(res.status);
      video.src = URL.createObjectURL(await res.blob());
    } catch { video.src = src; }                             // streamed fallback: still works, seeks a little slower
    await meta; ready = true;
  })();
  video.addEventListener('seeked', () => { busy = false; });

  // Cursor: a live offset on top of the scroll base (mouse only); back to 0 when it leaves.
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = frame.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width) - 0.5;
    offset = Math.abs(x) < CONFIG.deadZone ? 0 : x * 2 * cursorRange;
  };
  const onOut = () => { offset = 0; };
  if (ctx.fine) { frame.addEventListener('pointermove', onMove); frame.addEventListener('pointerleave', onOut); }
  // Drag and keys move the SCROLL position: one state, the scrollbar stays honest.
  const unbind = bindDrag(frame, { onMove: (dx, dy) => {
    if (Math.abs(dx) > Math.abs(dy)) driver.nudge((dx / innerWidth) * CONFIG.dragGain);
  } });
  const toP = (at) => clamp((at - CONFIG.scrollFrom) / (CONFIG.scrollTo - CONFIG.scrollFrom)); // clip position → progress
  const onKey = (e) => {                                    // uneven stops: next/previous by position, offset both ways
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return;
    e.preventDefault();
    const stops = S.map((s) => toP(s.at)), p = driver.p;
    const to = k > 0 ? stops.find((s) => s > p + 2e-3) : stops.findLast((s) => s < p - 2e-3);
    if (to !== undefined) driver.seek(to);
  };
  frame.addEventListener('keydown', onKey);

  const degAt = (g) => {                                    // clip position → degrees, piecewise linear over CONFIG.angle
    for (let i = 1; i < A.length; i++) if (g <= A[i][0] || i === A.length - 1) {
      const [g0, d0] = A[i - 1], [g1, d1] = A[i]; return d0 + clamp((g - g0) / (g1 - g0)) * (d1 - d0);
    }
  };
  const show = (g) => {                                     // HUD: nearest named step at or before g, value in degrees
    const i = S.reduce((m, s, k) => (g >= s.at - 0.04 ? k : m), 0);
    setHud(S[i].label, g, CONFIG.value(Math.round(degAt(g))), i);
  };
  const seekTo = (g) => {
    if (!ready || busy || !(video.duration > 0)) return;
    const frames = Math.round(video.duration * CONFIG.fps) || 1, t = Math.round(g * (frames - 1)) / CONFIG.fps;
    if (t === lastSeek) return;
    lastSeek = t; busy = true; video.currentTime = t;      // one seek in flight at a time
  };
  return {
    update(dt) {
      const p = driver.p; if (p > 0.02) used();             // scrolling counts as using it
      const target = clamp(CONFIG.scrollFrom + (CONFIG.scrollTo - CONFIG.scrollFrom) * p + offset);
      smooth = smooth < 0 ? target : damp(smooth, target, CONFIG.follow, dt);
      show(smooth); seekTo(smooth);
    },
    renderStatic() {                                        // reduced motion: not pinned, the step-1 frame (gaze: middle)
      const g = S[Math.min(1, S.length - 1)].at; show(g);
      const go = () => { video.currentTime = g * Math.max(0, video.duration - 1 / CONFIG.fps); };
      if (video.readyState >= 1) go(); else video.addEventListener('loadedmetadata', go, { once: true });
    },
    destroy() {
      unbind(); frame.removeEventListener('keydown', onKey);
      frame.removeEventListener('pointermove', onMove); frame.removeEventListener('pointerleave', onOut);
    },
  };
});
```

`onMove` membaca `e.pointerType`, jadi di layar sentuh offset cursor tidak pernah aktif walau `ctx.fine` salah tebak; di sana scroll dan drag yang bekerja. Untuk turntable, `at` dan `angle` bukan dibagi rata: lihat Variant di bawah.

### Variant: turntable 360° (produk diputar penuh)

Dipakai di build Kestrel 8x42 (teropong, 121 frame). Yang berubah hanya data CONFIG; kode di atas tetap.

- **Langkah = sudut yang memang terlihat**, bukan dibagi rata. Buat contact sheet (`ffmpeg -i turn.mp4 -vf "select='not(mod(n,6))',scale=240:-1,tile=8x3" sheet.png`), cari frame tempat tiap sisi menghadap kamera, lalu `at = frame / (frames − 1)`. Contoh Kestrel: Front 0 · Armour 0.24 · Side 0.38 · Back 0.5 · Focus wheel 0.8.
- **`angle` dari frame ke derajat**: putaran clip AI hampir tidak pernah linear (berhenti lebih lama di depan dan belakang). Kestrel: `[[0, 0], [0.383, 90], [0.5, 180], [0.65, 270], [1, 360]]`, `value: (d) => \`Turned ${d}°\``.
- **`cursorDeg` relatif ke putaran**: di clip 360°, `cursorRange` 0.5 berarti ±180° (cursor memutar produk ke belakang). 30–60° terasa seperti "melirik sisi lain" (rekomendasi).
- `--scroll-length` = 100vh + (langkah − 1) × 80vh (5 langkah → `calc(100vh + 4 * 80vh)`); `renderStatic` menampilkan langkah yang paling menjual (`S[0]` untuk produk: ganti `Math.min(1, …)` jadi `0`).
- HUD langkah > 5 nama: di HP hanya langkah aktif yang dinamai (starter), jadi nama ≤ 12 karakter.

## Mobile, touch & reduced-motion

- Touch: scroll vertikal biasa memutar kepala (jalur utama). Drag horizontal di frame memanggil `driver.nudge`, jadi ikut menggeser posisi scroll; `touch-action: pan-y` membuat swipe vertikal tetap menggulir halaman. Hint berganti "Scroll or drag" (`data-hint-touch`).
- Tidak ada scroll trapping: tidak ada listener `wheel` dan tidak ada `preventDefault` pada scroll. Wheel menggulir halaman seperti biasa dan scroll itulah yang menggerakkan pandangan.
- Mobile memuat `gaze-m.mp4` (960 lebar). Jangan memaksa HP mengunduh versi desktop (kesalahan R04: 15.8 MB).
- Keyboard: `.sticky` punya `tabindex="0"`; ←/→ memanggil `seekStep` ke langkah berikutnya (Left → At you → Right) dengan smooth scroll.
- Reduced-motion: starter membatalkan pin (`.section--pinned` jadi tinggi auto), `renderStatic` menahan video di frame tengah dan HUD di "Looking at you". Tidak ada smoothing atau seek beruntun.
- `defineSection` menghentikan loop saat section tidak terlihat (R04 terus jalan).

## Jebakan

- Mapping relative (R04) membuat arah pandang drift dari posisi cursor setelah mentok di ujung. Di sini cursor hanya offset absolute di atas arah dasar dari scroll, jadi tidak drift dan scroll tetap satu-satunya state.
- Drag yang menulis `target` sendiri membuat dua sumber kebenaran: setelah drag, scroll berikutnya melompat kembali. Drag harus `driver.nudge`, panah harus `driver.seekStep`.
- `--scroll-length` terlalu pendek (< 60vh per langkah) membuat kepala berputar penuh dalam satu sentakan wheel; terlalu panjang (> 120vh per langkah) terasa macet.
- Lerp per frame (`+= (t-s)*0.12`) dua kali lebih cepat di 120 Hz. Pakai `damp(…, dt)`.
- Clip dengan GOP normal → seek patah-patah. Selalu `media_prep.sh scrub` (all-intra).
- Background yang hidup (awan, daun, air) ikut maju-mundur saat di-scrub dan terlihat palsu. Minta "nothing else moves".
- `overlay` punya `min-height: 100svh` + padding sendiri; di dalam `.sticky` (yang juga ber-padding) bagian bawah terpotong. CSS di atas membuang padding `.sticky` untuk section ini.
- **`src` lalu tukar ke Blob = request yang di-abort.** Kalau `<video src>` ada di markup, browser sudah mulai streaming; menukar `src` ke Blob membatalkannya dan `check.mjs` (round 2: dua build) melaporkan `net::ERR_ABORTED`. Markup hanya `data-src` / `data-src-mobile`, JS memilih satu lalu hanya menulis Blob URL. Tanpa `src`, `preload` tidak mengunduh apa pun, jadi tidak ada unduhan ganda.
- **`currentSrc` kosong saat setup.** Membaca `video.currentSrc || video.src` sebelum browser memilih sumber memberi string kosong atau versi desktop di HP. Pilih sumber sendiri (`smallScreen()`) sebelum `fetch`.
- **`loadeddata` tidak datang di iOS** untuk video yang belum diputar (iOS tidak men-decode frame tanpa gesture). Tunggu `loadedmetadata`; `duration` sudah ada di sana dan seek pertama menampilkan frame. Pasang listener sebelum menulis `src`.
- **Langkah tidak rata + panah.** `seekStep` membagi rata; dengan `at` 0 / 0,24 / 0,38 / 0,5 / 0,8 panah harus `seek(at)` dan mencari stop berikutnya dengan offset di **dua** arah (`> p + 2e-3` maju, `< p − 2e-3` mundur). Offset hanya ke depan membuat ← mendarat di langkah yang sama karena `scrollTo` dibulatkan ke piksel.
