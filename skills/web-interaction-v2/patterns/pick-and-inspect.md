# `pick-and-inspect` — pilih satu bagian, bagian itu terangkat, panel menjelaskan

| | |
| --- | --- |
| **Referensi** | R05 — Dental Enamel ([trycloudflare tunnel, es-saas-dental-enamel](https://per-celebrate-continue-housewares.trycloudflare.com/es-saas-dental-enamel/)) · section 2 "Fig. 1 · the typodont": klik gigi satu per satu |
| **Menjelaskan** | anatomi / bagian-bagian: "benda ini terdiri dari apa, dan apa cerita tiap bagian" |
| **Cocok untuk** | klinik gigi (odontogram), sepeda atau sneaker (komponen), mesin kopi (modul), denah kursi bioskop/pesawat, menu degustasi (tiap hidangan), modul produk SaaS |
| **Template layout** | `panel` (stage kiri 1–8, panel detail kanan 9–12 sticky di desktop) |
| **Trigger** | klik / tap · panah keyboard (roving) |
| **Teknik default** | Standard — `cutout` realistis per jenis bagian (generate) ditata prosedural di SVG; salinan terangkat dengan spring JS, socket di tempat asal |

## Story contract

- Klinik gigi: "Interaksi ini menunjukkan **riwayat tiap gigi** dengan cara **tap satu gigi, gigi terangkat dan rekamnya terbuka**; penonton belajar **gigi mana yang perlu dirawat**."
- Sepeda: "Interaksi ini menunjukkan **12 komponen rangka** dengan cara **klik satu komponen, komponen terangkat dari siluet dan panel menyebut bahan & beratnya**; penonton belajar **kenapa sepeda ini 6,8 kg**."

```
eyebrow:   Fig. 02 — The chart
headline:  Every tooth keeps a history
explainer: Tap a tooth. It lifts out of the arch and its record opens beside it.
hint:      Tap a tooth
hud:       Lower molar · ▬▬▬────── · 05 / 32
```

## Anatomi

Urutan yang dilihat penonton:

1. Section 25% terlihat → semua item "pop" dari `scale(0)` berurutan kiri → kanan (32 ms per item).
2. Item default sudah terangkat; salinannya fade in setelah gelombang pop selesai (delay 1.1 s).
3. Hover (pointer halus) → ring tipis di sekitar item. Tidak ada tooltip.
4. Klik / tap / panah → tempat asal item jadi **socket** gelap, salinan item muncul di layer paling atas dan **terangkat keluar** (geser −2.6 sepanjang normal lokal + scale 1.3) dengan spring yang sedikit overshoot. Label nomor pindah ke item itu.
5. Panel kanan berganti isi dengan crossfade pendek; HUD menyebut nama pendek item dan berapa item sudah dilihat.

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
| panel | swap instan, sticky `top: 24px`, grid `1.08fr / 1fr`, 1 kolom ≤ 980 px | crossfade 150–200 ms | crossfade = saran catatan R05 |
| `liveDelay` | — (R05 membacakan tiap langkah panah) | 200–400 ms | rekomendasi 250 ms |
| `minTap` | — (R05 gagal: insisif bawah ±27 px di HP) | ≥ 44 px | |

## Tangga teknik

- **Lite** — tanpa geometri: satu `still`/`cutout` objek utuh + `<button>` hotspot bernomor di atasnya (posisi persen), tombol terpilih membesar dengan `--ease-spring`, panel berganti. Cocok kalau bagian-bagiannya tidak bisa "dicabut" secara visual (mis. lapisan kulit).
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

Catatan rute: cutout dibuat di latar #00FF00 lalu `media_prep.sh key in.png out.webp`, atau langsung transparan (`gen_image.py --transparent`). Kalau item berwarna hijau, pakai latar putih polos. Semua jenis dari satu gambar dasar (image2image) supaya cahaya dan skala sama; kalau tidak, item bersebelahan terlihat dari foto yang berbeda.

## Markup

```html
<section class="section" id="inspect" data-section="inspect" aria-labelledby="inspect-title">
  <div class="grid" data-layout="panel">
    <div class="copy">
      <p class="eyebrow">Fig. 02 — The chart</p>
      <h2 id="inspect-title" class="headline">Every tooth keeps a history</h2>
      <p class="explainer">Tap a tooth. It lifts out of the arch and its record opens beside it.</p>
      <span class="hint" data-hint>Tap a tooth</span>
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
      <!-- One entry per part (32 for a full chart). The layout spreads entries along each row, so a single entry fills the row. -->
      <script type="application/json" data-parts>[{"id":"18","kind":"molar-upper","short":"Upper molar","name":"Upper right third molar","row":0,"w":8.6,"d":10,"round":0.38,"status":"Sound","summary":"Examined. Sound."}]</script>
    </div>
    <article class="panel" data-panel>
      <p class="eyebrow" data-p="status"></p><h3 class="panel__title" data-p="name"></h3>
      <p class="explainer" data-p="summary"></p><p class="sr-only" aria-live="polite" data-live></p>
    </article>
    <div class="hud"><span class="hud__label" data-hud-label>Upper molar</span>
      <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>01 / 32</span></div>
  </div>
</section>
```

CSS inti:

```css
.inspect-svg { width: 100%; height: 100%; overflow: visible; touch-action: manipulation; }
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
```

## Inti kode

```js
import { defineSection, createSpring, clamp } from './motion-core.js';
import { hud, armHint, pad } from './kit.js';

const CONFIG = {
  gap: 0.35,               // R05: gap between neighbours along a row (viewBox units, before fitting)
  lift: [-2.6, 1.3],       // R05: picked copy moves -2.6 along its outward normal and scales to 1.3
  spring: { stiffness: 170, damping: 15 }, // recommendation: ~0.53 s, ~11% overshoot = R05's 550 ms back-out curve
  hitPad: 1.6,             // R05: transparent stroke that widens every hit shape (viewBox units)
  minTap: 44,              // px: a tap picks the nearest part within 22 px of its edge (R05 failed this on phones)
  labelGap: 6.2,           // R05: label distance from the picked part's edge
  start: 0,                // part picked on load (R05 opened on tooth 36)
  liveDelay: 250,          // recommendation: debounce the screen-reader summary while arrowing
  art: (p) => `assets/part-${p.kind}.webp`, // generated cutout per part kind (default). p.art === false = layout preview only
};
const make = (tag, attrs, parent) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return parent ? parent.appendChild(n) : n;
};
// Rounded rect centred on (0, 0), drawn with arcs. Corner = min(w, d) * round (R05: molar 0.38, premolar 0.55).
const shape = (w, d, round = 0.38) => {
  const x = w / 2, y = d / 2, r = Math.min(x, y, Math.min(w, d) * round), a = `${r},${r} 0 0 1`;
  return `M${r - x},${-y}h${w - 2 * r}a${a} ${r},${r}v${d - 2 * r}a${a} ${-r},${r}h${2 * r - w}a${a} ${-r},${-r}v${2 * r - d}a${a} ${r},${-r}z`;
};

defineSection(document.querySelector('[data-section="inspect"]'), (ctx) => {
  const $ = (s) => ctx.el.querySelector(s);
  const svg = $('svg[data-chart]'), panel = $('[data-panel]'), live = $('[data-live]');
  const parts = JSON.parse($('[data-parts]').textContent), items = [], seen = new Set();
  const setHud = hud(ctx.el);
  armHint(ctx.el);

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
      items.push({ p, g, body, tf, row, d, x: a.x, y: a.y, nx: Math.sin(ang), ny: -Math.cos(ang), r: Math.min(w, d) / 2 });
    }
  });
  const rows = [...new Set(items.map((it) => it.row))].map((r) => items.map((_, i) => i).filter((i) => items[i].row === r).sort((i, j) => items[i].x - items[j].x));
  const lifted = make('g', { class: 'lifted', 'aria-hidden': 'true' }, svg);       // painted last = on top
  const label = make('text', { class: 'part__label', 'aria-hidden': 'true' }, svg);
  const spring = createSpring(CONFIG.spring);
  let cur = -1, copy = null, settled = true, liveTimer = 0;

  const place = () => copy.setAttribute('transform',
    `${items[cur].tf} translate(0 ${(CONFIG.lift[0] * spring.value).toFixed(3)}) scale(${(1 + (CONFIG.lift[1] - 1) * spring.value).toFixed(4)})`);
  const mark = (it, on) => { it.g.classList.toggle('is-pick', on); it.g.setAttribute('aria-pressed', on); it.g.tabIndex = on ? 0 : -1; }; // roving tabindex
  const pick = (i, { focus = false, quiet = false } = {}) => {
    if (i === undefined || i === cur) return;
    if (cur >= 0) mark(items[cur], false);
    const it = items[(cur = i)];
    seen.add(i); mark(it, true);
    if (focus) it.g.focus();
    copy = it.body.cloneNode();                                    // a real copy, not <use>: the original hides
    copy.setAttribute('filter', 'url(#clay-lift)');
    lifted.replaceChildren(copy);
    spring.snap(quiet || ctx.reduced ? 1 : 0); spring.set(1); settled = false; place();
    const off = it.d / 2 + CONFIG.labelGap;
    label.setAttribute('x', (it.x + it.nx * off).toFixed(2)); label.setAttribute('y', (it.y + it.ny * off).toFixed(2));
    label.textContent = it.p.id;
    panel.querySelectorAll('[data-p]').forEach((n) => { n.textContent = it.p[n.dataset.p] ?? ''; });
    panel.dataset.status = it.p.status;
    if (!quiet && !ctx.reduced) panel.animate([{ opacity: 0.25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' });
    clearTimeout(liveTimer);
    if (!quiet) liveTimer = setTimeout(() => { live.textContent = `${it.p.name}. ${it.p.summary}`; }, CONFIG.liveDelay);
    setHud(it.p.short, seen.size / items.length, `${pad(seen.size)} / ${pad(items.length)}`);
  };

  // Tap/click: nearest part within 22 px of its edge, so packed or tiny parts still get a 44 px target.
  const onClick = (e) => {
    const m = svg.getScreenCTM(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const dist = items.map((it) => Math.hypot(it.x - q.x, it.y - q.y) - it.r), best = dist.indexOf(Math.min(...dist));
    if (dist[best] <= CONFIG.minTap / 2 / Math.hypot(m.a, m.b)) pick(best);
  };
  const onKey = (e) => {
    const row = rows.findIndex((r) => r.includes(cur)), j = rows[row].indexOf(cur);
    const at = (r, c) => { const list = rows[clamp(r, 0, rows.length - 1)]; return list[clamp(c, 0, list.length - 1)]; };
    const to = { ArrowRight: at(row, j + 1), ArrowLeft: at(row, j - 1), ArrowDown: at(row + 1, j), ArrowUp: at(row - 1, j), Home: at(row, 0), End: at(row, Infinity) }[e.key];
    if (to === undefined && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); pick(to, { focus: true });                // Enter/Space: the focused part is already picked
  };
  svg.addEventListener('click', onClick);
  svg.addEventListener('keydown', onKey);
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { svg.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.25 });
  io.observe(svg);
  pick(clamp(CONFIG.start, 0, items.length - 1), { quiet: true });

  return {
    update(dt) {                                                   // only works while a lift is settling
      if (settled) return;
      spring.step(dt); place(); settled = spring.isSettled();
    },
    renderStatic() { svg.classList.add('is-in'); },               // reduced motion: no pop-in, every pick lands instantly
    destroy() { io.disconnect(); clearTimeout(liveTimer); svg.removeEventListener('click', onClick); svg.removeEventListener('keydown', onKey); },
  };
});
```

## Mobile, touch & reduced-motion

- **Target sentuh ≥ 44 px.** R05 di layar 375 px: ±4.5 px per unit, insisif bawah ±20×22 px (+hit ±27 px), di bawah 44 px dan rapat. Pola ini memilih **item terdekat** dalam radius 22 px dari tepi item, jadi tidak ada area mati dan item kecil yang terpencil tetap punya target 44 px. Kalau jarak antar pusat item × px-per-unit masih < 44 px (terlalu rapat), perbesar stage di HP atau tampilkan satu baris saja per layar; jangan hanya menebalkan `hitPad` karena area hit tetangga jadi tumpang tindih.
- `touch-action: manipulation` di SVG (menghapus delay double-tap zoom). Hover ring tidak berguna di touch; umpan baliknya adalah lift itu sendiri.
- HP: template `panel` menumpuk copy → stage → panel → HUD. Panel tepat di bawah stage, jadi hasil tap terlihat tanpa scroll jauh; jaga `--stage-h` 46svh.
- Keyboard: roving tabindex (hanya item terpilih `tabindex=0`), ←/→ dalam baris, ↑/↓ ke baris lain di indeks yang sama, Home/End. Seleksi mengikuti fokus; ringkasan untuk screen reader di-debounce 250 ms supaya tidak membacakan setiap langkah panah.
- Reduced-motion: `renderStatic` → tanpa pop-in; pilih langsung terangkat tanpa spring, panel tanpa crossfade.

## Jebakan

- R05 tidak memberi `pointer-events: none` pada layer terangkat; salinan skala 1.3 menutupi tetangga dan klik di area itu hilang.
- Arah "terangkat" = normal lokal −y. Path baris atas digambar kiri → kanan, baris bawah kanan → kiri, supaya keduanya mengarah keluar. Urutan item di JSON mengikuti arah path (baris bawah dimulai dari kanan layar).
- `getTotalLength()` / `getPointAtLength()` gagal kalau SVG `display: none` saat setup (mis. tab tersembunyi). Bangun item setelah section terlihat.
- Jangan pakai `<use>` untuk salinan terangkat: CSS yang menyembunyikan body asli (`.is-pick .part__body`) bisa ikut menyembunyikan isi `<use>`.
- 32 nomor yang selalu tampil (R05) melanggar aturan maks 4 label; tampilkan hanya label item terpilih.
- Ring fokus R05 (stroke 0.7 unit) terlalu tipis di HP; minimal 1 unit, dan `outline: none` hanya kalau ring pengganti benar-benar terlihat.
- Filter SVG blur di 32 grup mahal saat entrance di HP low-end. Kalau patah-patah, ganti filter rest dengan `drop-shadow` sekali di `g[data-items]` dan simpan filter detail hanya untuk salinan terangkat.
- Jangan memicu pop-in dari `onEnter` (`defineSection` memakai rootMargin 15%, jadi gelombang selesai sebelum terlihat). Pakai IO sendiri dengan threshold 0.25 seperti R05.
