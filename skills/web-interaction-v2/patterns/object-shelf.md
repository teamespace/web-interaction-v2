# `object-shelf` — rak miring tanpa ujung yang digeser scroll/drag

| | |
| --- | --- |
| **Referensi** | R07 — Agrumea Farm ([agrumeafarm.it/en](https://www.agrumeafarm.it/en)) · hero homepage, "jar shelf carousel" (`HomeHero`, `.jar-slider`) |
| **Menjelaskan** | rangkaian produk: "semua yang kami buat", satu per satu lewat di tengah |
| **Cocok untuk** | selai/saus dalam toples, kopi/teh kemasan, buku (spine di rak), vinyl, botol parfum, sneaker satu koleksi |
| **Template layout** | `track` (header di atas, rak full-bleed, HUD di bawah), di dalam `.section--pinned > .sticky` |
| **Trigger** | scroll (satu langkah per produk) · drag/fling (mouse + touch) · wheel horizontal · ←/→ (semuanya menggeser posisi scroll) |
| **Teknik default** | Standard — cutout + DOM transform per item (wrap tanpa ujung, skala/blur dari posisi, spring per item), tanpa WebGL |

## Story contract

- Selai: "Interaksi ini menunjukkan **delapan rasa selai dalam satu rak** dengan cara **scroll atau drag rak miring, toples di tengah maju dan membesar**; penonton belajar **ragam rasa dan nama tiap toples**."
- Penerbit buku: "Interaksi ini menunjukkan **koleksi buku musim ini** dengan cara **scroll atau geser rak, buku bergoyang seperti di rak sungguhan dan judul di tengah dinamai HUD**; penonton belajar **judul apa saja yang terbit**."

```
eyebrow:   Fig. 03 — The pantry
headline:  Eight jars, one Sicilian summer
explainer: Scroll or drag the shelf. The jar in the middle steps forward and the counter names it.
hint:      Scroll, drag or ←/→
hud:       On the shelf · Caponata · 01 / 08 jars · [01 Caponata · 02 Pistachio pesto · …]
```

## Anatomi

1. Section `.section--pinned` setinggi `--scroll-length` (satu langkah per produk asli); isinya `.sticky` yang menempel satu layar. Progress scroll `p` → offset rak `H = −p × (N − 1) × gap`, jadi produk ke-k tepat di tengah saat `p = k / (N − 1)`.
2. Layer belakang: `--bg` + bentuk organik SVG (opsional) dan badge teks melingkar yang berputar mengikuti posisi rak.
3. Track: satu container yang diputar **10°**, jadi barisan objek berjalan diagonal seperti buku di rak miring.
4. Item: `<button>` (atau `<a>` kalau ada halaman produk) berisi satu `<img>` cutout, dengan bayangan kontak CSS di dasarnya. Per frame, posisi tiap item dihitung ulang dari offset rak `H` dengan wrap modulo (loop tanpa ujung, minimal 8 item; produk digandakan kalau kurang).
5. Dari posisi itu: skala naik di tengah (0,55 → 1,35), brightness 0,7 → 1,1, blur makin besar menjauhi tengah, goyang ±18° berbentuk sinus, offset Y tetap per index (barisan tidak rata), dan warp `tanh` yang memberi ruang di sekitar item tengah.
6. Dari kecepatan (turunan `H`, jadi scroll cepat juga memiringkan toples): semua item miring melawan arah gerak lewat spring per item (stiffness berbeda supaya tidak serempak), sedikit squash, dan blur gerak.
7. Drag, fling, wheel horizontal, dan ←/→ tidak menulis offset sendiri: semuanya `nudge`/`seek`/`seekStep` ke posisi scroll, lalu `H` mengejar dengan damping.
8. Scroll berhenti → setelah `settle` ms produk terdekat meluncur ke tengah (opsi, default on untuk "satu produk per langkah").
9. Copy: eyebrow + headline di `.copy` kiri, explainer + hint di `.aside` kanan (wireframe `track`), rak full-bleed di bawahnya.
10. HUD `hud--steps`: judul "On the shelf", satu langkah per produk asli (nama), label item terdekat ke tengah, counter `03 / 08 jars` (klon tidak dihitung).

## Angka dari referensi → CONFIG

| Parameter | Default (R07) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `--scroll-length` | — (R07 homepage tanpa scroll native) | `100vh + (N − 1) × 60vh` | 8 produk → `calc(100vh + 7 * 60vh)`. 60–100vh per produk |
| Sudut track | 10° (`--jar-marquee-angle`), track di `top: 55%` | 0–14° | CSS var `--shelf-angle`, tidak dipakai JS |
| `slots` | 4 per lebar (tablet & phone 3) | 3–5 | `slot = lebar / slots` |
| `spacing` | × slot: 0,92 desktop · 1,265 tablet · 1,15 phone | 0,85–1,3 | |
| `size` | lebar item = slot × 0,536 × 1,15 | | |
| `ratio` | 1013 / 630 (foto toples R07), tinggi dicap 72% vh | | rasio **kanvas** cutout (tinggi / lebar); kotak item dicap `maxH` × tinggi stage |
| `fill` / `base` | — (toples R07 mengisi kanvasnya) | ukur | lebar objek ÷ lebar kanvas dan tepi bawah objek ÷ tinggi kanvas, dari `media_prep.sh bbox item-1.webp`. Ukuran dihitung dari **objek**, bukan kanvas: botol Halo hanya 36% lebar kanvas 896×1200 (`fill 0.36`, `base 0.91`), jadi tanpa `fill` botol tampil sepertiga ukuran yang dimaksud |
| `maxH` | 72% vh | 0,55–0,65 × stage | kotak item maksimum, supaya item tengah ×1,35 (dan caption di bawahnya) tetap di dalam stage |
| `scale` | 0,55 tepi → 1,35 tengah, `sin(π·x)`, × (1 − 0,1 · jarak slot) | tengah 1,15–1,4 | |
| `bright` | 0,7 → 1,1 | | |
| `blurMax` | min(4 px, jarak slot²); phone 2 px | 0–4 px | 0 = Lite / perangkat lemah |
| `speedBlur` | + 3,2 px × speed² (phone 1,6) | | |
| `wobble` | ±18° sinus, periode 3 slot | 8–18° | buku: 4–8° (rekomendasi kita) |
| `spread` | 0,088 × `tanh((q − 0,5) / 0,16)` | 0–0,12 | |
| `jitter` | `[-0.053, 0.043, …]` × tinggi item | ±0,06 | R07 hanya tercatat dua nilai pertama; sisanya di kode rekomendasi kita |
| `wheel` / `drag` | `target −= delta × 1,15` / `target += dx × 1,5` | | px rak per px input, dikonversi ke progress lewat `toP`. Wheel hanya deltaX; wheel vertikal = scroll halaman biasa |
| `fling` | `clamp(v, ±3,5 px/ms) × 1,5 × 190` | | jarak luncur → `driver.seek` (smooth scroll). R07 mengukur v dengan EMA 0,72/0,28; `bindDrag` memakai jendela 100 ms (setara) |
| `follow` | smoothing `1 − exp(−k·dt)`: k = 2,3 idle, 11 saat drag | idle 2–6, drag 8–14 | `H` mengejar posisi scroll. Default **4** (bukan 2,3): dengan 2,3 rak terasa tertinggal dari scroll (build Halo) |
| `settle` | — (R07 bebas, tanpa snap) | 0 / 180–260 ms | setelah scroll diam selama ini, `seekStep` ke produk terdekat. **Default 220** kalau brief bilang "satu produk per langkah" (tiap berhenti = satu produk bernama); 0 = rak bebas seperti R07 |
| `unit` | — | kata benda produk | satuan nilai HUD (`03 / 08 jars`) |
| Spring per item | stiffness 70 × (0,85 + 0,3 · frac(i · 0,618)), damping 9 | 60–120 / 8–14 | golden ratio supaya tidak serempak |
| `lean` / `squash` | maks 6° melawan arah / −5% skala | | |
| `speedRef` | 2400 px/s = kecepatan penuh (normalisasi twist label) | | |
| `badge` | putar `H × −0,012°/px` (phone −0,03) | | CSS var `--turn`, jadi badge ikut berputar saat scroll |
| `minItems` | 8 (produk digandakan) | ≥ 8 | |
| Intro | opacity 0 → 1, y 56 px → 0, scale 0,9 → 1, 1150 ms easeOutCubic, setelah gambar siap | | lewat `[data-reveal]` di stage |
| Rich: label 3D | twist ±38° dari kecepatan, cursor Gaussian `exp(−d²/(1,6w)²)` ±30°, hover diam 260 ms → 1 putaran 2 s easeInOutQuint | | lihat tangga teknik |
| Klik → detail | clone terbang 2 s `cubic-bezier(.22,1,.36,1)`, isi rak fade + scale 0,94 (0,42 s) | | L4 |

## Tangga teknik

- **Lite** — baris horizontal native (`overflow-x: auto` + `scroll-snap`), tanpa tilt, blur, atau spring. Skala tengah bisa ditambah dengan `animation-timeline: view(inline)` kalau browser target mendukung (cek dulu, belum diverifikasi untuk proyek ini). Ini juga jalur reduced-motion di Inti kode.
- **Standard (default)** — cutout + DOM transform per item per frame: wrap tanpa ujung, skala/brightness/blur dari posisi, wobble, spring lean per item, input wheel/drag/fling. Tidak ada WebGL, cukup untuk 8–16 item.
- **Rich** — label 3D seperti R07: Three.js 0.160.0 di-`import()` 1 s setelah mount, **satu** `WebGLRenderer` offscreen untuk semua item, `OrthographicCamera`, `LatheGeometry` (profil 17 titik, 128 segmen, miring 3°), texture label `RepeatWrapping` di S, offset UV lewat uniform, celah sambungan label 9% di-`discard`. Hasil render di-`drawImage` ke `<canvas>` milik tiap item, **hanya** saat offset berubah dan item terlihat. DPR dicap 3 dan total piksel semua canvas ≤ 12 MP. Gambar dasar memakai toples **tanpa** label.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Angka R07 apa adanya: tilt 10°, 4 slot, skala 0,55 → 1,35, wobble 18°, blur 4 px, wheel 1,15, drag 1,5, spring 70/9. Toples di latar polos dengan bentuk SVG di belakang. |
| 2 Refined | Scroll halaman menggerakkan rak (tidak ada wheel trap), `touch-action: pan-y`, reduced-motion jadi baris scroll-snap (R07 tetap menjalankan carousel), filter hanya ditulis saat berubah, item di luar layar dilewati, HUD menamai item tengah, `deltaMode` ditangani. |
| 3 Adapted | Objek brand (buku dengan spine, botol, vinyl) dengan wobble disesuaikan bentuknya. Badge teks melingkar berputar ikut rak, item tengah mendapat bayangan lantai, dan HUD menyebut satu fakta pendek item itu. |
| 4 Remix | Gabung dengan `pick-and-inspect`: klik item, item terbang (2 s, `cubic-bezier(.22,1,.36,1)`) ke panel detail. Atau dengan `variant-spin-swap`: item yang berhenti di tengah berputar dan menampilkan varian rasanya. |
| 5 Experimental | Label 3D yang berputar di permukaan toples (Rich), twist dari kecepatan dan cursor. Atau buah/bahan jatuh dengan fisika (Matter 0.20.0, gravity ±3,5 seperti slider Dispensa R07) di belakang item yang di-hover. |

## Aset

| File | ID (`assets.md`) | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `item-<id>.webp` (item 1) | `variant-set` | WebP alpha, tinggi 1200–1600, ≤ 300 KB, objek mengisi ±85% tinggi kanvas, kanvas sama untuk semua item | `Studio product photograph like a 1970s Italian deli catalogue: a single glass jar of <product> with a plain metal lid, standing upright, seen straight on at eye level, filling 85% of the frame height, centred. Isolated on a pure flat white background, no shadow on the background, soft window light from the left. The label is a plain <colour> paper band with a small illustration of <ingredient>, no lettering. <palette>. No text, no letters, no words, no watermark, no signature.` |
| `item-<id>.webp` (item 2…N) | `variant-set` | kanvas, kamera, cahaya, dan ukuran objek identik dengan item 1 | image2image dari item 1: `Same jar, same camera, same light, same framing and size in the frame. Only the contents and the label change: <product>, label colour <colour>, illustration of <ingredient>. Pure flat white background. No text, no letters, no words, no watermark, no signature.` |
| `jar-blank.webp` (Rich) | `cutout` | sama dengan item | image2image: `Same jar, same camera and light, with no label at all, clean glass showing the contents. Pure flat white background. No text, no letters, no words, no watermark, no signature.` |
| `label-<id>.webp` (Rich) | `texture` | label datar terbentang, rasio keliling : tinggi label | artwork label asli dari brand. Jangan generate label berisi teks. |
| `badge.svg`, bentuk latar | code | SVG `textPath` + path organik, warna `currentColor` | code-only |

Catatan rute: tidak butuh video. Konsistensi set paling penting: buat item 1 sampai benar, lalu semua item lain image2image dari gambar itu (OpenArt edit dengan reference, Flow Nano Banana edit, atau `gen_image.py --ref item-1.png`). **Toples kaca jangan di latar hijau**: hijau tembus kaca dan ikut terhapus saat `media_prep.sh key`, hasilnya bolong. Pakai OpenAI `--transparent`, atau latar putih polos lalu `key` dengan `0xffffff` dan cek tepi kaca di latar gelap. Untuk buku, generate spine dan cover dari depan dengan kamera lurus.

## Markup

```html
<!-- --scroll-length = 100vh + (products − 1) × 60vh; 8 products here -->
<section class="section section--pinned" id="shelf" data-section="shelf" aria-labelledby="shelf-title"
  style="--scroll-length: calc(100vh + 7 * 60vh)">
  <div class="sticky">
    <div class="grid" data-layout="track">
      <div class="copy">
        <p class="eyebrow">Fig. 03 — The pantry</p>
        <h2 id="shelf-title" class="headline">Eight jars, one Sicilian summer</h2>
      </div>
      <div class="aside">   <!-- track wireframe: explainer + hint on the right, above the shelf -->
        <p class="explainer">Scroll or drag the shelf. The jar in the middle steps forward and the counter names it.</p>
        <span class="hint" data-hint>Scroll, drag or ←/→</span>
      </div>
      <div class="stage shelf" data-reveal aria-label="Product shelf">
        <svg class="shelf__badge" viewBox="0 0 200 200" aria-hidden="true"><!-- circular textPath --></svg>
        <div class="shelf__track" data-track>
          <!-- <button> when there are no product pages (tap = bring it to the middle); <a href> only with real pages -->
          <button class="shelf__item" type="button" data-name="Caponata" aria-label="Caponata">
            <img src="assets/item-caponata.webp" alt="Caponata jar" draggable="false"></button>
          <button class="shelf__item" type="button" data-name="Pistachio pesto" aria-label="Pistachio pesto">
            <img src="assets/item-pesto.webp" alt="Pistachio pesto jar" draggable="false" loading="lazy"></button>
          <!-- one per product; JS clones them until there are 8 -->
        </div>
      </div>
      <div class="hud hud--steps" aria-live="polite"><span class="hud__title">On the shelf</span>
        <span class="hud__label" data-hud-label>Caponata</span><span class="hud__bar" data-hud-bar></span>
        <span class="hud__count" data-hud-count>01 / 08 jars</span>
        <ol class="hud__steps"><li>Caponata</li><li>Pistachio pesto</li><!-- one per real product --></ol></div>
    </div>
  </div>
</section>
```

```css
.shelf { touch-action: pan-y; cursor: grab; user-select: none; }
#shelf .aside { display: grid; justify-items: start; gap: var(--s-4); }
.shelf__track { position: absolute; inset: 0; rotate: var(--shelf-angle, 10deg); }          /* R07 */
.shelf__item { position: absolute; left: 0; top: 50%; width: var(--w); height: var(--h); will-change: transform;
  padding: 0; border: 0; background: none; cursor: inherit;
  transform-origin: 50% calc(var(--base, 1) * 100%); }   /* rocks and grows from the object's base, not the canvas centre */
.shelf__item img { position: relative; width: 100%; height: 100%; object-fit: contain; }
.shelf__item::before {   /* contact shadow under the base (CSS, never baked into the cutout) */
  content: ""; position: absolute; left: 50%; top: calc(var(--base, 1) * 100%); width: calc(var(--fill, 1) * 120%); height: 5%;
  translate: -50% -50%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--ink) 42%, transparent), transparent); }
.shelf__item:focus-visible { outline-offset: -12px; border-radius: var(--radius-2); }
.shelf__badge { position: absolute; right: var(--margin); top: 0; width: clamp(96px, 12vw, 180px); rotate: var(--turn, 0deg); }
/* Reduced motion / Lite: a plain scroll-snap row, no clones */
.shelf.is-static .shelf__track { position: relative; rotate: none; display: flex; align-items: center; gap: var(--s-5);
  height: 100%; overflow-x: auto; scroll-snap-type: x mandatory; padding-inline: var(--margin); }
.shelf.is-static .shelf__item { position: static; flex: 0 0 auto; width: clamp(120px, 22vw, 260px); height: 80%; scroll-snap-align: center; transform: none; }
.shelf.is-static [data-clone] { display: none; }
```

## Inti kode

```js
import { defineSection, damp, clamp, createSpring } from './motion-core.js';
import { bindDrag } from './pointer-kit.js';
import { hud, armHint, scrollDriver, pad } from './kit.js';

const CONFIG = {
  slots: [4, 3, 3], spacing: [0.92, 1.265, 1.15], // per stage width / × slot: desktop, tablet, phone (R07)
  size: 0.616,                                   // OBJECT width = slot × 0.616 (R07: 0.536 × 1.15, jar filled its canvas)
  ratio: 1200 / 896, fill: 0.36, base: 0.91,     // cutout canvas h/w; object width share + base line (media_prep.sh bbox)
  maxH: 0.6,                                     // item box height cap × stage height (centre item × 1.35 stays inside)
  scale: [0.55, 1.35], bright: [0.7, 1.1],       // edge → centre along sin(π·x) (R07)
  blurMax: [4, 4, 2], speedBlur: [3.2, 3.2, 1.6],// px from slot distance², px × speed² (R07)
  wobble: 18, spread: 0.088,                     // deg sway over 3 slots (tall bottles: 10–12); tanh warp around the centre (R07)
  jitter: [-0.053, 0.043, -0.031, 0.022, 0.048, -0.017], // × item height (R07 starts -0.053, 0.043; the rest is ours)
  wheel: 1.15, drag: 1.5, fling: 1.5 * 190, flingCap: 3.5, // shelf px per input px; release clamp(v px/ms) × 285 (R07)
  follow: [4, 11],                               // damp lambda idle / dragging (R07 idle 2.3 lagged behind the scroll)
  settle: 220,                                   // ms of scroll rest → ease the nearest item to the middle (0 = free, R07)
  stiffness: 70, damping: 9, lean: 6, squash: 0.05, speedRef: 2400, // per-item spring, deg, scale loss, px/s (R07)
  badge: [-0.012, -0.012, -0.03], minItems: 8,  // deg badge turn per px of travel; clone up to 8 (R07)
  unit: 'jars',                                  // HUD value unit
};

defineSection(document.querySelector('[data-section="shelf"]'), (ctx) => {
  const stage = ctx.el.querySelector('.stage'), track = ctx.el.querySelector('[data-track]'), real = [...track.children];
  while (track.children.length < CONFIG.minItems) real.forEach((n) => {     // the endless loop needs >= 8 items
    const c = n.cloneNode(true); c.dataset.clone = ''; c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; track.append(c);
  });
  const items = [...track.children].map((el, i) => ({ el, i, img: el.querySelector('img'), bl: -1, br: -1, off: false,
    spring: createSpring({ stiffness: CONFIG.stiffness * (0.85 + 0.3 * ((i * 0.618) % 1)), damping: CONFIG.damping }) }));
  const N = real.length, driver = scrollDriver(ctx.el, { steps: N }), setHud = hud(ctx.el);
  const used = armHint(ctx.el, ['pointerdown', 'keydown']);                   // not on hover; scroll calls used()
  let H = 0, prev = 0, dragging = false, tier = 0, vw = 1, gap = 1, w = 1, h = 1, loop = 1, lastScroll = 0, settled = true;
  const toP = (px) => px / ((N - 1) * gap);       // shelf px → section progress: scroll stays the single state
  track.style.setProperty('--fill', CONFIG.fill); track.style.setProperty('--base', CONFIG.base);

  const onWheel = (e) => {                         // only HORIZONTAL wheel/trackpad; vertical wheel = native page scroll
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerWidth : 1;
    e.preventDefault(); used(); driver.nudge(toP(e.deltaX * unit * CONFIG.wheel));
  };
  const onKey = (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); driver.seekStep(driver.step + k); } };
  const onClick = (e) => {                         // tap/Enter on an item (a <button>): bring it to the middle
    const el = e.target.closest('.shelf__item'); if (!el || ctx.reduced) return;
    driver.seekStep(items.findIndex((it) => it.el === el) % N);
  };
  const onScroll = () => { lastScroll = performance.now(); settled = false; };
  const unbind = ctx.reduced ? () => {} : bindDrag(stage, {
    onStart: () => { dragging = true; },
    onMove: (dx, dy) => { if (Math.abs(dx) > Math.abs(dy)) driver.nudge(toP(-dx * CONFIG.drag)); },
    onEnd: (v) => {                                // fling: glide on by smooth-scrolling further
      dragging = false;
      if (v.x) driver.seek(driver.p + toP(-clamp(v.x / 1000, -CONFIG.flingCap, CONFIG.flingCap) * CONFIG.fling));
    },
  });
  if (!ctx.reduced) { stage.addEventListener('wheel', onWheel, { passive: false }); ctx.el.addEventListener('keydown', onKey); }
  track.addEventListener('click', onClick); addEventListener('scroll', onScroll, { passive: true });

  return {
    onResize() {
      tier = innerWidth >= 1200 ? 0 : innerWidth >= 768 ? 1 : 2; vw = stage.clientWidth;
      const slot = vw / CONFIG.slots[tier]; gap = slot * CONFIG.spacing[tier]; loop = items.length * gap;
      h = Math.min((slot * CONFIG.size / CONFIG.fill) * CONFIG.ratio, stage.clientHeight * CONFIG.maxH); w = h / CONFIG.ratio; // sized by the object, not the canvas
      track.style.setProperty('--w', `${w}px`); track.style.setProperty('--h', `${h}px`);
    },
    update(dt) {
      const p = driver.p; if (p > 0.02) used();
      if (CONFIG.settle && !settled && !dragging && p > 0 && p < 1 && performance.now() - lastScroll > CONFIG.settle) {
        settled = true; if (Math.abs(p * (N - 1) - driver.step) > 0.02) driver.seekStep(driver.step);   // every stop = one named product
      }
      H = damp(H, -p * (N - 1) * gap, CONFIG.follow[dragging ? 1 : 0], dt);   // scroll position → shelf offset
      const vel = (H - prev) / Math.max(dt, 1e-3), speed = Math.min(1, Math.abs(vel) / CONFIG.speedRef); prev = H;
      let best = items[0], bestD = Infinity;
      for (const it of items) {
        let x = (it.i * gap + vw / 2 + H + 2 * w) % loop; if (x < 0) x += loop; x -= 2 * w;   // endless wrap; item k centred at H = −k·gap
        const off = x < -w || x > vw + w;
        if (off !== it.off) { it.off = off; it.el.style.visibility = off ? 'hidden' : ''; }
        if (off) continue;
        const q = x / vw, mid = q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0, d = Math.abs(x - vw / 2) / gap;
        const xs = (q + CONFIG.spread * Math.tanh((q - 0.5) / 0.16)) * vw;            // opens space around the centre item
        it.spring.set(-Math.sign(vel) * speed * CONFIG.lean); const lean = it.spring.step(dt);
        const s = (CONFIG.scale[0] + (CONFIG.scale[1] - CONFIG.scale[0]) * mid) * Math.max(0, 1 - 0.1 * d) * (1 - CONFIG.squash * speed);
        const rot = Math.sin(((it.i * gap + H) / (3 * gap)) * 2 * Math.PI) * CONFIG.wobble + lean;
        it.el.style.transform = `translate(${(xs - w / 2).toFixed(1)}px, ${(CONFIG.jitter[it.i % CONFIG.jitter.length] * h - h / 2).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
        it.el.style.zIndex = String(100 - Math.round(d * 10));                       // the middle item stands in front
        const bl = Math.min(CONFIG.blurMax[tier], d * d) + speed * speed * CONFIG.speedBlur[tier];
        const br = CONFIG.bright[0] + (CONFIG.bright[1] - CONFIG.bright[0]) * mid;
        if (Math.abs(bl - it.bl) > 0.05 || Math.abs(br - it.br) > 0.01) {             // filters repaint: write only on change
          it.bl = bl; it.br = br; it.img.style.filter = `brightness(${br.toFixed(2)}) blur(${bl.toFixed(2)}px)`;
        }
        if (d < bestD) { bestD = d; best = it; }
      }
      const n = best.i % N;
      setHud(real[n].dataset.name, p, `${pad(n + 1)} / ${pad(N)} ${CONFIG.unit}`, n);
      ctx.el.style.setProperty('--turn', `${(H * CONFIG.badge[tier]).toFixed(1)}deg`);
    },
    renderStatic() { stage.classList.add('is-static'); setHud(real[0].dataset.name, 0, `01 / ${pad(N)} ${CONFIG.unit}`, 0); },
    destroy() {
      unbind(); stage.removeEventListener('wheel', onWheel); ctx.el.removeEventListener('keydown', onKey);
      track.removeEventListener('click', onClick); removeEventListener('scroll', onScroll);
    },
  };
});
```

Catatan: `best` hanya membaca jarak yang sudah dihitung, dan `driver.p` dibaca sekali di awal frame sebelum style ditulis. Ukuran stage dibaca di `onResize` saja. `settle` menggantikan rak bebas R07: setelah scroll diam 220 ms, produk terdekat meluncur ke tengah, jadi tiap berhenti = satu produk yang dinamai HUD (Halo memakai ini, `settle: 0` mengembalikan rak bebas).

**Variant: caption di bawah item tengah (Halo).** Kalau tiap produk punya satu kalimat manfaat, taruh `<div class="shelf__caption">` di stage dengan satu `<p>` per produk yang ditumpuk di satu grid cell (`grid-area: 1 / 1`, hanya `.is-on` terlihat), jadi tingginya tidak berubah saat berganti. Turunkan baris rak sedikit ke atas (`lift: −0.08` × tinggi stage di `translate` Y) supaya caption muat. Opsional L2: `--bg` bergeser ke warna produk tengah (`data-tint` per item, campur dua tetangga), dengan semua tint lolos ≥ 4,5:1 untuk `--ink-dim`.

## Mobile, touch & reduced-motion

- Scroll adalah jalur utama di semua perangkat: scroll vertikal biasa menggeser rak satu produk per `--scroll-length` langkah, jadi pengunjung yang hanya scroll tetap melihat semua toples.
- Touch: drag horizontal + fling lewat `bindDrag` → `driver.nudge`/`seek`, jadi jari ikut menggeser posisi scroll. Stage memakai `touch-action: pan-y` (bukan `none` seperti R07): swipe vertikal tetap menggulir halaman (dan menggerakkan rak lewat scroll), drag horizontal masuk ke rak.
- Phone (< 768 px): 3 slot, spacing 1,15, blur maks 2 px, blur gerak 1,6, badge −0,03°/px (angka phone R07 ≤ 480 px). Kalau perangkat target lemah, set `blurMax` 0 di phone.
- Wheel: wheel vertikal tidak ditangani sama sekali; ia menggulir halaman dan scroll itulah yang menggerakkan rak. Tidak ada `preventDefault` vertikal, tidak ada scroll trapping. Hanya wheel horizontal (trackpad, shift+wheel) yang di-`preventDefault` (supaya tidak memicu back-swipe browser) lalu diteruskan ke `driver.nudge`.
- Reaksi cursor dan hover (Rich) hanya untuk `ctx.fine`, sama seperti R07.
- Reduced-motion: starter membatalkan pin (tinggi auto), dan `renderStatic` mengubah rak jadi baris horizontal scroll-snap biasa: tanpa tilt, blur, wobble, spring, dan klon disembunyikan. Drag/wheel/keys tidak dipasang; baris native yang di-scroll. R07 hanya mematikan parallax dan twist label; carousel, scaling, dan intro tetap jalan.
- Keyboard: item adalah `<button>` (atau `<a>` kalau ada halaman produk), bisa di-Tab; Enter/tap memanggil `seekStep` ke produk itu, ←/→ saat fokus di dalam section ke produk sebelah. Halo juga memasang `focusin` → `seekStep`, jadi Tab ke botol menggeser botol itu ke tengah (sarankan kalau rak lebih lebar dari layar). Klon diberi `aria-hidden` + `tabindex="-1"` supaya tidak dibaca dua kali.
- `defineSection` menghentikan loop saat section tidak terlihat (R07 menjalankan rAF terus walau idle).

## Jebakan

- **Wheel menjebak scroll halaman.** R07 memakai wheel non-passive + `preventDefault` + `touch-action: none`, aman di sana karena homepage-nya tidak punya scroll native. Di landing page, cara itu mengunci user di dalam rak. Di sini rak di-pin dan digerakkan scroll halaman itu sendiri, jadi wheel vertikal tidak perlu ditangkap; `touch-action: pan-y`.
- **Dua sumber kebenaran.** Kalau drag/wheel menulis `target` sendiri (seperti R07), scroll berikutnya melompat balik. Semua input lewat `driver.nudge`/`seek`/`seekStep`; `H` hanya mengejar `driver.p`.
- **Ujung loop di scroll.** Scroll punya awal dan akhir (produk 1 → produk N), sedangkan visual rak tetap tanpa ujung (klon mengisi kiri produk 1). Jangan memetakan scroll ke `loop` penuh: klon akan ikut dihitung sebagai langkah dan HUD mengulang nama.
- **Filter per item per frame mahal.** `blur()` + `brightness()` di setiap item memicu repaint (R07 sendiri mencatatnya). Tulis hanya saat nilainya berubah, lewati item di luar layar, dan turunkan blur di phone.
- **Layout read per frame.** R07 memanggil `getBoundingClientRect()` section tiap frame selama parallax aktif. Ukur di `onResize`.
- **Item kurang dari 8.** Ujung loop terlihat kosong atau item muncul tiba-tiba. Gandakan sampai ≥ 8 (R07) dan tandai klon untuk screen reader.
- **Ukuran dari kanvas.** Cutout dengan banyak ruang kosong (botol ramping di kanvas 3:4) tampil kecil kalau lebar item = slot × size. Ukur objek dengan `media_prep.sh bbox`, isi `fill`/`base`; `transform-origin` di `base` membuat item bergoyang dan membesar dari dasarnya, bukan dari tengah kanvas.
- **`<a>` tanpa halaman.** Link ke `#` atau halaman yang tidak ada = tab stop palsu. Tanpa halaman produk, item adalah `<button>` yang membawa produk itu ke tengah.
- **Klik setelah drag membuka link.** R07 memblok `click` di fase capture; `bindDrag` sudah melakukannya. Drag gambar/link native di desktop juga sudah dicegah starter (`bindDrag` membatalkan pointerdown mouse di `<img>`, `style.css` memberi `-webkit-user-drag: none`); `draggable="false"` di `<img>` tetap dipasang sebagai cadangan. Tap tetap membuka link.
- **Spring yang sama untuk semua item.** Rak bergerak seperti satu papan kaku. Variasikan stiffness per index dengan golden ratio (R07).
- **`deltaMode` baris.** Sebagian browser (Firefox dengan mouse wheel) mengirim delta dalam baris, bukan piksel. Kalikan 16.
- **Label 3D dengan banyak context.** Satu canvas WebGL per toples cepat mentok di batas context browser. R07 memakai satu renderer offscreen bergantian untuk semua label; ikuti itu di Rich.
- **Toples kaca di latar hijau.** Chroma key ikut menghapus warna di balik kaca. Lihat catatan rute.
- **"Library buku" belum pasti.** Catatan R07 menyebut tim mungkin memaksudkan rak toples ini atau stack kartu di `/en/experience`. Pola ini mengikuti rak toples. Untuk rasa "membalik halaman", pakai `page-turn-book`.
