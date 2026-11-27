# `variant-spin-swap` — produk berputar, berganti varian di puncak putaran

| | |
| --- | --- |
| **Referensi** | R01 — Bowld ([dribbble-shot.elx.onl/bowld-hero](https://dribbble-shot.elx.onl/bowld-hero/)) · hero, klik kartu flavor → pouch berputar + blur, swap di puncak, warna/copy/stiker ikut ganti |
| **Menjelaskan** | variasi produk: rasa, warna, edisi ("satu produk, beberapa pilihan") |
| **Cocok untuk** | granola/snack pouch per rasa, minuman kaleng, sambal botol, colorway sneaker, skincare per jenis kulit, kopi per origin |
| **Template layout** | `split` (copy + pemilih varian kiri, produk di stage kanan) |
| **Trigger** | klik/tap kartu varian · tombol ←/→ · swipe horizontal di stage |
| **Teknik default** | Lite — cutout 2D (`variant-set`) diputar `rotateY` + `filter: blur`, tanpa model-viewer |

## Story contract

- Granola: "Interaksi ini menunjukkan **tiga rasa granola dalam satu kemasan** dengan cara **klik rasa, pouch berputar dan berganti di puncak putaran, halaman ikut berganti warna**; penonton belajar **ada tiga rasa dan bahan utama masing-masing**."
- Sneaker: "Interaksi ini menunjukkan **empat colorway satu model sepatu** dengan cara **swipe, sepatu berputar lalu muncul dengan warna baru**; penonton belajar **semua pilihan warna tanpa pindah halaman**."

```
eyebrow:   Fig. 02 — Three flavours
headline:  Honey almond, slow-roasted      (berganti per varian)
explainer: Tap a flavour to spin the pouch. This one: oats, almonds and wildflower honey.
hint:      Pick a flavour   (touch: Tap or swipe)
hud:       Honey · ▬▬──── · 01 / 03
```

Explainer ikut berganti per varian (seperti R01), tapi kalimat pertamanya selalu instruksi yang sama. Kalimat kedua berisi fakta varian.

## Anatomi

1. Layer belakang: warna section (`--bg`, `--accent`) yang di-tween per varian lewat CSS `@property`, sehingga tombol dan HUD ikut berubah. `--ink` berganti instan di puncak (lihat Jebakan).
2. Stiker dekorasi (5 `cutout`) tersebar di stage, bergeser sedikit mengikuti cursor (parallax satu layer).
3. Produk: bayangan kontak `.shadow` (elips CSS di bawah produk) + wrapper `.float` (naik-turun 16 px tiap 6 s, memegang `perspective`) → `.spin` (rotateY + blur) → N gambar varian bertumpuk, hanya satu `.is-on`.
4. Copy kiri: eyebrow tetap, headline + explainer berganti (tingginya dipesan, jadi picker tidak meloncat), di bawahnya baris kartu varian (thumbnail + nama).
5. Klik → satu jam untuk semua layer (t = 0 saat klik): fase A spin + blur naik 0,6 s → **swap instan di puncak** → fase B melambat dengan overshoot 1,5 s. Bersamaan: warna 1,2 s, copy keluar lalu masuk, stiker implode → ganti gambar → explode.
6. HUD: nama varian · bar posisi varian · counter. Input dikunci sampai tween terpanjang selesai.

## Angka dari referensi → CONFIG

| Parameter | Default (R01) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `peakAt` (fase A) | 0,6 s `power2.in`, spin 0 → 360° | 0,4–0,8 s | harus ease-in supaya kecepatan tertinggi jatuh di titik swap |
| `settle` (fase B) | 1,5 s `back.out(0.7)`, 360 → 720° | 1,0–1,8 s | `overshoot` 0,4–1,2 |
| `spinTotal` | 720° | 360 atau 720 | harus kelipatan 360: reset ke 0° di akhir hanya mulus kalau begitu. R01 sendiri menyebut 360° cukup untuk brand yang kalem |
| `blurPeak` | 12 px | 8–16 px | di bawah 8 px potongannya mulai terlihat (rekomendasi kita) |
| Tween warna | 1,2 s `power2.inOut` (`--bg --surface --ink --accent`) | 0,8–1,4 s | `transition` + `var(--ease-in-out)` = power2.inOut. Di sini `--ink` tidak di-tween, ganti instan di puncak (Jebakan) |
| `copyOut` | 0,35 s `power2.in`, y 14 px, mulai t = 0 | 0,25–0,4 s | R01 mengganti teks di 0,35 s padahal puncak di 0,6 s. Di sini out berakhir tepat di `peakAt` |
| `copyIn` | 0,5 s `power2.out`, stagger 0,08 s | 0,4–0,6 s | mulai di puncak |
| `decor` / `scatter` | implode 0,5 s `power2.in` → tahan 0,3 s → explode 0,9 s `back.out(1.5)`, tersebar ±80 px acak (desktop R01) | scatter 0,03–0,09 × lebar stage | ke pusat stage, scale 0,1, +45°, opacity 0; lalu keluar lagi, total +90°. Di sini pecahan lebar stage (0,06), karena px tetap membuat stiker berdesakan di phone |
| Lock | dilepas di 1,7 s (akhir stiker, bug) | = tween terpanjang (2,1 s) | kode memakai `max(...)` semua durasi |
| `lean` | theta ±20° (orbit kamera model), lerp 0,05 | 8–14° untuk cutout datar | angka cutout rekomendasi kita; `followToLambda(0.05)` ≈ 3,1/s |
| `parallax` | FG ±23 px, BG ∓12 px, sprig ∓6 px | | kode memakai satu layer (FG) |
| Float idle | 16 px / 6 s `ease-in-out` | 8–16 px | CSS keyframe di `.float` |
| Kartu aktif | `translateY(-6px) scale(1.06)` 0,5 s `cubic-bezier(.34,1.56,.64,1)`, opacity 0,5 → 1 0,4 s | | sama persis dengan `--ease-spring` |
| `perspective` / `swipe` | — (R01 memakai model dan tanpa touch) | 900–1400 px / 40–80 px | 1200 px dan 50 px rekomendasi kita. `perspective` di `.float`, induk langsung `.spin` |
| Model (Standard) | 3,08–6,59 MB, ±450k tris, Draco + WebP, total 14,2 MB | ≤ 1,5 MB, ≤ 50k tris | target dari R01 |
| Kamera (Standard) | `0deg 84deg 150%`, phi 84° ± 9° (`mouseY × 18`), exposure 1,15, `environment-image neutral`, shadow 1,1 / softness 0,9 | | hanya model 3D |

## Tangga teknik

- **Lite (default)** — `variant-set` cutout WebP bertumpuk dalam satu wrapper; wrapper diputar `rotateY` dengan `perspective` dan di-blur. Tanpa WebGL, aset selesai dalam satu sesi image2image. Kelemahannya, objek datar menipis di 90° dan tercermin di 90–270°. Blur di fase cepat menutupinya. Kalau perlu, tambah gambar sisi belakang dengan `backface-visibility: hidden`.
- **Standard** — model-viewer 4.0.0 (versi R01) + satu GLB per varian. Semua viewer ter-mount dan ditumpuk, preload berantai, satu sudut kamera ditulis ke semua viewer (snippet di bawah). Pakai hanya kalau brand sudah punya GLB ringan.
- **Rich** — Three.js 0.160.0 (import map starter), satu renderer, semua varian sebagai mesh di scene yang sama. Transisi bisa memakai shader (dissolve/noise) selain blur, stiker jadi sprite 3D. Hanya untuk L5.

Standard memakai jam dan koreografi yang sama dengan Inti kode. Bedanya, sudut ditulis ke kamera model, bukan ke `rotateY`:

```js
// Standard rung: the same clock drives model-viewer's camera instead of a CSS rotateY.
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
| 1 Faithful | Klik kartu, spin 720°, blur 12 px, swap di 0,6 s, `back.out(0.7)` 1,5 s, warna 1,2 s, copy dan 5 stiker implode/explode seperti R01. Pouch diganti produk brand. |
| 2 Refined | Lock dilepas di 2,1 s, teks berganti tepat di puncak, gambar di-`decode()` sebelum spin, swipe + ←/→, reduced-motion swap instan, loop berhenti off-screen, 3 stiker tetap tampil di phone. |
| 3 Adapted | Produk berdiri di atas permukaan brand (meja batu, kain linen) dengan bayangan kontak terpisah: elemen `.shadow` di CSS (elips `radial-gradient` di bawah produk), bukan bayangan yang di-bake di cutout (prompt tetap "no shadow" dan latar tetap di-key). Di puncak blur muncul satu detail bahan varian (serpih cokelat, daun matcha) yang ikut explode. HUD menamai varian dengan bahasa brand. |
| 4 Remix | Warna varian menguasai seluruh halaman (`data-theme` di `<html>`). Atau gabung dengan `object-shelf`: pilih toples dari rak mini, toples terbang ke stage lalu spin-swap. Atau dengan `cursor-gaze-video`: produk di-scrub cursor saat idle, spin saat ganti varian. |
| 5 Experimental | User yang membuat kecepatannya: lempar produk ke samping (`bindDrag` velocity), kecepatan spin = kecepatan lemparan, dan swap terjadi di puncak kecepatan lemparan itu. Atau transisi dissolve shader di Three.js menggantikan blur. |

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
<section class="section" id="variants" data-section="variants" data-theme="honey" data-ink="honey" aria-labelledby="variants-title">
  <div class="grid" data-layout="split" data-has-picker>
    <div class="copy">
      <p class="eyebrow">Fig. 02 — Three flavours</p>
      <h2 id="variants-title" class="headline" aria-live="polite">Honey almond, slow-roasted</h2>
      <p class="explainer">Tap a flavour to spin the pouch. This one: oats, almonds and wildflower honey.</p>
      <div class="picker" role="group" aria-label="Flavours">
        <button type="button" class="variant" data-variant="honey" data-name="Honey" aria-pressed="true" data-title="Honey almond, slow-roasted"
          data-desc="Tap a flavour to spin the pouch. This one: oats, almonds and wildflower honey."><img src="assets/variant-honey.webp" alt="" width="56" height="56">Honey</button>
        <button type="button" class="variant" data-variant="cocoa" data-name="Cocoa" aria-pressed="false" data-title="Cocoa crunch, double dark"
          data-desc="Tap a flavour to spin the pouch. This one: cacao nibs and dark chocolate."><img src="assets/variant-cocoa.webp" alt="" width="56" height="56">Cocoa</button>
        <!-- one button per variant -->
      </div>
      <span class="hint" data-hint>Pick a flavour</span>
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
    <div class="hud" aria-live="polite"><span class="hud__label" data-hud-label>Honey</span>
      <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>01 / 03</span></div>
  </div>
</section>
```

```css
/* Brand tokens block: one palette per variant (the only place with hex values). */
@property --bg { syntax: '<color>'; inherits: true; initial-value: #efe9df; }
@property --ink { syntax: '<color>'; inherits: true; initial-value: #17130f; }
@property --accent { syntax: '<color>'; inherits: true; initial-value: #d8432a; }
#variants[data-theme="honey"] { --bg: #f2d48a; --accent: #c4701b; }   /* set on click, tweened */
#variants[data-theme="cocoa"] { --bg: #4a2a1e; --accent: #e3a05a; }
#variants[data-ink="honey"] { --ink: #3a2408; }                        /* set by show() at the peak, instant */
#variants[data-ink="cocoa"] { --ink: #fbe8d4; }
/* Component */
#variants { background: var(--bg); color: var(--ink);
  --ink-dim: color-mix(in oklab, var(--ink) 64%, transparent); --line: color-mix(in oklab, var(--ink) 16%, transparent);
  transition: --bg 1.2s var(--ease-in-out), --accent 1.2s var(--ease-in-out); }   /* not --ink: see Jebakan */
#variants .stage { touch-action: pan-y; }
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
import { hud, armHint, pad } from './kit.js';

const CONFIG = {
  peakAt: 0.6, settle: 1.5, overshoot: 0.7,  // s phase A (power2.in) → swap → s phase B, back.out(0.7) (R01)
  spinTotal: 720, blurPeak: 12,              // deg over both phases: 360 or 720 only (multiple of 360, see reset); px at the swap (R01)
  copyOut: 0.35, copyIn: [0.5, 0.08],        // s out, ending AT the peak (R01 ended at 0.35 s); s in + stagger (R01)
  decor: [0.5, 0.3, 0.9], scatter: 0.06, bounce: 1.5, // s implode / hold / explode (R01); ± spread × stage width (R01 ±80 px desktop); back.out (R01)
  lean: 12, follow: followToLambda(0.05),    // deg toward the cursor (ours, flat cutout; R01 orbit ±20°), ≈ 3.1/s (R01 lerp 0.05)
  parallax: 46, swipe: 50,                   // px decor shift across the width (R01 ±23px); px swipe to switch (ours)
  decorSrc: (v, i) => `assets/decor-${v}-${i}.webp`,
};

defineSection(document.querySelector('[data-section="variants"]'), (ctx) => {
  const q = (s) => [...ctx.el.querySelectorAll(s)], stage = ctx.el.querySelector('.stage'), spin = ctx.el.querySelector('[data-spin]');
  const cards = q('[data-variant]'), shots = q('[data-shot]'), copy = q('.copy > .headline, .copy > .explainer');
  const orns = q('[data-orn]').map((el) => ({ el, bx: 0, by: 0, br: 0, cx: 0, cy: 0, done: true }));
  const setHud = hud(ctx.el), total = Math.max(CONFIG.peakAt + CONFIG.settle, CONFIG.decor.reduce((a, b) => a + b));
  let active = 0, next = 0, t = -1, mx = 0, lean = 0, sx = 0, sw = 1; armHint(ctx.el, ['pointerdown', 'keydown']);

  const show = (i) => {                                    // the instant swap: image, copy, pressed state, HUD
    const c = cards[i];
    shots.forEach((s) => s.classList.toggle('is-on', s.dataset.shot === c.dataset.variant));
    cards.forEach((b) => b.setAttribute('aria-pressed', String(b === c)));
    copy[0].textContent = c.dataset.title; copy[1].textContent = c.dataset.desc;
    ctx.el.dataset.ink = c.dataset.variant;                // text colour flips here, hidden by the copy fade (no ink tween)
    setHud(c.dataset.name, (i + 1) / cards.length, `${pad(i + 1)} / ${pad(cards.length)}`);
  };
  const select = (i) => {
    i = (i + cards.length) % cards.length; if (t >= 0 || i === active) return;   // locked until the LONGEST tween ends (R01: 1.7 s)
    const img = shots.find((s) => s.dataset.shot === cards[i].dataset.variant);
    if (!img.complete) { img.decode().then(() => select(i), () => {}); return; }   // never swap into an empty frame
    ctx.el.dataset.theme = cards[i].dataset.variant;       // CSS @property transition runs the 1.2 s colour tween
    if (ctx.reduced) { active = i; show(i); orns.forEach((o, j) => { o.el.src = CONFIG.decorSrc(cards[i].dataset.variant, j + 1); }); return; }
    next = i; t = 0; orns.forEach((o) => { o.done = false; });
  };
  cards.forEach((b, i) => b.addEventListener('click', () => select(i)));
  const onKey = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') select(active + (e.key === 'ArrowRight' ? 1 : -1)); };
  const onMove = (e) => { const r = ctx.el.getBoundingClientRect(); mx = clamp((e.clientX - r.left) / r.width) - 0.5; };
  const unbind = bindDrag(stage, { onStart: () => { sx = 0; }, onMove: (dx) => { sx += dx; },
    onEnd: () => { if (Math.abs(sx) > CONFIG.swipe) select(active + (sx < 0 ? 1 : -1)); } });
  ctx.el.addEventListener('keydown', onKey); if (ctx.fine) ctx.el.addEventListener('pointermove', onMove);
  const decor = (o, i) => {                                // implode → swap art → explode; k = 1 at rest, 0 in the centre
    const [im, hold, ex] = CONFIG.decor;
    if (t >= im && !o.done) {                              // hidden in the centre: new art, new resting spot, +90° in total
      o.done = true; o.el.src = CONFIG.decorSrc(cards[next].dataset.variant, i + 1); o.br += 90;
      o.bx = (Math.random() * 2 - 1) * CONFIG.scatter * sw; o.by = (Math.random() * 2 - 1) * CONFIG.scatter * sw;
    }
    const k = t < 0 ? 1 : t < im ? 1 - ease.inCubic(t / im) : ease.outBack(clamp((t - im - hold) / ex), CONFIG.bounce);
    const r = o.br + 45 * (1 - k) * (t >= 0 && t < im ? 1 : -1), x = o.cx + (o.bx - o.cx) * k + mx * CONFIG.parallax;
    o.el.style.transform = `translate(${x.toFixed(1)}px, ${(o.cy + (o.by - o.cy) * k).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${(0.1 + 0.9 * k).toFixed(3)})`;
    o.el.style.opacity = clamp(k).toFixed(3);
  };
  show(active);

  return {
    onResize() { sw = stage.clientWidth; orns.forEach((o) => { // stage width + offset from each sticker to the centre, measured once
      o.cx = stage.clientWidth / 2 - o.el.offsetLeft - o.el.offsetWidth / 2; o.cy = stage.clientHeight / 2 - o.el.offsetTop - o.el.offsetHeight / 2;
    }); },
    update(dt) {
      lean = damp(lean, mx * 2 * CONFIG.lean, CONFIG.follow, dt);
      let angle = 0, blur = 0;
      if (t >= 0) {
        const A = CONFIG.peakAt, half = CONFIG.spinTotal / 2, was = t; t += dt;
        if (t < A) { const k = ease.inCubic(t / A); angle = half * k; blur = CONFIG.blurPeak * k; } else {
          if (was < A) { active = next; show(active); }   // swap at peak velocity, hidden by the blur
          const k = ease.outBack(clamp((t - A) / CONFIG.settle), CONFIG.overshoot);
          angle = half * (1 + k); blur = Math.max(0, CONFIG.blurPeak * (1 - k));
        }
        copy.forEach((el, i) => {                          // out before the peak, in after it with a stagger
          const k = t < A ? 1 - ease.inCubic(clamp((t - A + CONFIG.copyOut) / CONFIG.copyOut))
            : ease.outCubic(clamp((t - A - i * CONFIG.copyIn[1]) / CONFIG.copyIn[0]));
          el.style.opacity = k.toFixed(3); el.style.transform = `translateY(${(14 * (1 - k)).toFixed(1)}px)`;
        });
        if (t >= total) t = -1;                            // spinTotal ≡ 0° (multiple of 360): dropping back to 0 does not jump
      }
      orns.forEach(decor);
      spin.style.transform = `rotateY(${(angle + lean).toFixed(2)}deg)`;
      spin.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
    },
    renderStatic() { spin.style.transform = 'none'; },      // reduced motion: select() swaps instantly
    destroy() { unbind(); ctx.el.removeEventListener('keydown', onKey); ctx.el.removeEventListener('pointermove', onMove); },
  };
});
```

GSAP tidak dipakai: `power2.in/out` = `ease.inCubic/outCubic`, `back.out(s)` = `ease.outBack(t, s)` di motion-core. Semua fase dihitung dari satu `t` berbasis `dt`, jadi tidak ada tween bersarang yang bisa lepas sinkron.

### Autoplay (opsional)

"Berputar terus" permintaan yang wajar. Pasang hanya kalau diminta, dengan aturan ini:
- Jeda `every` 3,2 s setelah spin selesai, lalu varian berikutnya.
- Tombol Pause/Play yang terlihat: `<button type="button" class="autoplay" data-autoplay>Pause</button>` di pojok stage (CSS di bawah). Klik kartu, swipe, atau ←/→ memanggil `auto.stop()`: pengunjung mengambil alih.
- Jeda saat cursor di atas section atau fokus keyboard di dalamnya. Saat section tidak terlihat atau tab tersembunyi, `update()` tidak jalan, jadi jam autoplay ikut berhenti.
- `aria-live="off"` selama autoplay (kalau tidak, screen reader membacakan varian tiap siklus), kembali `polite` saat berhenti.
- Mati di reduced-motion: tombol disembunyikan, dan `renderStatic` sudah membuat `update()` tidak jalan.

```js
// Optional autoplay. Wire it inside the variants defineSection:
//   const auto = autoplay(ctx, () => select(active + 1));
//   update(dt) { auto.tick(dt, t >= 0); … }   destroy() { auto.destroy(); … }
//   card click / swipe / arrow key: call auto.stop() first (the visitor took over)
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
    tick(dt, spinning) {                     // update() runs only on screen + tab visible: hidden pauses for free
      const f = document.activeElement;
      const held = (ctx.fine && ctx.el.matches(':hover')) || (ctx.el.contains(f) && f !== btn); // hover / focus
      if (!on || spinning || held) { wait = 0; return; }       // a full rest again once hover/focus ends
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

- Touch: tap kartu atau swipe horizontal di stage (`touch-action: pan-y` supaya scroll vertikal tetap jalan). R01 hanya mendengar `mousemove`. Di touch, lean idle diganti float CSS saja.
- Phone: picker ada di dalam `.copy` dan `.grid` memakai `data-has-picker`, jadi stage turun ke 40svh dan copy + picker + stage + HUD tetap muat satu layar. 3 stiker tetap tampil (R01 menyembunyikan semuanya ≤ 860 px, padahal ledakan stiker itu yang membuat pergantian varian terasa di layar kecil). Pakai `svh`, bukan `100vh` (R01 bisa tertutup address bar iOS).
- Reduced-motion: tidak ada spin, blur, parallax, stiker terbang, atau autoplay. Klik langsung mengganti gambar, copy, stiker, dan warna (starter mematikan transition, jadi warnanya juga instan). R01 tetap memutar 720° karena GSAP tidak mengecek preferensi ini.
- Keyboard: kartu adalah `<button>` dengan `aria-pressed`, plus ←/→ saat fokus di dalam section. Headline `aria-live="polite"` membacakan varian baru.
- `defineSection` menghentikan loop saat section tidak terlihat (loop R01 jalan terus).

## Jebakan

- **Lock dilepas terlalu cepat (bug R01).** `isSwitching` dilepas saat stiker selesai (1,7 s), padahal spin baru selesai di 2,1 s. Klik di jendela itu memulai spin baru selagi spin lama masih menulis sudut. Lepas lock di akhir tween **terpanjang**.
- **Swap ke frame kosong.** R01 tidak mengecek `viewer.loaded`, jadi klik sebelum GLB selesai dimuat membuat pouch hilang sesaat. Lite: `img.decode()` dulu. Standard: `ready(id)` sebelum mulai.
- **Teks tidak sinkron dengan puncak.** Komentar kode R01 bilang copy berganti "di puncak spin", tapi angkanya 0,35 s vs 0,6 s. Hitung copy out mundur dari `peakAt`.
- **`camera-controls` + rAF yang menulis `cameraOrbit` tiap frame.** Drag user langsung ditimpa (disimpulkan dari kode R01). Pilih satu: hapus `camera-controls`, atau berhenti menulis orbit saat user drag.
- **Easing fase A bukan ease-in.** Dengan linear atau ease-out, kecepatan tertinggi tidak jatuh di titik swap dan pergantiannya terlihat.
- **Model berat.** ±450k tris per pouch, total 14,2 MB di-preload semua (R01). Decimate ke ≤ 50k tris, ≤ 1,5 MB, dan di mobile pakai Lite.
- **Layout read per frame.** R01 memanggil `getBoundingClientRect()` 5× per frame untuk ornamen. Ukur di `onResize`.
- **Turunan warna tidak ikut berubah.** `--ink-dim` dan `--line` di starter dihitung di `:root`, jadi tetap memakai ink lama kalau `--ink` di-override di section. Deklarasikan ulang di section (sudah ada di CSS di atas).
- **Ink di-tween antara palet terang dan gelap.** Di tengah tween 1,2 s (honey → cocoa), `--ink` dan `--bg` melewati warna yang hampir sama dan teks hilang. Tween hanya `--bg`/`--accent` dan ganti `--ink` instan di puncak swap (`data-ink` di `show()`, seperti kode di atas), atau jaga semua varian di sisi terang/gelap yang sama.
- **`perspective` di `.stage` tidak berefek.** `perspective` hanya berlaku untuk anak langsung, sedangkan `.spin` cucu `.stage`. Taruh di `.float` (induk `.spin`), seperti CSS di atas.
- **Drag gambar native mematikan swipe.** Stage isinya `<img>` semua; drag mouse memulai drag gambar bawaan browser → `pointercancel`. Starter sudah mencegahnya (`style.css` + `bindDrag`); tetap pasang `draggable="false"` di gambar stage.
- **Layout meloncat saat copy berganti.** Headline/explainer varian yang beda panjang mendorong picker dan HUD. `min-height` dalam baris sudah di CSS; hitung dari teks varian terpanjang di lebar phone (`layout-system.md` §1).
- **Cutout varian tidak sejajar.** Beda posisi atau ukuran objek antar varian membuat swap terlihat meloncat walau tertutup blur. Generate dengan image2image dari varian 1 dan cek bertumpuk.
