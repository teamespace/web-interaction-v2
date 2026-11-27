# `cursor-gaze-video` — subjek yang menoleh mengikuti cursor

| | |
| --- | --- |
| **Referensi** | R04 — Breeder ([dribbble-shot.elx.onl/breeder-landing](https://dribbble-shot.elx.onl/breeder-landing/)) · hero, anjing menoleh ke arah cursor |
| **Menjelaskan** | kepribadian / reaksi: subjek "memperhatikan" penonton; atau rotasi produk 360° yang dikendalikan tangan |
| **Cocok untuk** | pet care, maskot brand, fashion (model menoleh), sepatu/jam tangan diputar, helm/kamera (produk 360°), mekanisme buka-tutup |
| **Template layout** | `overlay` (subjek full-bleed) atau `split` (produk di stage kanan) |
| **Trigger** | cursor horizontal (desktop) · drag horizontal (touch) |
| **Teknik default** | Standard — satu video all-intra yang `currentTime`-nya di-scrub, bukan 3D |

## Story contract

- Pet food: "Interaksi ini menunjukkan **anjing yang selalu memperhatikanmu** dengan cara **gerakkan cursor, ketiganya menoleh**; penonton belajar **brand ini tentang kedekatan, bukan sekadar makanan**."
- Sneaker: "Interaksi ini menunjukkan **setiap sisi sepatu** dengan cara **geser cursor, sepatu berputar 180°**; penonton belajar **detail sol dan jahitannya**."

```
eyebrow:   01 — Meet the pack
headline:  They notice you first
explainer: Move your cursor across the field. Each dog turns to follow you.
hint:      Move your cursor   (touch: Drag to look around)
hud:       Looking left · ▬▬▬──── · 08 / 24
```

## Anatomi

1. Layer belakang: `<video>` full-bleed `object-fit: cover`, poster di frame tengah.
2. Scrim gradient dari bawah (warna `--bg`) supaya headline terbaca dan section menyambung ke section berikutnya.
3. Copy kiri bawah (template overlay) dengan line-mask reveal saat masuk.
4. Cursor bergerak → target waktu video berubah → waktu dikejar dengan damping → di-snap ke frame terdekat → seek (satu seek sekaligus).
5. HUD: label arah pandang + bar posisi + nomor frame.

## Angka dari referensi → CONFIG

| Parameter | Default (R04) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `mapping` | `relative` (delta × sensitivity) | `absolute` disarankan | Absolute: posisi cursor = arah pandang, tidak drift |
| `sensitivity` | 0.8 (relative) | 0.5–1.2 | hanya untuk mode relative |
| `follow` (damp lambda) | lerp 0.12/frame ≈ 7.7/s | 5–12 | `followToLambda(0.12)` = 7.7. Lebih kecil = lebih "berat" |
| `fps` | 24 | sama dengan clip | snap ke `round(t·fps)/fps` |
| `startAt` | 0 (menoleh kiri) | 0.5 disarankan | mulai menghadap kamera |
| `deadZone` | 0 | 0–0.04 | zona tengah supaya tidak goyang |
| `idle` | hold | `hold` / `center` setelah 2.5 s / `breathe` ±3% | |
| Clip | 145 frame, 6.04 s, 1920×1068, 15.8 MB all-intra | 4–6 s, 1600–1920 lebar, ≤ 6 MB | R04 terlalu berat untuk mobile |
| Line reveal headline | 0.9 s, stagger 90 ms, `cubic-bezier(.22,.61,.36,1)` | | |

## Tangga teknik

- **Lite** — image sequence 24–36 frame di `<canvas>` (`media_prep.sh frames --fps 6`), atau CSS tilt pada cutout. Untuk produk kecil yang cukup berputar sedikit.
- **Standard (default)** — satu `scrub-clip` all-intra, dimuat ke Blob lalu di-scrub. Murah di CPU, kualitas foto.
- **Rich** — dua sumbu: clip menoleh kiri-kanan + clip menunduk-mendongak dipilih berdasarkan Y, atau GLB dengan bone kepala. Jarang sepadan dengan biayanya.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Satu clip, mapping relative 0.8, lerp 0.12, hero full-bleed seperti R04. |
| 2 Refined | Mapping absolute, mulai dari tengah, pause saat off-screen, versi mobile 960px + drag untuk touch, damping berbasis dt. |
| 3 Adapted | Subjek dan latar sesuai brand; HUD menamai arah ("Watching you"), poster di frame tengah, satu detail kecil ikut bereaksi (telinga/kerah berkibar di clip). |
| 4 Remix | Gabung dengan `variant-spin-swap`: klik ganti subjek (anjing lain/warna sepatu) dengan blur di puncak gerak; atau `parallax-float-world`: layer depan bergerak berlawanan arah. |
| 5 Experimental | Pandangan mengikuti hal lain selain cursor: posisi scroll, elemen yang di-hover (subjek melihat tombol CTA), atau dua subjek saling menoleh. |

## Aset

| File | ID | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `gaze-start.png` | `still` | rasio final (16:9 desktop), subjek menoleh penuh ke kiri layar | `Photograph: <subject> in <place>, head turned fully to the viewer's left. Locked-off camera at eye level, subject centred, calm empty area on the left third. <light>. <palette>. No text…` |
| `gaze-end.png` | `still` | image2image dari start, hanya kepala menoleh ke kanan | `Same photo, same camera, same light, same background. Only the head is now turned fully to the viewer's right. Nothing else changes.` |
| `gaze.mp4` + `gaze-m.mp4` | `scrub-clip` | 24 fps, 5–6 s, 1920 lebar all-intra ≤ 6 MB; mobile 960 | video: `Locked-off camera, no camera movement. The <subject> slowly and evenly turns its head from the viewer's left to the viewer's right in one continuous motion. Nothing else moves. No cuts.` start=`gaze-start`, end=`gaze-end` |
| `gaze-poster.webp` | `still` | frame tengah clip | `media_prep.sh poster gaze.mp4 gaze-poster.webp 3` |

Catatan rute: pola ini **butuh model video yang menerima start + end frame** (OpenArt `veo3-1`/`kling-v3` image2video dengan `endFrame`; Flow "Frames to Video"; Gemini `image` + `lastFrame`). Setelah generate: `media_prep.sh scrub raw/gaze.mp4 assets/gaze.mp4 1920 24 22`. Cek bahwa gerakan monoton (tidak bolak-balik); kalau ada patahan, potong dengan `ffmpeg -ss/-to` sebelum `scrub`.

## Markup

```html
<section class="section" id="gaze" data-section="gaze" aria-labelledby="gaze-title">
  <div class="grid" data-layout="overlay">
    <div class="media"><video data-gaze muted playsinline preload="auto" poster="assets/gaze-poster.webp"
      src="assets/gaze.mp4" data-src-mobile="assets/gaze-m.mp4" aria-hidden="true"></video></div>
    <div class="copy">
      <p class="eyebrow">01 — Meet the pack</p>
      <h1 id="gaze-title" class="headline headline--display">They notice you first</h1>
      <p class="explainer">Move your cursor across the field. Each dog turns to follow you.</p>
      <span class="hint" data-hint>Move your cursor</span>
    </div>
    <div class="aside hud"><span class="hud__label" data-hud-label>Looking at you</span>
      <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>12 / 24</span></div>
  </div>
</section>
```

## Inti kode

```js
import { defineSection, damp, clamp, smallScreen } from './motion-core.js';
import { bindDrag } from './pointer-kit.js';
import { hud, armHint } from './kit.js';

const CONFIG = {
  fps: 24,          // must match the clip
  follow: 7.7,      // damp lambda (R04 lerp 0.12/frame at 60 Hz)
  startAt: 0.5,     // 0 = looking left, 1 = looking right
  deadZone: 0.03,   // ignore tiny moves around the centre
  dragGain: 1.4,    // touch: fraction of the clip per screen-width drag
  labels: ['Looking left', 'Looking at you', 'Looking right'],
};

defineSection(document.querySelector('[data-section="gaze"]'), (ctx) => {
  const video = ctx.el.querySelector('[data-gaze]');
  if (smallScreen() && video.dataset.srcMobile) video.src = video.dataset.srcMobile;
  let ready = false, busy = false, lastSeek = -1;
  let target = CONFIG.startAt, smooth = CONFIG.startAt;

  // Seeking a streamed file costs a range request per frame: load it once into a Blob.
  (async () => {
    try {
      video.pause();
      const blob = await (await fetch(video.currentSrc || video.src, { cache: 'force-cache' })).blob();
      video.src = URL.createObjectURL(blob);
      await new Promise((ok) => video.addEventListener('loadeddata', ok, { once: true }));
    } catch { /* stays on the streamed file: still works, just less smooth */ }
    ready = true;
  })();
  video.addEventListener('seeked', () => { busy = false; });

  const onMove = (e) => {
    const r = ctx.el.getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width);
    target = Math.abs(x - 0.5) < CONFIG.deadZone ? 0.5 : x;   // absolute mapping: cursor = gaze
  };
  ctx.el.addEventListener('pointermove', onMove);
  const unbind = bindDrag(ctx.el, { onMove: (dx) => { target = clamp(target + (dx / innerWidth) * CONFIG.dragGain); } });

  const setHud = hud(ctx.el);
  armHint(ctx.el, ['pointermove', 'pointerdown', 'touchstart']);   // cursor-driven: hovering IS using it (opt-in)
  return {
    update(dt) {
      smooth = damp(smooth, target, CONFIG.follow, dt);
      const frames = Math.round(video.duration * CONFIG.fps) || 1;
      const frame = Math.round(smooth * (frames - 1));
      setHud(CONFIG.labels[Math.round(smooth * (CONFIG.labels.length - 1))], smooth, `${String(frame).padStart(2, '0')} / ${frames - 1}`);
      if (!ready || busy || !(video.duration > 0)) return;
      const t = frame / CONFIG.fps;
      if (t === lastSeek) return;
      lastSeek = t; busy = true; video.currentTime = t;   // one seek in flight at a time
    },
    renderStatic() { video.addEventListener('loadeddata', () => { video.currentTime = video.duration * CONFIG.startAt; }, { once: true }); },
    destroy() { ctx.el.removeEventListener('pointermove', onMove); unbind(); },
  };
});
```

Section ini sengaja tidak memakai `ctx.fine` untuk pointermove: di touch, `bindDrag` yang bekerja.

## Mobile, touch & reduced-motion

- Touch: drag horizontal men-scrub (lebih bermakna daripada autoplay loop R04). Hint berganti "Drag to look around" (`ctx.fine ? … : …`).
- Mobile memuat `gaze-m.mp4` (960 lebar). Jangan memaksa HP mengunduh versi desktop (kesalahan R04: 15.8 MB).
- Reduced-motion: tidak ada smoothing; video diam di frame tengah (poster), interaksi boleh tetap ada tapi seek langsung tanpa damping.
- `defineSection` menghentikan loop saat section tidak terlihat (R04 terus jalan).

## Jebakan

- Mapping relative (R04) membuat arah pandang drift dari posisi cursor setelah mentok di ujung. Pakai absolute.
- Lerp per frame (`+= (t-s)*0.12`) dua kali lebih cepat di 120 Hz. Pakai `damp(…, dt)`.
- Clip dengan GOP normal → seek patah-patah. Selalu `media_prep.sh scrub` (all-intra).
- Background yang hidup (awan, daun, air) ikut maju-mundur saat di-scrub dan terlihat palsu. Minta "nothing else moves".
- `preload="auto"` + fetch Blob bisa mengunduh dua kali; kalau berat, set `preload="metadata"` dan andalkan Blob.
