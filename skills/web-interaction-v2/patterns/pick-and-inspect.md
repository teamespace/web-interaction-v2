# `pick-and-inspect` — pilih satu bagian, bagian itu terangkat, panel menjelaskan

| | |
| --- | --- |
| **Referensi** | R05 — Dental Enamel ([trycloudflare tunnel, es-saas-dental-enamel](https://per-celebrate-continue-housewares.trycloudflare.com/es-saas-dental-enamel/)) · section 2 "Fig. 1 · the typodont": klik gigi satu per satu |
| **Menjelaskan** | anatomi / bagian-bagian: "benda ini terdiri dari apa, dan apa cerita tiap bagian" |
| **Cocok untuk** | klinik gigi (odontogram), sepeda atau sneaker (komponen), mesin kopi (modul), denah kursi bioskop/pesawat, menu degustasi (tiap hidangan), modul produk SaaS |
| **Template layout** | `panel` di dalam section pinned (stage kiri 1–8, panel detail kanan 9–12, HUD langkah di bawah stage) |
| **Trigger** | scroll (pinned: tiap langkah scroll mengangkat bagian berikutnya) · klik / tap · panah keyboard (roving), ketiganya menggeser posisi scroll |
| **Teknik default** | Standard — `cutout` realistis per jenis bagian (generate) ditata prosedural di SVG; salinan terangkat dengan spring JS, socket di tempat asal |

## Story contract

- Klinik gigi: "Interaksi ini menunjukkan **riwayat tiap gigi** dengan cara **scroll menyusuri lengkung gigi satu per satu (atau tap satu gigi), gigi terangkat dan rekamnya terbuka**; penonton belajar **gigi mana yang perlu dirawat**."
- Sepeda: "Interaksi ini menunjukkan **12 komponen rangka** dengan cara **scroll mengangkat komponen satu per satu dari siluet (atau klik langsung), panel menyebut bahan & beratnya**; penonton belajar **kenapa sepeda ini 6,8 kg**."

```
eyebrow:   Fig. 02 — The chart
headline:  Every tooth keeps a history
explainer: Scroll to walk the arch tooth by tooth, or tap one. It lifts out and its record opens beside it.
hint:      Scroll or tap a tooth
hud:       Tooth · Lower molar · 05 / 06 teeth   + langkah: 01 Upper molar · 02 Upper canine · … (nama tiap perhentian)
```

## Anatomi

Urutan yang dilihat penonton (section pinned, `--scroll-length` dihitung dari jumlah perhentian):

1. Section menempel. Section 25% terlihat → semua item "pop" dari `scale(0)` berurutan (32 ms per item). Perhentian pertama sudah terangkat, salinannya fade in setelah gelombang pop (delay 1.1 s).
2. **Scroll** menyusuri `tour` (default: semua bagian dalam urutan data; gigi: baris atas kiri → kanan lalu baris bawah kanan → kiri, satu putaran lengkung). Tiap langkah scroll (≈ 70vh): bagian sebelumnya kembali ke tempatnya, bagian berikutnya **terangkat** (geser −2.6 sepanjang normal lokal + scale 1.3, spring sedikit overshoot), tempat asalnya jadi **socket** gelap, panel kanan crossfade ke rekam bagian itu.
3. **Klik / tap / panah** memilih bagian mana pun langsung, lalu halaman meluncur (`seekStep`) ke perhentian bagian itu, jadi scroll berikutnya melanjutkan dari sana. Bagian di luar `tour` tetap bisa dipilih; ia bertahan sampai scroll pindah perhentian.
4. Hover (pointer halus) → ring tipis. Tidak ada tooltip.
5. HUD `hud--steps`: judul "Tooth", nama bagian sekarang, `05 / 06 teeth`, dan daftar nama perhentian (yang aktif menyala, yang lewat setengah menyala). Setelah perhentian terakhir pin lepas.

Layer SVG (belakang → depan): path panduan baris (tidak terlihat) → item (`g.part` → transform → `g.pop` → body / socket / hit) → `g.lifted` (salinan, `pointer-events: none`) → label nomor. Di luar SVG: panel, live region `sr-only`, HUD.

## Angka dari referensi → CONFIG

| Parameter | Default (R05) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| layout baris | `viewBox -37 -9 74 130`; 2 kurva power `y = H·(x/W)^p`, p 2.3–2.4, 600 sampel, item per arc-length | path SVG apa pun | di sini: `getTotalLength` + `getPointAtLength` pada path panduan |
| lebar item | `[8.6, 6.6, 7.6, 7, 6.6, 10.2, 9.2, 8.6]` (insisif → molar 3), kedalaman `[7, 6.2, 8, 9, 9, 11, 10.8, 10]` | relatif | diskalakan supaya mengisi baris |
| `gap` | 0.35 unit | 0.2–0.8 | |
| bentuk | 4 jenis path; rounded rect radius `min(w, d) × 0.55` (premolar) / `× 0.38` (molar) | | `shape()` di kode = rounded rect generik |
| `lift` | `translateY(−2.6) scale(1.3)` | −1.5…−4 / 1.15–1.4 | arah = keluar dari baris |
| durasi lift | 550 ms `cubic-bezier(.34,1.56,.64,1)` | | `spring` 170 / 15 (rekomendasi): ζ 0.58, overshoot ±11%, settle ±0.53 s |
| entrance | IO threshold 0.25 sekali → pop `scale(0)` → 1, 550 ms, stagger 32 ms, `--spring`; salinan fade 300 ms, delay 1.1 s | stagger 20–40 ms, threshold 0.2–0.4 | total ≈ 1.54 s untuk 32 item; `--ease-spring` starter = kurva yang sama |
| `hitPad` | stroke transparan 1.6 unit; hover ring opacity 0.35, instan | ≥ 1.6 | ditambah tap "item terdekat" (lihat Mobile) |
| socket | fill `#6e1f2e` opacity 0.42 | 0.3–0.5 | token: `color-mix(--accent, --ink)` |
| label | jarak 3.4 unit (biasa) / 6.2 (terpilih), font 2.25 → 2.8 unit | | hanya label item terpilih yang tampil (aturan maks 4 label) |
| bayangan "clay" | rest: offset 0.7 / 0.9; lifted: blur 1.6, offset 1.8 / 3.2, flood opacity 0.34, region −80% / 260% | | blur rest tidak tercatat di R05; 0.6 = rekomendasi |
| panel | swap instan, sticky `top: 24px`, grid `1.08fr / 1fr`, 1 kolom ≤ 980 px | crossfade 150–200 ms | crossfade = saran catatan R05. Desktop: panel boleh `grid-row: 1 / span 3` (kolom kanan dari copy sampai HUD), stage diperpendek supaya copy + stage + HUD muat di kiri. < 1200 px: panel jadi satu baris ringkas di bawah stage |
| `liveDelay` | — (R05 membacakan tiap langkah panah) | 200–400 ms | rekomendasi 250 ms |
| `minTap` | — (R05 gagal: insisif bawah ±27 px di HP) | ≥ 44 px | |
| `tour` | — (R05 hanya klik) | 4–10 perhentian | id bagian yang disusuri scroll; `null` = semua. Odontogram 32 gigi: pilih 6–8 gigi yang membawa cerita, sisanya tetap bisa diklik |
| `--scroll-length` | — | 60–100vh per perhentian | rumus: `100vh + (perhentian − 1) × 70vh` (6 → 450vh). JS menyetelnya dari `tour`, nilai di markup hanya fallback |
| `settle` | — | 0.8–1.5 s | rekomendasi 1.2 s: setelah klik, langkah scroll di tengah luncuran diabaikan supaya panel tidak berkedip melewati bagian di antaranya |

## Tangga teknik

- **Lite** — tanpa geometri: satu `cutout` objek utuh (tampak samping) + `<button>` hotspot di atasnya (posisi persen), dan close-up `cutout` tiap bagian yang melompat dari hotspot ke panel dengan spring yang sama. Cocok kalau bagian-bagiannya tidak bisa "dicabut" secara visual (sepeda, mesin, sepatu, lapisan kulit). Kode lengkap: "Variant: Lite" di bawah Inti kode (build Northbound).
- **Standard (default)** — mekanik R05 (item dibangkitkan dari data + path panduan, salinan terangkat oleh spring JS yang bisa diinterupsi, socket di tempat asal, roving keyboard, tap "terdekat"), tapi **visual tiap item adalah `cutout` realistis hasil generate** (`<image>` di dalam `g.pop`, satu gambar per jenis bagian), dan panel menampilkan close-up `still`. Path SVG hanya untuk hit area dan socket. R05 menggambar giginya dengan SVG; itu yang membuat hasilnya terlihat kartun.
- **Rich** — bagian sebagai objek Three.js PBR (enamel: `MeshPhysicalMaterial` clearcoat + sedikit transmission, `three-realism.md`) atau GLB, dipilih dengan raycast, terangkat dengan spring yang sama, kamera mendekat ke bagian terpilih.

Selama gambar sedang di-generate, `art: false` di data menggambar bentuk polos untuk mengecek layout. Kode menandai SVG dengan `data-placeholder`, jadi `check.mjs` gagal sampai semua gambar ada.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Odontogram 32 item, angka R05 persis: lift −2.6 / 1.3 dalam 550 ms, pop 32 ms, socket 0.42, panel swap instan, semua nomor terlihat. |
| 2 Refined | Lift dengan spring yang bisa diinterupsi, `lifted` tidak menghalangi klik, tap memilih item terdekat (≥ 44 px), ring fokus lebih tebal, hanya label terpilih yang tampil, live region di-debounce, crossfade panel 180 ms. |
| 3 Adapted | Item = komponen produk brand di baris/lingkaran/siluet sendiri (path panduan mengikuti bentuk sepeda/mesin), warna status jadi bahasa brand (mis. "perlu servis" = accent), panel memuat satu angka besar + 3 fakta. |
| 4 Remix | Gabung `page-turn-book`: tiap spread berisi satu set item yang bisa dipilih; atau `curtain-unveil` dulu, lalu label detail berubah jadi item yang bisa dipilih. |
| 5 Experimental | Item yang dipilih tidak hanya terangkat tapi "dibongkar": salinannya pecah jadi lapisan (email / dentin / pulpa) yang menyebar sepanjang normal, satu lapisan per klik berikutnya; warna halaman ikut status item. |

## Aset

| File | ID | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `part-<kind>.webp` (Standard, wajib) | `variant-set` + `cutout` | sisi panjang 600–800 px, WebP alpha ≤ 60 KB, tampak atas lurus, ukuran kanvas & posisi identik antar jenis | `Photorealistic macro studio photograph of a single <part, e.g. human lower first molar crown> seen straight from above, centred, filling 80% of the frame. Soft even softbox light from the top left, subtle subsurface scattering, matte. Isolated on a pure flat #00FF00 green background, no shadow on the background. No text, no letters, no words, no watermark, no signature.` Jenis berikutnya: image2image + `same camera, same light, same scale, only the part changes to <kind>`. |
| `detail-<kind>.webp` (Standard) | `still` | 4:5, 1200 lebar, untuk panel | `Macro product photograph of <part> on <surface>, 45° angle, shallow depth of field, soft window light, <palette>. Calm empty area at the top for a caption. No text, …` |

| `product-side.webp` (Lite) | `cutout` | tampak samping lurus, sisi panjang 1200–1400, WebP alpha ≤ 150 KB (Northbound: 1376×768) | `Studio product photograph of <product> seen exactly from the side, whole product in frame with even margins, all parts that the panel names clearly visible. Soft studio light from the upper left, matte. Isolated on a pure flat #00FF00 green background, no shadow on the background. No text, no letters, no words, no watermark, no signature.` |
| `part-<id>.webp` (Lite) | `cutout` | close-up satu bagian, kanvas sama untuk semua (Northbound 896×1200), objek mengisi ±80%, ≤ 60 KB | image2image dari `product-side`: `Macro close-up of the <part> of the same product, same material, colour and light as the reference, centred, filling 80% of the frame. Pure flat #00FF00 green background. No text, no letters, no words, no watermark, no signature.` |

Catatan rute: cutout dibuat di latar #00FF00 lalu `media_prep.sh key in.png out.webp`, atau langsung transparan (`gen_image.py --transparent`). Kalau item berwarna hijau, pakai latar putih polos. Semua jenis dari satu gambar dasar (image2image) supaya cahaya dan skala sama; kalau tidak, item bersebelahan terlihat dari foto yang berbeda.

## Markup

```html
<!-- Pinned: --scroll-length = 100vh + (stops - 1) * 70vh (6 stops = 450vh). JS sets it from CONFIG.tour; this is the fallback. -->
<section class="section section--pinned" id="inspect" data-section="inspect" style="--scroll-length: 450vh" aria-labelledby="inspect-title">
  <div class="sticky">
    <div class="grid" data-layout="panel">
      <div class="copy">
        <p class="eyebrow">Fig. 02 — The chart</p>
        <h2 id="inspect-title" class="headline">Every tooth keeps a history</h2>
        <p class="explainer">Scroll to walk the arch tooth by tooth, or tap one. It lifts out and its record opens beside it.</p>
        <span class="hint" data-hint>Scroll or tap a tooth</span>
      </div>
      <div class="stage">
        <svg class="inspect-svg" data-chart viewBox="-37 -9 74 130" role="group" aria-label="Tooth chart. Arrow keys move between teeth.">
          <defs>
            <filter id="clay" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".7" dy=".9" stdDeviation=".6" flood-opacity=".34"/></filter>
            <filter id="clay-lift" x="-80%" y="-80%" width="260%" height="260%"><feDropShadow dx="1.8" dy="3.2" stdDeviation="1.6" flood-opacity=".34"/></filter>
          </defs>
          <path data-row d="M-31 50C-31 12-17-3 0-3S31 12 31 50" fill="none"/>   <!-- upper row, drawn left to right -->
          <path data-row d="M31 64C31 102 17 117 0 117S-31 102-31 64" fill="none"/> <!-- lower row, drawn right to left -->
          <g data-items></g>
        </svg>
        <!-- One entry per part, in tour order along each row's path (32 for a full chart). -->
        <script type="application/json" data-parts>[{"id":"16","kind":"molar-upper","short":"Upper molar","name":"Upper right first molar","row":0,"w":10.2,"d":11,"round":0.38,"status":"Sound","summary":"Examined. Sound."}]</script>
      </div>
      <article class="panel" data-panel>
        <p class="eyebrow" data-p="status"></p><h3 class="panel__title" data-p="name"></h3>
        <p class="explainer" data-p="summary"></p><p class="sr-only" aria-live="polite" data-live></p>
      </article>
      <div class="hud hud--steps"><span class="hud__title">Tooth</span><span class="hud__label" data-hud-label>Upper molar</span>
        <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>01 / 06 teeth</span>
        <ol class="hud__steps" data-steps><li>Upper molar</li><li>Upper canine</li><li>Upper incisor</li><li>Lower incisor</li><li>Lower canine</li><li>Lower molar</li></ol></div>
    </div>
  </div>
</section>
```

`<li>` di HUD ditulis ulang oleh JS dari `short` tiap perhentian, jadi nama langkah selalu sama dengan `tour`.

CSS inti:

```css
.inspect-svg { width: 100%; height: 100%; overflow: visible; touch-action: manipulation; }  /* pan-y stays: vertical swipes scroll */
.inspect-svg feDropShadow { flood-color: color-mix(in oklab, var(--accent) 35%, var(--ink)); }
.part { cursor: pointer; outline: none; } .part__body { fill: var(--bg); }
.part__hit { fill: transparent; stroke: transparent; }          /* transparent but still hit-tested */
.part:hover .part__hit { stroke: var(--accent); stroke-opacity: .35; }
.part:focus-visible .part__hit { stroke: var(--ink); stroke-opacity: 1; stroke-width: 1px; }
.part__socket { display: none; fill: color-mix(in oklab, var(--accent) 45%, var(--ink)); opacity: .42; }
.is-pick .part__body { display: none; } .is-pick .part__socket { display: inline; }
.lifted, .part__label { pointer-events: none; }
.part__label { font: 600 2.8px/1 var(--font-mono); fill: var(--ink); text-anchor: middle; dominant-baseline: middle; }
.pop { transform-box: fill-box; transform-origin: 50% 50%; }
@media (prefers-reduced-motion: no-preference) {                 /* R05 entrance: 550 ms pop, 32 ms stagger */
  .inspect-svg:not(.is-in) .pop { transform: scale(0); } .inspect-svg:not(.is-in) :is(.lifted, .part__label) { opacity: 0; }
  .inspect-svg.is-in .pop { animation: part-pop .55s var(--ease-spring) both; animation-delay: calc(var(--i) * 32ms); }
  .inspect-svg.is-in :is(.lifted, .part__label) { transition: opacity .3s 1.1s; }
}
@keyframes part-pop { from { transform: scale(0); } }
@media (max-width: 767px) {                    /* copy + stage + panel + HUD share one pinned screen */
  #inspect [data-layout="panel"] { --stage-h: 34svh; row-gap: var(--s-4); }
  #inspect .stage { min-height: 0; } #inspect .panel { padding: var(--s-4); }
}
```

## Inti kode

```js
import { defineSection, createSpring, clamp } from './motion-core.js';
import { hud, armHint, scrollDriver, pad } from './kit.js';

const CONFIG = {
  gap: 0.35, hitPad: 1.6,  // R05: gap between neighbours / transparent stroke widening every hit shape (viewBox units)
  lift: [-2.6, 1.3],       // R05: picked copy moves -2.6 along its outward normal and scales to 1.3
  spring: { stiffness: 170, damping: 15 }, // recommendation: ~0.53 s, ~11% overshoot = R05's 550 ms back-out curve
  minTap: 44, labelGap: 6.2, // px: a tap picks the nearest part within 22 px of its edge / R05: label distance (units)
  tour: null,              // part ids the scroll walks through, in order; null = every part in data order (keep 4-10)
  perStop: 70, unit: 'teeth', // vh of scroll per stop (--scroll-length = 100vh + (stops - 1) * 70vh) / HUD counter unit
  settle: 1.2,             // s: after a click, scroll steps passed while the page glides there are ignored
  liveDelay: 250,          // recommendation: debounce the screen-reader summary while arrowing
  art: (p) => `assets/part-${p.kind}.webp`, // generated cutout per part kind (default). p.art === false = layout preview only
};
const make = (tag, attrs, parent) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); return parent ? parent.appendChild(n) : n;
};
// Rounded rect centred on (0, 0), drawn with arcs. Corner = min(w, d) * round (R05: molar 0.38, premolar 0.55).
const shape = (w, d, round = 0.38) => {
  const x = w / 2, y = d / 2, r = Math.min(x, y, Math.min(w, d) * round), a = `${r},${r} 0 0 1`;
  return `M${r - x},${-y}h${w - 2 * r}a${a} ${r},${r}v${d - 2 * r}a${a} ${-r},${r}h${2 * r - w}a${a} ${-r},${-r}v${2 * r - d}a${a} ${r},${-r}z`;
};

defineSection(document.querySelector('[data-section="inspect"]'), (ctx) => {
  const $ = (s) => ctx.el.querySelector(s);
  const svg = $('svg[data-chart]'), panel = $('[data-panel]'), live = $('[data-live]');
  const parts = JSON.parse($('[data-parts]').textContent), items = [];
  // Lay each row's parts along its guide path, scaled to fill it. Local -y = the path's left normal = outward.
  svg.querySelectorAll('[data-row]').forEach((path, row) => {
    const list = parts.filter((p) => p.row === row), L = path.getTotalLength();
    const k = L / list.reduce((s, p) => s + p.w + CONFIG.gap, 0);
    let s = 0;
    for (const p of list) {
      const w = p.w * k, d = p.d * k, m = s + (w + CONFIG.gap * k) / 2, outline = shape(w, d, p.round);
      s += w + CONFIG.gap * k;
      const a = path.getPointAtLength(m), b0 = path.getPointAtLength(Math.max(0, m - 0.2)), b1 = path.getPointAtLength(Math.min(L, m + 0.2));
      const ang = Math.atan2(b1.y - b0.y, b1.x - b0.x);
      const tf = `translate(${a.x.toFixed(2)} ${a.y.toFixed(2)}) rotate(${((ang * 180) / Math.PI).toFixed(2)})`;
      const g = make('g', { class: 'part', role: 'button', tabindex: -1, 'aria-pressed': 'false', 'aria-label': `${p.name}, ${p.status}`, style: `--i:${items.length}` }, $('[data-items]'));
      const pop = make('g', { class: 'pop' }, make('g', { transform: tf }, g));
      const body = p.art === false                                   // plain shape only while the art is being generated
        ? (svg.dataset.placeholder = '', make('path', { class: 'part__body', d: outline, filter: 'url(#clay)' }, pop))
        : make('image', { class: 'part__body', href: CONFIG.art(p), x: (-w / 2).toFixed(2), y: (-d / 2).toFixed(2),
            width: w.toFixed(2), height: d.toFixed(2), preserveAspectRatio: 'xMidYMid meet', filter: 'url(#clay)' }, pop);
      make('path', { class: 'part__socket', d: outline }, pop);
      make('path', { class: 'part__hit', d: outline, 'stroke-width': CONFIG.hitPad }, pop);
      items.push({ p, g, body, tf, d, x: a.x, y: a.y, nx: Math.sin(ang), ny: -Math.cos(ang), r: Math.min(w, d) / 2 });
    }
  });
  // The tour = the scroll's stops. HUD step names come from it, and the pin is sized from it.
  const tour = CONFIG.tour ? CONFIG.tour.map((id) => items.findIndex((it) => it.p.id === id)).filter((i) => i >= 0) : items.map((_, i) => i);
  $('[data-steps]').replaceChildren(...tour.map((i) => Object.assign(document.createElement('li'), { textContent: items[i].p.short })));
  ctx.el.style.setProperty('--scroll-length', `${100 + (tour.length - 1) * CONFIG.perStop}vh`);
  const setHud = hud(ctx.el), used = armHint(ctx.el), drive = scrollDriver(ctx.el, { steps: tour.length });
  const lifted = make('g', { class: 'lifted', 'aria-hidden': 'true' }, svg);       // painted last = on top
  const label = make('text', { class: 'part__label', 'aria-hidden': 'true' }, svg);
  const spring = createSpring(CONFIG.spring);
  let cur = -1, copy = null, settled = true, liveTimer = 0, at = ctx.reduced ? 0 : drive.step, want = -1, wait = 0;

  const place = () => copy.setAttribute('transform',
    `${items[cur].tf} translate(0 ${(CONFIG.lift[0] * spring.value).toFixed(3)}) scale(${(1 + (CONFIG.lift[1] - 1) * spring.value).toFixed(4)})`);
  const mark = (it, on) => { it.g.classList.toggle('is-pick', on); it.g.setAttribute('aria-pressed', on); it.g.tabIndex = on ? 0 : -1; }; // roving tabindex
  const pick = (i, { focus = false, quiet = false } = {}) => {
    if (i === undefined || i === cur) return;
    if (cur >= 0) mark(items[cur], false);
    const it = items[(cur = i)], stop = tour.includes(i) ? tour.indexOf(i) : at;
    mark(it, true); if (focus) it.g.focus();
    copy = it.body.cloneNode();                                    // a real copy, not <use>: the original hides
    copy.setAttribute('filter', 'url(#clay-lift)');
    lifted.replaceChildren(copy);
    spring.snap(quiet || ctx.reduced ? 1 : 0); spring.set(1); settled = false; place();
    const off = it.d / 2 + CONFIG.labelGap;
    label.setAttribute('x', (it.x + it.nx * off).toFixed(2)); label.setAttribute('y', (it.y + it.ny * off).toFixed(2));
    label.textContent = it.p.id;
    panel.querySelectorAll('[data-p]').forEach((n) => { n.textContent = it.p[n.dataset.p] ?? ''; });
    if (!quiet && !ctx.reduced) panel.animate([{ opacity: 0.25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' });
    clearTimeout(liveTimer);
    if (!quiet) liveTimer = setTimeout(() => { live.textContent = `${it.p.name}. ${it.p.summary}`; }, CONFIG.liveDelay);
    setHud(it.p.short, (stop + 1) / tour.length, `${pad(stop + 1)} / ${pad(tour.length)} ${CONFIG.unit}`, stop);
  };
  // Click, tap or arrow: lift the part now, then glide the page to its stop so the next scroll continues from there.
  const select = (i, opts) => {
    pick(i, opts); const k = tour.indexOf(i);
    if (ctx.reduced || k < 0) return;                              // reduced motion: no pin, the pick is the state
    want = at = k; wait = CONFIG.settle; drive.seekStep(k);
  };
  const onClick = (e) => {                                         // nearest part within 22 px of its edge
    const m = svg.getScreenCTM(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const dist = items.map((it) => Math.hypot(it.x - q.x, it.y - q.y) - it.r), best = dist.indexOf(Math.min(...dist));
    if (dist[best] <= CONFIG.minTap / 2 / Math.hypot(m.a, m.b)) select(best);
  };
  const onKey = (e) => {                                           // arrows walk every part in data order
    const to = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); select(clamp(to, 0, items.length - 1), { focus: true });
  };
  svg.addEventListener('click', onClick); svg.addEventListener('keydown', onKey);
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { svg.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.25 });
  io.observe(svg); pick(tour[at], { quiet: true });
  return {
    update(dt) {
      const k = drive.step;                                        // scroll is the state: one stop = one lifted part
      if (want >= 0 && (k === want || (wait -= dt) <= 0)) want = -1; // arrived, or the reader took over mid-glide
      if (want < 0 && k !== at) { at = k; pick(tour[k]); }
      if (drive.p > 0.02) used();                                  // scrolling counts as using it
      if (!settled) { spring.step(dt); place(); settled = spring.isSettled(); }
    },
    renderStatic() { svg.classList.add('is-in'); },               // reduced motion: no pin, no pop-in, picks land instantly
    destroy() { io.disconnect(); clearTimeout(liveTimer); svg.removeEventListener('click', onClick); svg.removeEventListener('keydown', onKey); },
  };
});
```

### Variant: Lite — hotspot di satu foto produk + close-up yang terangkat ke panel

Dipakai build Northbound (e-bike, 5 bagian). Untuk produk yang bagiannya tidak bisa "dicabut" dari layout (sepeda, mesin kopi, sepatu): **satu** `cutout` tampak samping + `<button>` hotspot di posisi persen, dan close-up tiap bagian (`cutout`) yang melompat dari hotspot ke panel dengan spring yang sama. Mekanik scroll/klik/panah/`settle` sama dengan Standard; yang hilang hanya SVG, path, dan socket.

```html
<div class="stage"><div class="product" data-product>
  <img class="product__img" src="assets/product-side.webp" width="1376" height="768" alt="…" draggable="false">
  <div class="spots" data-spots role="group" aria-label="Parts. Arrow keys move between parts."></div></div></div>
<article class="panel" data-panel aria-labelledby="part-name">
  <figure class="closeup" data-closeup aria-hidden="true"></figure>
  <div class="spec"><p class="eyebrow" data-p="where"></p><h2 class="panel__title" id="part-name" data-p="name"></h2>
    <p class="spec__value"><span data-p="value"></span> <span data-p="unit"></span></p><p class="explainer" data-p="summary"></p></div>
  <p class="sr-only" aria-live="polite" data-live></p></article>
<!-- in tour order; x / y = % of the side image -->
<script type="application/json" data-parts>[{"short":"Motor","name":"Rear hub motor","where":"Rear hub","x":26.6,"y":67.2,
  "value":"250","unit":"W","img":"assets/part-motor.webp","summary":"…"}]</script>
```

```css
#inspect .stage { container-type: size; }
[data-product] { position: absolute; left: 50%; top: 50%; translate: -50% -50%; width: min(100cqw, 179cqh); aspect-ratio: 1376 / 768; } /* 179 = 1376 / 768 */
.product__img { width: 100%; height: 100%; }   /* fill the box: the width/height attributes would otherwise stretch it */
.spots { position: absolute; inset: 0; }
.spot { position: absolute; width: 44px; height: 44px; translate: -50% -50%; border: 0; padding: 0; background: none; border-radius: 50%; display: grid; place-items: center; cursor: pointer; }
.spot::before { content: ""; width: 14px; height: 14px; border-radius: 50%; background: var(--ink); transition: transform var(--dur-1) var(--ease-spring); }
.spot.is-pick::before { background: var(--accent); transform: scale(1.3); }
.closeup { position: relative; margin: 0; flex: 1 1 auto; min-height: 0; }
.closeup__lift { position: absolute; inset: 0; will-change: transform; }
.closeup img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; visibility: hidden; }
.closeup img.is-on { visibility: visible; }
@media (min-width: 1200px) {   /* the panel owns the right column top to bottom: rows 1–3 (copy, stage, HUD) */
  #inspect [data-layout="panel"] { --stage-h: clamp(300px, calc(100svh - 540px), 620px); }   /* copy + stage + HUD share the left column */
  #inspect [data-layout="panel"] > .panel { grid-row: 1 / span 3; align-self: stretch; position: relative; top: auto; display: flex; flex-direction: column; }
}
@media (max-width: 1199px) {   /* compact row under the stage: close-up left, spec right, facts hidden */
  #inspect .panel { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2.2fr); gap: var(--s-4); padding: var(--s-4); align-items: center; }
  #inspect .closeup { min-height: 112px; }
}
@media (max-width: 767px) { #inspect [data-layout="panel"] { --stage-h: 24svh; row-gap: var(--s-3); } } /* copy + photo + panel + HUD in 844 px (Northbound) */
```

```js
import { defineSection, createSpring, clamp, lerp } from './motion-core.js';
import { hud, armHint, scrollDriver, pad } from './kit.js';

const CONFIG = { perStop: 70, spring: { stiffness: 170, damping: 15 }, liftFrom: 0.16, settle: 1.2, liveDelay: 250 }; // liftFrom: close-up start scale on the hotspot

defineSection(document.querySelector('[data-section="inspect"]'), (ctx) => {
  const $ = (s) => ctx.el.querySelector(s), parts = JSON.parse($('[data-parts]').textContent), N = parts.length;
  const spotsEl = $('[data-spots]'), panel = $('[data-panel]'), closeup = $('[data-closeup]'), live = $('[data-live]');
  const spots = parts.map((p, i) => {             // real buttons at % positions of the photo, roving tabindex
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'spot', tabIndex: -1 });
    b.style.cssText = `left:${p.x}%;top:${p.y}%;--i:${i}`; b.setAttribute('aria-label', `${p.name}, ${p.value} ${p.unit}`);
    b.setAttribute('aria-pressed', 'false'); spotsEl.append(b); return b;
  });
  const lift = Object.assign(document.createElement('div'), { className: 'closeup__lift' });   // all close-ups stacked: no reflow on swap
  const shots = parts.map((p) => lift.appendChild(Object.assign(document.createElement('img'), { src: p.img, alt: '', draggable: false, decoding: 'async' })));
  closeup.append(lift);
  ctx.el.style.setProperty('--scroll-length', `${100 + (N - 1) * CONFIG.perStop}vh`);
  const setHud = hud(ctx.el), used = armHint(ctx.el), drive = scrollDriver(ctx.el, { steps: N }), spring = createSpring(CONFIG.spring);
  let cur = -1, at = ctx.reduced ? 0 : drive.step, want = -1, wait = 0, settled = true, liveTimer = 0, from = { x: 0, y: 0 };

  const place = () => {                           // from the hotspot (small) into the panel (full size)
    const s = spring.value, k = 1 - s;
    lift.style.transform = `translate(${(from.x * k).toFixed(1)}px, ${(from.y * k).toFixed(1)}px) scale(${lerp(CONFIG.liftFrom, 1, s).toFixed(4)})`;
    lift.style.opacity = clamp(s * 4).toFixed(3);
  };
  const measure = () => {                         // hotspot centre relative to the close-up centre, px
    if (cur < 0) return; const a = spots[cur].getBoundingClientRect(), b = closeup.getBoundingClientRect();
    from = { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2 };
  };
  const pick = (i, { focus = false, quiet = false } = {}) => {
    if (i === cur) return;
    if (cur >= 0) { spots[cur].classList.remove('is-pick'); spots[cur].setAttribute('aria-pressed', 'false'); spots[cur].tabIndex = -1; shots[cur].classList.remove('is-on'); }
    const p = parts[(cur = i)], b = spots[i];
    b.classList.add('is-pick'); b.setAttribute('aria-pressed', 'true'); b.tabIndex = 0; if (focus) b.focus({ preventScroll: true });
    shots[i].classList.add('is-on'); measure(); spring.snap(quiet || ctx.reduced ? 1 : 0); spring.set(1); settled = false; place();
    panel.querySelectorAll('[data-p]').forEach((n) => { n.textContent = n.dataset.p === 'where' ? `${p.where} · ${pad(i + 1)} / ${pad(N)}` : (p[n.dataset.p] ?? ''); });
    clearTimeout(liveTimer); if (!quiet) liveTimer = setTimeout(() => { live.textContent = `${p.name}: ${p.value} ${p.unit}. ${p.summary}`; }, CONFIG.liveDelay);
    setHud(p.short, (i + 1) / N, `${p.value} ${p.unit}`, i);
  };
  const select = (i, opts) => { pick(i, opts); if (!ctx.reduced) { want = at = i; wait = CONFIG.settle; drive.seekStep(i); } };
  const onClick = (e) => { const i = spots.indexOf(e.target.closest('.spot')); if (i >= 0) { used(); select(i); } };
  const onKey = (e) => {
    const to = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: N - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); select(clamp(to, 0, N - 1), { focus: true }); }
  };
  spotsEl.addEventListener('click', onClick); spotsEl.addEventListener('keydown', onKey); pick(at, { quiet: true });
  return {
    update(dt) {
      const k = drive.step;                       // scroll is the state: one stop = one picked part
      if (want >= 0 && (k === want || (wait -= dt) <= 0)) want = -1;
      if (want < 0 && k !== at) { at = k; pick(k); }
      if (drive.p > 0.02) used();
      if (!settled) { spring.step(dt); place(); settled = spring.isSettled(); }
    },
    onResize() { measure(); },
    renderStatic() {},                            // reduced motion: no pin, no loop; clicks and arrows pick instantly
    destroy() { clearTimeout(liveTimer); spotsEl.removeEventListener('click', onClick); spotsEl.removeEventListener('keydown', onKey); },
  };
});
```

Catatan Lite: posisi hotspot (`x`, `y` dalam % foto) dibaca dari foto final, bukan ditebak; ukur dengan membuka foto di 1:1 dan mencatat piksel ÷ ukuran. Hanya hotspot terpilih yang diberi label nama (aturan maks 4 label). Spotlight lembut di bagian terpilih: `radial-gradient` di `::after` foto dengan `--sx`/`--sy` = posisi hotspot.

## Mobile, touch & reduced-motion

- **Scroll = jalur utama di HP.** Swipe vertikal di mana pun (termasuk di atas SVG, `touch-action: manipulation` tetap mengizinkan pan) men-scroll halaman dan menyusuri perhentian. Tap hanya untuk lompat ke bagian tertentu.
- **Target sentuh ≥ 44 px.** R05 di layar 375 px: insisif bawah ±20×22 px (+hit ±27 px). Pola ini memilih **item terdekat** dalam radius 22 px dari tepi item. Kalau jarak antar pusat item × px-per-unit masih < 44 px, perbesar stage atau tampilkan satu baris per layar; jangan hanya menebalkan `hitPad` (area hit tetangga tumpang tindih).
- **Satu layar pinned.** Di HP template `panel` menumpuk copy → stage → panel → HUD di dalam `.sticky` 100svh; CSS di atas menurunkan stage ke 34svh dan memadatkan panel. Cek di 390×844 bahwa HUD tidak terpotong; kalau ringkasan panjang, potong `summary` jadi satu kalimat. HUD HP hanya menamai langkah aktif (starter).
- Keyboard: roving tabindex (hanya item terpilih `tabindex=0`), panah menyusuri semua bagian dalam urutan data, Home/End; tiap langkah juga menggeser scroll ke perhentian itu. Ringkasan screen reader di-debounce 250 ms.
- Reduced-motion: starter melepas pin (`height: auto`), `renderStatic` → tanpa pop-in; klik/panah langsung mengangkat bagian tanpa spring dan tanpa menggeser scroll; panel tanpa crossfade.

## Jebakan

- **Panel berkedip saat klik bagian jauh.** `seekStep` meluncur halus melewati perhentian di antaranya; tanpa `want` + `settle`, tiap perhentian yang dilewati mengangkat bagiannya. Pola ini mengabaikan langkah scroll sampai tiba (atau 1.2 s, kalau pembaca mengambil alih).
- **Terlalu banyak perhentian = scroll fatigue.** 32 gigi × 70vh = 2270vh. Batasi `tour` ke 4–10 bagian yang membawa cerita; bagian lain tetap bisa diklik.
- R05 tidak memberi `pointer-events: none` pada layer terangkat; salinan skala 1.3 menutupi tetangga dan klik di area itu hilang.
- Arah "terangkat" = normal lokal −y. Path baris atas digambar kiri → kanan, baris bawah kanan → kiri, supaya keduanya mengarah keluar. Urutan item di JSON mengikuti arah path; karena itu `tour` default menyusuri lengkung tanpa lompat.
- `getTotalLength()` / `getPointAtLength()` gagal kalau SVG `display: none` saat setup (mis. tab tersembunyi). Bangun item setelah section terlihat.
- Jangan pakai `<use>` untuk salinan terangkat: CSS yang menyembunyikan body asli (`.is-pick .part__body`) bisa ikut menyembunyikan isi `<use>`.
- 32 nomor yang selalu tampil (R05) melanggar aturan maks 4 label; tampilkan hanya label item terpilih.
- Ring fokus R05 (stroke 0.7 unit) terlalu tipis di HP; minimal 1 unit.
- Filter SVG blur di 32 grup mahal saat entrance di HP low-end. Kalau patah-patah, ganti filter rest dengan `drop-shadow` sekali di `g[data-items]`.
- Jangan memicu pop-in dari `onEnter` (`defineSection` memakai rootMargin 15%, gelombang selesai sebelum terlihat). Pakai IO sendiri dengan threshold 0.25 seperti R05.
- Dengan Lenis aktif, `window.scrollTo` di `seekStep` dilawan Lenis; arahkan ke `lenis.scrollTo`.
