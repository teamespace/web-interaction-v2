# `variant-spin-swap` — produk berputar, berganti varian di puncak putaran

| | |
| --- | --- |
| **Referensi** | R01 — Bowld ([dribbble-shot.elx.onl/bowld-hero](https://dribbble-shot.elx.onl/bowld-hero/)) · hero, klik kartu flavor → pouch berputar + blur, swap di puncak, warna/copy/stiker ikut ganti |
| **Menjelaskan** | variasi produk: rasa, warna, edisi ("satu produk, beberapa pilihan") |
| **Cocok untuk** | granola/snack pouch per rasa, minuman kaleng, sambal botol, colorway sneaker, skincare per jenis kulit, kopi per origin |
| **Template layout** | `split` (copy + pemilih varian kiri, produk di stage kanan), di dalam `.section--pinned > .sticky` |
| **Trigger** | scroll (satu langkah per varian) · klik/tap kartu varian · ←/→ · drag/swipe horizontal di stage (semuanya menggeser posisi scroll) |
| **Teknik default** | Lite — cutout 2D (`variant-set`) diputar `rotateY` + `filter: blur`, tanpa model-viewer |

## Story contract

- Granola: "Interaksi ini menunjukkan **tiga rasa granola dalam satu kemasan** dengan cara **scroll atau klik rasa, pouch berputar dan berganti di puncak putaran, halaman ikut berganti warna**; penonton belajar **ada tiga rasa dan bahan utama masing-masing**."
- Sneaker: "Interaksi ini menunjukkan **empat colorway satu model sepatu** dengan cara **scroll atau swipe, sepatu berputar lalu muncul dengan warna baru**; penonton belajar **semua pilihan warna tanpa pindah halaman**."

```
eyebrow:   Fig. 02 — Three flavours
headline:  Honey almond, slow-roasted      (berganti per varian)
explainer: Scroll or tap a flavour to spin the pouch. This one: oats, almonds and wildflower honey.
hint:      Scroll, drag or ←/→   (touch: Scroll or swipe)
hud:       Flavour · Honey · 01 / 03 · [01 Honey · 02 Cocoa · 03 Matcha]
```

Explainer ikut berganti per varian (seperti R01), tapi kalimat pertamanya selalu instruksi yang sama. Kalimat kedua berisi fakta varian.

## Anatomi

1. Section `.section--pinned` setinggi `--scroll-length` (satu langkah per varian); isinya `.sticky` yang menempel satu layar. Progress scroll `p` → posisi varian `pos = p × (N − 1)`, dikejar dengan damping.
2. Layer belakang: warna section (`--bg`, `--accent`) yang di-tween per varian lewat CSS `@property`, sehingga tombol dan HUD ikut berubah. `data-theme` mengikuti varian tujuan scroll (berangkat sebelum swap, seperti R01 yang mulai saat klik); `--ink` berganti instan di puncak (lihat Jebakan).
3. Stiker dekorasi (5 `cutout`) tersebar di stage, bergeser sedikit mengikuti cursor (parallax satu layer).
4. Produk: bayangan kontak `.shadow` (elips CSS di bawah produk) + wrapper `.float` (naik-turun 16 px tiap 6 s, memegang `perspective`) → `.spin` (rotateY + blur) → N gambar varian bertumpuk, hanya satu `.is-on`.
5. Copy kiri: eyebrow tetap, headline + explainer berganti (tingginya dipesan, jadi picker tidak meloncat), di bawahnya baris kartu varian (thumbnail + nama).
6. Di antara varian `i` dan `i + 1` (pecahan `u` 0 → 1): sudut = `spinPerStep × inOutCubic(u)`, jadi kecepatan tertinggi tepat di `u = 0,5`; blur memuncak di sana; **swap instan di puncak** (`round(pos)` berganti). Copy pudar ±`copyGap` di sekitar puncak, stiker implode → ganti gambar → explode. Scroll mundur memutar balik dengan jalur yang sama.
7. Klik kartu, ←/→, dan swipe tidak punya jam sendiri: semuanya `seekStep`/`nudge` ke posisi scroll. Setelah scroll/drag berhenti `snapDelay` ms, section `seekStep` ke varian terdekat, jadi produk tidak pernah berhenti miring di tengah putaran.
8. HUD `hud--steps`: judul "Flavour", satu langkah per varian (nama varian), label varian aktif, counter `01 / 03`.

## Angka dari referensi → CONFIG

| Parameter | Default (R01) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `--scroll-length` | — (R01 klik saja) | `100vh + (N − 1) × 80vh` | 3 varian → `calc(100vh + 2 * 80vh)`. 60–100vh per varian |
| `spinPerStep` | 720° (fase A 0 → 360 `power2.in` 0,6 s, fase B 360 → 720 `back.out(0.7)` 1,5 s) | 360 atau 720 | kelipatan 360: setiap varian diam di 0°. R01 sendiri menyebut 360° cukup untuk brand yang kalem. Kurva scroll: `inOutCubic` (ease-in sampai puncak, ease-out sesudahnya) |
| `follow` | — | 6–12 | damp lambda: seberapa ketat putaran mengejar scroll. Kecil = lebih berat |
| `blurPeak` | 12 px | 8–16 px | `blurPeak × peak²`, peak = 1 di swap. Di bawah 8 px potongannya mulai terlihat (rekomendasi kita) |
| Tween warna | 1,2 s `power2.inOut` (`--bg --surface --ink --accent`) | 0,8–1,4 s | `transition` + `var(--ease-in-out)` = power2.inOut. `--ink` tidak di-tween, ganti instan di puncak (Jebakan) |
| `copyGap` | copy out 0,35 s dari fase A 0,6 s; in 0,5 s stagger 0,08 s | 0,12–0,25 langkah | copy tersembunyi ±`copyGap` di sekitar swap; explainer tertinggal 0,04 (stagger) |
| `decorHold` / `decorSpan` / `scatter` | implode 0,5 s `power2.in` → tahan 0,3 s → explode 0,9 s `back.out(1.5)`, tersebar ±80 px acak (desktop R01) | hold 0,03–0,08, span 0,3–0,45, scatter 0,03–0,09 × lebar stage | ke pusat stage, scale 0,1, +45°, opacity 0; lalu keluar lagi, total +90°. Pecahan lebar stage, karena px tetap membuat stiker berdesakan di phone |
| `snapDelay` | — | 150–250 ms | setelah scroll/drag berhenti, `seekStep` ke varian terdekat |
| `dragGain` / `swipe` | — (R01 tanpa touch) | 0,7–1,3 / 40–80 px | drag selebar stage = satu varian; `swipe` hanya untuk reduced-motion (langsung ganti) |
| `lean` | theta ±20° (orbit kamera model), lerp 0,05 | 8–14° untuk cutout datar | angka cutout rekomendasi kita; `followToLambda(0.05)` ≈ 3,1/s |
| `parallax` | FG ±23 px, BG ∓12 px, sprig ∓6 px | | kode memakai satu layer (FG) |
| Float idle | 16 px / 6 s `ease-in-out` | 8–16 px | CSS keyframe di `.float` |
| Kartu aktif | `translateY(-6px) scale(1.06)` 0,5 s `cubic-bezier(.34,1.56,.64,1)`, opacity 0,5 → 1 0,4 s | | sama persis dengan `--ease-spring` |
| `perspective` | — (R01 memakai model) | 900–1400 px | 1200 px rekomendasi kita. `perspective` di `.float`, induk langsung `.spin` |
| Model (Standard) | 3,08–6,59 MB, ±450k tris, Draco + WebP, total 14,2 MB | ≤ 1,5 MB, ≤ 50k tris | target dari R01 |
| Kamera (Standard) | `0deg 84deg 150%`, phi 84° ± 9° (`mouseY × 18`), exposure 1,15, `environment-image neutral`, shadow 1,1 / softness 0,9 | | hanya model 3D |

## Tangga teknik

- **Lite (default)** — `variant-set` cutout WebP bertumpuk dalam satu wrapper; wrapper diputar `rotateY` dengan `perspective` dan di-blur. Tanpa WebGL, aset selesai dalam satu sesi image2image. Kelemahannya, objek datar menipis di 90° dan tercermin di 90–270°. Blur di fase cepat menutupinya. Kalau perlu, tambah gambar sisi belakang dengan `backface-visibility: hidden`.
- **Standard** — model-viewer 4.0.0 (versi R01) + satu GLB per varian. Semua viewer ter-mount dan ditumpuk, preload berantai, satu sudut kamera ditulis ke semua viewer (snippet di bawah). Pakai hanya kalau brand sudah punya GLB ringan.
- **Rich** — Three.js 0.160.0 (import map starter), satu renderer, semua varian sebagai mesh di scene yang sama. Transisi bisa memakai shader (dissolve/noise) selain blur, stiker jadi sprite 3D. Hanya untuk L5.

Standard memakai posisi scroll dan koreografi yang sama dengan Inti kode. Bedanya, sudut ditulis ke kamera model, bukan ke `rotateY`:

```js
// Standard rung: the same scroll position drives model-viewer's camera instead of a CSS rotateY.
// <script type="module" src="https://unpkg.com/@google/model-viewer@4.0.0/dist/model-viewer.min.js"></script>
export function viewerRig(wrap, { phi = 84, tilt = 18, radius = '150%' } = {}) {
  const viewers = [...wrap.querySelectorAll('model-viewer')];
  const [first, ...rest] = viewers;
  // Chain the preload: the rest start downloading only after the first model is ready (R01).
  first.addEventListener('load', () => rest.forEach((v) => { v.src = v.dataset.src; }), { once: true });
  return {
    ready: (id) => viewers.find((v) => v.dataset.shot === id)?.loaded === true,  // never swap into an empty viewer
    apply(theta, my = 0, blur = 0) {
      const orbit = `${theta.toFixed(2)}deg ${(phi + my * tilt).toFixed(2)}deg ${radius}`;
      viewers.forEach((v) => { v.cameraOrbit = orbit; });   // hidden viewers too: no angle jump at the swap
      wrap.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
    },
  };
}
```

Atribut viewer: `disable-zoom disable-tap interaction-prompt="none"`, **tanpa** `camera-controls` (lihat Jebakan), `--poster-color: transparent`. Viewer yang tidak aktif `opacity: 0; pointer-events: none`. model-viewer juga meredam sendiri perubahan `cameraOrbit` (`interpolation-decay`). Kalau kurva spin terasa lembek, turunkan nilainya dan cek di browser.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Scroll atau klik kartu, spin 720° per varian, blur 12 px, swap di puncak, warna 1,2 s, copy dan 5 stiker implode/explode seperti R01. Pouch diganti produk brand. |
| 2 Refined | Satu state (posisi scroll, tanpa lock), snap ke varian terdekat, teks berganti tepat di puncak, swipe + ←/→, reduced-motion swap instan, loop berhenti off-screen, 3 stiker tetap tampil di phone. |
| 3 Adapted | Produk berdiri di atas permukaan brand (meja batu, kain linen) dengan bayangan kontak terpisah: elemen `.shadow` di CSS (elips `radial-gradient` di bawah produk), bukan bayangan yang di-bake di cutout (prompt tetap "no shadow" dan latar tetap di-key). Di puncak blur muncul satu detail bahan varian (serpih cokelat, daun matcha) yang ikut explode. HUD menamai varian dengan bahasa brand. |
| 4 Remix | Warna varian menguasai seluruh halaman (`data-theme` di `<html>`). Atau gabung dengan `object-shelf`: pilih toples dari rak mini, toples terbang ke stage lalu spin-swap. Atau dengan `cursor-gaze-video`: cursor memberi offset sudut di atas posisi scroll. |
| 5 Experimental | User yang membuat kecepatannya: lempar produk ke samping (`bindDrag` velocity → `driver.seek` sejauh lemparan), spin mengikuti scroll yang meluncur, dan swap terjadi di puncak kecepatan itu. Atau transisi dissolve shader di Three.js menggantikan blur. |

## Aset

| File | ID (`assets.md`) | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `variant-<id>.webp` (varian 1) | `variant-set` | WebP alpha, kanvas 4:5 1200×1500 untuk semua varian, objek mengisi ±80% tinggi kanvas dengan baseline sama, ≤ 250 KB | `Studio product photograph like a 1990s Japanese snack catalogue, vertical 4:5 frame: a single <product> standing upright, front facing the camera, centred, filling 80% of the frame height. Locked-off camera at eye level. Isolated on a pure flat #00FF00 green background, no shadow on the background, soft even light from the upper left. Packaging in <colour>, the label shows only an illustration of <ingredient>, no lettering. Matte finish. No text, no letters, no words, no watermark, no signature.` |
| `variant-<id>.webp` (varian 2…N) | `variant-set` | kanvas, posisi, dan ukuran objek **identik** dengan varian 1 | image2image dari varian 1: `Same <product>, same camera angle, same lighting, same framing, same size and position in the frame. Only the flavour changes: packaging is now <colour> and the label illustration shows <ingredient>. Pure flat #00FF00 green background. No text, no letters, no words, no watermark, no signature.` |
| `variant-<id>-back.webp` (opsional) | `cutout` | sama dengan depan | image2image: `Same <product> seen from directly behind, same camera, same light, same framing. Pure flat #00FF00 green background. No text, no letters, no words, no watermark, no signature.` |
| `decor-<id>-<1..5>.webp` | `cutout` | 400–600 px, ≤ 40 KB per file (stiker R01 36–80 KB; budget di `quality-gate.md`), selalu di latar #00FF00 | `Die-cut sticker illustration: a single <ingredient> with a thick white border, flat colours in <palette>, slight paper grain. Centred, isolated on a pure flat #00FF00 green background. No text, no letters, no words, no watermark, no signature.` Stiker 2–5 dan set varian lain: image2image dari stiker pertama supaya gayanya sama. |
| `variant-<id>.glb` (Standard) | `model` | ≤ 1,5 MB, ≤ 50k tris, Draco, tekstur WebP | dari brand/user; decimate model besar. Jangan generate kalau tidak ada generator 3D. |

Catatan rute: pola ini **tidak butuh video**. Kunci kualitasnya konsistensi set: buat varian 1 sampai benar, lalu semua varian lain image2image dari gambar itu (OpenArt edit dengan reference image, Flow Nano Banana edit, atau `gen_image.py --ref variant-1.png`). Rute OpenAI bisa langsung `--transparent`. Rute lain: latar hijau → `media_prep.sh key`. Untuk produk berwarna hijau (matcha, mint), pakai latar putih polos dan `key` dengan `0xffffff`. Stiker berbingkai putih: selalu #00FF00, jangan putih (key putih ikut menghapus bingkainya). Kemasan kaca/transparan: jangan di #00FF00 (hijau tembus ke dalam produk), lihat `assets.md` §3. Setelah key, cek di latar gelap dan terang lalu tumpuk semua varian di satu halaman uji. Kalau ada yang bergeser satu piksel pun, swap akan terlihat meloncat.

## Markup

```html
<!-- --scroll-length = 100vh + (variants − 1) × 80vh; 3 variants here -->
<section class="section section--pinned" id="variants" data-section="variants" data-theme="honey" data-ink="honey"
  aria-labelledby="variants-title" style="--scroll-length: calc(100vh + 2 * 80vh)">
  <div class="sticky">
    <div class="grid" data-layout="split" data-has-picker>
      <div class="copy">
        <p class="eyebrow">Fig. 02 — Three flavours</p>
        <h2 id="variants-title" class="headline" aria-live="polite">Honey almond, slow-roasted</h2>
        <p class="explainer">Scroll or tap a flavour to spin the pouch. This one: oats, almonds and wildflower honey.</p>
        <div class="picker" role="group" aria-label="Flavours">
          <button type="button" class="variant" data-variant="honey" data-name="Honey" aria-pressed="true" data-title="Honey almond, slow-roasted"
            data-desc="Scroll or tap a flavour to spin the pouch. This one: oats, almonds and wildflower honey."><img src="assets/variant-honey.webp" alt="" width="56" height="56">Honey</button>
          <button type="button" class="variant" data-variant="cocoa" data-name="Cocoa" aria-pressed="false" data-title="Cocoa crunch, double dark"
            data-desc="Scroll or tap a flavour to spin the pouch. This one: cacao nibs and dark chocolate."><img src="assets/variant-cocoa.webp" alt="" width="56" height="56">Cocoa</button>
          <!-- one button per variant -->
        </div>
        <span class="hint" data-hint data-hint-touch="Scroll or swipe">Scroll, drag or ←/→</span>
      </div>
      <div class="stage">
        <img class="orn" data-orn src="assets/decor-honey-1.webp" alt="" draggable="false" style="left:8%; top:14%">
        <!-- 5 decor stickers in total, positioned with left/top % -->
        <div class="shadow" aria-hidden="true"></div>
        <div class="float"><div class="spin" data-spin>
          <img data-shot="honey" class="is-on" src="assets/variant-honey.webp" alt="Honey almond granola pouch" draggable="false">
          <img data-shot="cocoa" src="assets/variant-cocoa.webp" alt="Cocoa crunch granola pouch" draggable="false">
        </div></div>
      </div>
      <div class="hud hud--steps" aria-live="polite"><span class="hud__title">Flavour</span>
        <span class="hud__label" data-hud-label>Honey</span><span class="hud__bar" data-hud-bar></span>
        <span class="hud__count" data-hud-count>01 / 03</span>
        <ol class="hud__steps"><li>Honey</li><li>Cocoa</li><li>Matcha</li></ol></div>
    </div>
  </div>
</section>
```

```css
/* Brand tokens block: one palette per variant (the only place with hex values). */
@property --bg { syntax: '<color>'; inherits: true; initial-value: #efe9df; }
@property --ink { syntax: '<color>'; inherits: true; initial-value: #17130f; }
@property --accent { syntax: '<color>'; inherits: true; initial-value: #d8432a; }
#variants[data-theme="honey"] { --bg: #f2d48a; --accent: #c4701b; }   /* set from the scroll target, tweened */
#variants[data-theme="cocoa"] { --bg: #4a2a1e; --accent: #e3a05a; }
#variants[data-ink="honey"] { --ink: #3a2408; }                        /* set by show() at the peak, instant */
#variants[data-ink="cocoa"] { --ink: #fbe8d4; }
/* Component */
#variants { background: var(--bg); color: var(--ink);
  --ink-dim: color-mix(in oklab, var(--ink) 64%, transparent); --line: color-mix(in oklab, var(--ink) 16%, transparent);
  transition: --bg 1.2s var(--ease-in-out), --accent 1.2s var(--ease-in-out); }   /* not --ink: see Jebakan */
#variants .stage { touch-action: pan-y; }                             /* vertical swipes scroll the page */
/* perspective sits on the spin's PARENT: on .stage it does nothing, .spin is a grandchild */
#variants .float { position: absolute; inset: 6% 16%; perspective: 1200px; animation: float 6s ease-in-out infinite; }
@keyframes float { 50% { translate: 0 -16px; } }
/* contact shadow: a CSS ellipse under the product's baseline, never baked into the cutout */
#variants .shadow { position: absolute; left: 34%; right: 34%; bottom: 13%; height: 5%; border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in oklab, black 30%, transparent), transparent);
  animation: shadow 6s ease-in-out infinite; }
@keyframes shadow { 50% { scale: .86; opacity: .6; } }               /* shrinks while the product floats up */
#variants .spin, #variants .spin > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
#variants .spin > img:not(.is-on) { opacity: 0; }
#variants .orn { position: absolute; width: clamp(48px, 9%, 120px); }
/* reserved height (longest variant text at phone width): the picker and HUD never jump on a swap */
#variants .headline { min-height: calc(2 * var(--lh-snug) * 1em); }
#variants .explainer { min-height: calc(3 * var(--lh-body) * 1em); }
#variants .picker { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: var(--s-3); }
#variants .variant { display: grid; justify-items: center; gap: var(--s-2); min-height: 44px; padding: var(--s-2);
  border: 1px solid var(--line); border-radius: var(--radius-2); background: none; cursor: pointer;
  font: 500 var(--t-label)/1.2 var(--font-mono); letter-spacing: var(--track-label); text-transform: uppercase;
  transition: transform .5s var(--ease-spring), border-color .4s ease; }
#variants .variant img { width: 56px; height: 56px; object-fit: contain; opacity: .5; transition: opacity .4s ease; } /* 4:5 art, square box */
#variants .variant[aria-pressed="true"] { transform: translateY(-6px) scale(1.06); border-color: var(--ink); }
#variants .variant[aria-pressed="true"] img { opacity: 1; }
#variants .variant:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }   /* ink, not accent: visible on every palette */
@media (max-width: 767px) { #variants .orn:nth-of-type(n+4) { display: none; } }
```

## Inti kode

```js
import { defineSection, ease, clamp, damp, followToLambda } from './motion-core.js';
import { bindDrag } from './pointer-kit.js';
import { hud, armHint, scrollDriver, pad } from './kit.js';

const CONFIG = {
  spinPerStep: 720, blurPeak: 12,         // deg between two variants (multiple of 360: each rests at 0°); px at the swap (R01)
  follow: 8,                              // damp lambda: how tightly the spin chases the scroll position
  copyGap: 0.18,                          // ± step fraction around the swap where the copy is hidden (R01 out 0.35 s / in 0.5 s)
  decorHold: 0.05, decorSpan: 0.4,        // stickers wait in the centre ± hold, fly back out over span (R01 implode/hold/explode)
  scatter: 0.06, bounce: 1.5,             // ± spread × stage width (R01 ±80 px desktop); back.out (R01)
  lean: 12, leanFollow: followToLambda(0.05), // deg toward the cursor (ours, flat cutout; R01 orbit ±20°), ≈ 3.1/s
  parallax: 46,                           // px decor shift across the width (R01 ±23 px)
  snapDelay: 200, dragGain: 1, swipe: 50, // ms idle before snapping; stage-width drag = 1 variant; px (reduced motion only)
  decorSrc: (v, i) => `assets/decor-${v}-${i}.webp`,
};

defineSection(document.querySelector('[data-section="variants"]'), (ctx) => {
  const q = (s) => [...ctx.el.querySelectorAll(s)], stage = ctx.el.querySelector('.stage'), spin = ctx.el.querySelector('[data-spin]');
  const cards = q('[data-variant]'), shots = q('[data-shot]'), copy = q('.copy > .headline, .copy > .explainer');
  const orns = q('[data-orn]').map((el) => ({ el, bx: 0, by: 0, br: 0, cx: 0, cy: 0 }));
  const N = cards.length, driver = scrollDriver(ctx.el, { steps: N }), setHud = hud(ctx.el);
  const hint = ctx.el.querySelector('[data-hint]'); if (hint && !ctx.fine) hint.textContent = hint.dataset.hintTouch;
  const used = armHint(ctx.el, ['pointerdown', 'keydown']);
  let pos = 0, active = -1, mx = 0, lean = 0, sw = 1, sx = 0, dragging = false, lastInput = 0;

  const show = (i) => {                                  // the instant swap at the peak: image, copy, ink, sticker art, HUD
    const c = cards[i]; active = i;
    shots.forEach((s) => s.classList.toggle('is-on', s.dataset.shot === c.dataset.variant));
    cards.forEach((b) => b.setAttribute('aria-pressed', String(b === c)));
    copy[0].textContent = c.dataset.title; copy[1].textContent = c.dataset.desc;
    ctx.el.dataset.ink = c.dataset.variant;              // text colour flips here, hidden by the copy fade (no ink tween)
    orns.forEach((o, j) => {                             // stickers are in the centre now: new art, new spot, +90°
      o.el.src = CONFIG.decorSrc(c.dataset.variant, j + 1); o.br += 90;
      o.bx = (Math.random() * 2 - 1) * CONFIG.scatter * sw; o.by = (Math.random() * 2 - 1) * CONFIG.scatter * sw;
    });
    setHud(c.dataset.name, i / (N - 1), `${pad(i + 1)} / ${pad(N)}`, i);
  };
  const go = (i) => {                                    // every discrete input moves the SCROLL position
    i = Math.max(0, Math.min(N - 1, i)); lastInput = performance.now();
    if (ctx.reduced) { ctx.el.dataset.theme = cards[i].dataset.variant; show(i); } else driver.seekStep(i);
  };
  cards.forEach((b, i) => b.addEventListener('click', () => go(i)));
  const onKey = (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); go(active + k); } };
  const onMove = (e) => { const r = ctx.el.getBoundingClientRect(); mx = clamp((e.clientX - r.left) / r.width) - 0.5; };
  const onScroll = () => { lastInput = performance.now(); };
  const unbind = bindDrag(stage, {
    onStart: () => { dragging = true; sx = 0; },
    onMove: (dx, dy) => {                                // horizontal drag scrubs the scroll position 1:1
      sx += dx; lastInput = performance.now();
      if (!ctx.reduced && Math.abs(dx) > Math.abs(dy)) driver.nudge((-dx / sw / (N - 1)) * CONFIG.dragGain);
    },
    onEnd: () => { dragging = false; if (ctx.reduced && Math.abs(sx) > CONFIG.swipe) go(active + (sx < 0 ? 1 : -1)); },
  });
  ctx.el.addEventListener('keydown', onKey); if (ctx.fine) ctx.el.addEventListener('pointermove', onMove);
  addEventListener('scroll', onScroll, { passive: true });
  show(0);

  return {
    onResize() { sw = stage.clientWidth || 1; orns.forEach((o) => { // offset from each sticker to the stage centre, measured once
      o.cx = stage.clientWidth / 2 - o.el.offsetLeft - o.el.offsetWidth / 2; o.cy = stage.clientHeight / 2 - o.el.offsetTop - o.el.offsetHeight / 2;
    }); },
    update(dt) {
      const p = driver.p, goal = p * (N - 1), now = performance.now(); if (p > 0.02) used();
      const theme = cards[Math.round(goal)].dataset.variant;   // colours leave for the target before the swap (R01: on click)
      if (ctx.el.dataset.theme !== theme) ctx.el.dataset.theme = theme;
      if (!dragging && now - lastInput > CONFIG.snapDelay && p > 0 && p < 1 && Math.abs(goal - Math.round(goal)) > 0.01) {
        driver.seekStep(Math.round(goal)); lastInput = now;   // never rest halfway through a spin
      }
      pos = damp(pos, goal, CONFIG.follow, dt);
      const i = Math.min(N - 2, Math.floor(pos)), u = clamp(pos - i), d = Math.abs(u - 0.5), peak = 1 - 2 * d;
      if (Math.round(pos) !== active) show(Math.round(pos)); // swap at peak velocity, hidden by the blur
      const angle = CONFIG.spinPerStep * ease.inOutCubic(u), blur = CONFIG.blurPeak * peak * peak;
      lean = damp(lean, mx * 2 * CONFIG.lean, CONFIG.leanFollow, dt);
      spin.style.transform = `rotateY(${(angle + lean).toFixed(2)}deg)`;
      spin.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
      copy.forEach((el, j) => {                          // hidden around the swap, the explainer trails a little
        const k = ease.outCubic(clamp((d - j * 0.04) / CONFIG.copyGap));
        el.style.opacity = k.toFixed(3); el.style.transform = `translateY(${(14 * (1 - k)).toFixed(1)}px)`;
      });
      const kd = clamp((d - CONFIG.decorHold) / CONFIG.decorSpan), k = u < 0.5 ? ease.inCubic(kd) : ease.outBack(kd, CONFIG.bounce);
      orns.forEach((o) => {                              // 1 at rest, 0 in the centre at the swap
        const r = o.br + 45 * (1 - k) * (u < 0.5 ? 1 : -1), x = o.cx + (o.bx - o.cx) * k + mx * CONFIG.parallax;
        o.el.style.transform = `translate(${x.toFixed(1)}px, ${(o.cy + (o.by - o.cy) * k).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${(0.1 + 0.9 * k).toFixed(3)})`;
        o.el.style.opacity = clamp(k).toFixed(3);
      });
    },
    renderStatic() { spin.style.transform = 'none'; },    // reduced motion: not pinned, go() swaps instantly
    destroy() {
      unbind(); removeEventListener('scroll', onScroll);
      ctx.el.removeEventListener('keydown', onKey); ctx.el.removeEventListener('pointermove', onMove);
    },
  };
});
```

GSAP tidak dipakai: `power2.in/out` = `ease.inCubic/outCubic`, `back.out(s)` = `ease.outBack(t, s)` di motion-core. Semua fase dihitung dari satu `pos` yang berasal dari posisi scroll, jadi tidak ada tween bersarang yang bisa lepas sinkron, dan tidak perlu lock: klik di tengah putaran hanya mengganti tujuan scroll.

### Autoplay (opsional)

"Berputar terus" permintaan yang wajar. Pasang hanya kalau diminta, dengan aturan ini:
- Autoplay juga lewat scroll: `next()` memanggil `driver.seekStep`, jadi scrollbar tetap jujur. Karena itu ia hanya boleh berjalan saat frame sedang pinned (`0 < p < 1`); di luar itu ia akan menarik halaman.
- Jeda `every` 3,2 s setelah spin selesai, lalu varian berikutnya; setelah varian terakhir kembali ke varian pertama (masih di dalam frame pinned).
- Tombol Pause/Play yang terlihat: `<button type="button" class="autoplay" data-autoplay>Pause</button>` di pojok stage (CSS di bawah). Klik kartu, swipe, atau ←/→ memanggil `auto.stop()`: pengunjung mengambil alih.
- Jeda saat cursor di atas section atau fokus keyboard di dalamnya. Saat section tidak terlihat atau tab tersembunyi, `update()` tidak jalan, jadi jam autoplay ikut berhenti.
- `aria-live="off"` selama autoplay (kalau tidak, screen reader membacakan varian tiap siklus), kembali `polite` saat berhenti.
- Mati di reduced-motion: tombol disembunyikan, dan `renderStatic` sudah membuat `update()` tidak jalan.

```js
// Optional autoplay. Wire it inside the variants defineSection:
//   const auto = autoplay(ctx, () => driver.seekStep((active + 1) % N));
//   update(dt) { … auto.tick(dt, !(p > 0 && p < 1) || Math.abs(goal - pos) > 0.01); }   destroy() { auto.destroy(); … }
//   card click / drag / arrow key: call auto.stop() first (the visitor took over). Scrolling by hand: stop it in onScroll
//   unless the scroll came from autoplay itself (set a flag in next()).
export function autoplay(ctx, next, { every = 3.2 } = {}) {    // s of rest between spins
  const btn = ctx.el.querySelector('[data-autoplay]'), live = [...ctx.el.querySelectorAll('[aria-live]')];
  let on = !ctx.reduced, wait = 0;                             // reduced motion: never runs, no button
  const sync = () => {
    btn.hidden = ctx.reduced; btn.textContent = on ? 'Pause' : 'Play';
    live.forEach((el) => el.setAttribute('aria-live', on ? 'off' : 'polite')); // no announcement every cycle
  };
  const toggle = () => { on = !on; wait = 0; sync(); };
  btn.addEventListener('click', toggle); sync();
  return {
    tick(dt, busy) {                         // busy = not pinned or still spinning; hidden tab/section pauses for free
      const f = document.activeElement;
      const held = (ctx.fine && ctx.el.matches(':hover')) || (ctx.el.contains(f) && f !== btn); // hover / focus
      if (!on || busy || held) { wait = 0; return; }           // a full rest again once hover/focus ends
      if ((wait += dt) >= every) { wait = 0; next(); }
    },
    stop() { if (on) toggle(); },
    destroy() { btn.removeEventListener('click', toggle); },
  };
}
```

```css
#variants .autoplay { position: absolute; right: 0; bottom: 0; z-index: 1; min-height: 44px; padding: 0 var(--s-4);
  border: 1px solid var(--line); border-radius: var(--radius-2); background: var(--bg); cursor: pointer;
  font: 500 var(--t-label)/1 var(--font-mono); letter-spacing: var(--track-label); text-transform: uppercase; }
```

## Mobile, touch & reduced-motion

- Scroll adalah jalur utama di semua perangkat: scroll vertikal biasa memutar produk dan mengganti varian, lalu snap ke varian terdekat setelah `snapDelay`. Tidak ada listener `wheel` dan tidak ada `preventDefault`: halaman tidak pernah terjebak.
- Touch: tap kartu (smooth scroll ke langkahnya) atau swipe horizontal di stage (`driver.nudge`, mengikuti jari 1:1, lalu snap). `touch-action: pan-y` supaya swipe vertikal tetap menggulir halaman. R01 hanya mendengar `mousemove`. Di touch, lean idle diganti float CSS saja. Hint berganti "Scroll or swipe" (`data-hint-touch`).
- Phone: picker ada di dalam `.copy` dan `.grid` memakai `data-has-picker`, jadi stage turun ke 40svh dan copy + picker + stage + HUD tetap muat satu frame sticky (cek di 390×844: frame `overflow: hidden` memotong apa pun yang lebih). 3 stiker tetap tampil (R01 menyembunyikan semuanya ≤ 860 px, padahal ledakan stiker itu yang membuat pergantian varian terasa di layar kecil). Pakai `svh`, bukan `100vh` (R01 bisa tertutup address bar iOS).
- Reduced-motion: starter membatalkan pin (tinggi auto), `update()` tidak jalan; tidak ada spin, blur, parallax, stiker terbang, atau autoplay. Klik, ←/→, dan swipe > `swipe` px langsung mengganti gambar, copy, stiker, dan warna lewat `show()` (starter mematikan transition, jadi warnanya juga instan). R01 tetap memutar 720° karena GSAP tidak mengecek preferensi ini.
- Keyboard: kartu adalah `<button>` dengan `aria-pressed`, plus ←/→ saat fokus di dalam section (`seekStep` ke varian sebelah). Headline `aria-live="polite"` membacakan varian baru.
- `defineSection` menghentikan loop saat section tidak terlihat (loop R01 jalan terus).

## Jebakan

- **Lock dilepas terlalu cepat (bug R01).** `isSwitching` dilepas saat stiker selesai (1,7 s), padahal spin baru selesai di 2,1 s. Klik di jendela itu memulai spin baru selagi spin lama masih menulis sudut. Di sini tidak ada jam per klik: semua fase dihitung dari posisi scroll, jadi tidak ada lock yang bisa bocor.
- **Input dengan state sendiri.** Kalau klik/swipe menjalankan tween sendiri lagi (seperti R01), scroll berikutnya melompat balik ke varian lama. Semua input harus `seekStep`/`nudge`.
- **Berhenti di tengah putaran.** Tanpa snap, scroll yang berhenti di `u = 0,5` meninggalkan produk miring dan blur. Snap `seekStep` setelah `snapDelay`, hanya saat `0 < p < 1` (kalau tidak, halaman ditarik balik saat pengunjung sudah lewat section).
- **Klik melompati beberapa varian.** `seekStep` dari varian 1 ke 3 men-scroll melewati varian 2, jadi pouch berputar dua kali dan varian 2 sempat tampil. Itu jujur terhadap scrollbar; kalau terasa ramai, turunkan `spinPerStep` ke 360.
- **Swap ke frame kosong.** R01 tidak mengecek `viewer.loaded`, jadi klik sebelum GLB selesai dimuat membuat pouch hilang sesaat. Lite: semua gambar varian ada di DOM tanpa `loading="lazy"`, jadi sudah dimuat sebelum section dipin. Standard: `ready(id)`; kalau belum siap, tahan `show()`.
- **Teks tidak sinkron dengan puncak.** Komentar kode R01 bilang copy berganti "di puncak spin", tapi angkanya 0,35 s vs 0,6 s. Di sini copy tersembunyi simetris di sekitar puncak (`copyGap`).
- **`camera-controls` + rAF yang menulis `cameraOrbit` tiap frame.** Drag user langsung ditimpa (disimpulkan dari kode R01). Pilih satu: hapus `camera-controls`, atau berhenti menulis orbit saat user drag.
- **Kurva spin bukan ease-in-out terhadap scroll.** Dengan linear, kecepatan putar sama di semua titik dan swap terlihat; `inOutCubic(u)` membuat kecepatan tertinggi jatuh tepat di `u = 0,5`, titik swap.
- **Model berat.** ±450k tris per pouch, total 14,2 MB di-preload semua (R01). Decimate ke ≤ 50k tris, ≤ 1,5 MB, dan di mobile pakai Lite.
- **Layout read per frame.** R01 memanggil `getBoundingClientRect()` 5× per frame untuk ornamen. Ukur di `onResize`.
- **Turunan warna tidak ikut berubah.** `--ink-dim` dan `--line` di starter dihitung di `:root`, jadi tetap memakai ink lama kalau `--ink` di-override di section. Deklarasikan ulang di section (sudah ada di CSS di atas).
- **Ink di-tween antara palet terang dan gelap.** Di tengah tween 1,2 s (honey → cocoa), `--ink` dan `--bg` melewati warna yang hampir sama dan teks hilang. Tween hanya `--bg`/`--accent` dan ganti `--ink` instan di puncak swap (`data-ink` di `show()`, seperti kode di atas), atau jaga semua varian di sisi terang/gelap yang sama.
- **`perspective` di `.stage` tidak berefek.** `perspective` hanya berlaku untuk anak langsung, sedangkan `.spin` cucu `.stage`. Taruh di `.float` (induk `.spin`), seperti CSS di atas.
- **Drag gambar native mematikan swipe.** Stage isinya `<img>` semua; drag mouse memulai drag gambar bawaan browser → `pointercancel`. Starter sudah mencegahnya (`style.css` + `bindDrag`); tetap pasang `draggable="false"` di gambar stage.
- **Layout meloncat saat copy berganti.** Headline/explainer varian yang beda panjang mendorong picker dan HUD. `min-height` dalam baris sudah di CSS; hitung dari teks varian terpanjang di lebar phone (`layout-system.md` §1).
- **Cutout varian tidak sejajar.** Beda posisi atau ukuran objek antar varian membuat swap terlihat meloncat walau tertutup blur. Generate dengan image2image dari varian 1 dan cek bertumpuk.
