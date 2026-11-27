# `object-shelf` — rak miring tanpa ujung yang digeser wheel/drag

| | |
| --- | --- |
| **Referensi** | R07 — Agrumea Farm ([agrumeafarm.it/en](https://www.agrumeafarm.it/en)) · hero homepage, "jar shelf carousel" (`HomeHero`, `.jar-slider`) |
| **Menjelaskan** | rangkaian produk: "semua yang kami buat", satu per satu lewat di tengah |
| **Cocok untuk** | selai/saus dalam toples, kopi/teh kemasan, buku (spine di rak), vinyl, botol parfum, sneaker satu koleksi |
| **Template layout** | `track` (header di atas, rak full-bleed, HUD di bawah) |
| **Trigger** | drag/fling (mouse + touch) · wheel horizontal · wheel vertikal hanya kalau halaman tidak bisa di-scroll |
| **Teknik default** | Standard — cutout + DOM transform per item (wrap tanpa ujung, skala/blur dari posisi, spring per item), tanpa WebGL |

## Story contract

- Selai: "Interaksi ini menunjukkan **delapan rasa selai dalam satu rak** dengan cara **drag atau scroll rak miring, toples di tengah maju dan membesar**; penonton belajar **ragam rasa dan nama tiap toples**."
- Penerbit buku: "Interaksi ini menunjukkan **koleksi buku musim ini** dengan cara **geser rak, buku bergoyang seperti di rak sungguhan dan judul di tengah dinamai HUD**; penonton belajar **judul apa saja yang terbit**."

```
eyebrow:   Fig. 03 — The pantry
headline:  Eight jars, one Sicilian summer
explainer: Drag the shelf. The jar in the middle steps forward and the counter names it.
hint:      Drag the shelf   (halaman satu layar: Scroll or drag)
hud:       Caponata · ▬▬▬──── · 03 / 08
```

## Anatomi

1. Layer belakang: `--bg` + bentuk organik SVG (opsional) dan badge teks melingkar yang berputar mengikuti posisi rak.
2. Track: satu container yang diputar **10°**, jadi barisan objek berjalan diagonal seperti buku di rak miring.
3. Item: `<a>` berisi satu `<img>` cutout. Per frame, posisi tiap item dihitung ulang dari offset rak `H` dengan wrap modulo (loop tanpa ujung, minimal 8 item; produk digandakan kalau kurang).
4. Dari posisi itu: skala naik di tengah (0,55 → 1,35), brightness 0,7 → 1,1, blur makin besar menjauhi tengah, goyang ±18° berbentuk sinus, offset Y tetap per index (barisan tidak rata), dan warp `tanh` yang memberi ruang di sekitar item tengah.
5. Dari kecepatan: semua item miring melawan arah gerak lewat spring per item (stiffness berbeda supaya tidak serempak), sedikit squash, dan blur gerak.
6. HUD: nama item terdekat ke tengah · posisi dalam loop · nomor produk asli (klon tidak dihitung).

## Angka dari referensi → CONFIG

| Parameter | Default (R07) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| Sudut track | 10° (`--jar-marquee-angle`), track di `top: 55%` | 0–14° | CSS var `--shelf-angle`, tidak dipakai JS |
| `slots` | 4 per lebar (tablet & phone 3) | 3–5 | `slot = lebar / slots` |
| `spacing` | × slot: 0,92 desktop · 1,265 tablet · 1,15 phone | 0,85–1,3 | |
| `size` | lebar item = slot × 0,536 × 1,15 | | |
| `ratio` | 1013 / 630 (foto toples R07), tinggi dicap 72% vh | | di sini dicap 72% tinggi stage; ganti dengan rasio cutout |
| `scale` | 0,55 tepi → 1,35 tengah, `sin(π·x)`, × (1 − 0,1 · jarak slot) | tengah 1,15–1,4 | |
| `bright` | 0,7 → 1,1 | | |
| `blurMax` | min(4 px, jarak slot²); phone 2 px | 0–4 px | 0 = Lite / perangkat lemah |
| `speedBlur` | + 3,2 px × speed² (phone 1,6) | | |
| `wobble` | ±18° sinus, periode 3 slot | 8–18° | buku: 4–8° (rekomendasi kita) |
| `spread` | 0,088 × `tanh((q − 0,5) / 0,16)` | 0–0,12 | |
| `jitter` | `[-0.053, 0.043, …]` × tinggi item | ±0,06 | R07 hanya tercatat dua nilai pertama; sisanya di kode rekomendasi kita |
| `wheel` / `drag` | `target −= delta × 1,15` / `target += dx × 1,5` | | delta = yang lebih besar dari deltaX/deltaY |
| `fling` | `clamp(v, ±3,5 px/ms) × 1,5 × 190` | | R07 mengukur v dengan EMA 0,72/0,28; `bindDrag` memakai jendela 100 ms (setara) |
| `follow` | smoothing `1 − exp(−k·dt)`: k = 2,3 idle, 11 saat drag | idle 2–4, drag 8–14 | sudah berbasis dt di R07 |
| Spring per item | stiffness 70 × (0,85 + 0,3 · frac(i · 0,618)), damping 9 | 60–120 / 8–14 | golden ratio supaya tidak serempak |
| `lean` / `squash` | maks 6° melawan arah / −5% skala | | |
| `speedRef` | 2400 px/s = kecepatan penuh (normalisasi twist label) | | |
| `badge` | putar `H × −0,012°/px` (phone −0,03) | | CSS var `--turn` |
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
| 2 Refined | Wheel tidak menjebak scroll halaman (`wheelY: 'auto'`), `touch-action: pan-y`, reduced-motion jadi baris scroll-snap (R07 tetap menjalankan carousel), filter hanya ditulis saat berubah, item di luar layar dilewati, HUD menamai item tengah, `deltaMode` ditangani. |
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
<section class="section" id="shelf" data-section="shelf" aria-labelledby="shelf-title">
  <div class="grid" data-layout="track">
    <div class="copy">
      <p class="eyebrow">Fig. 03 — The pantry</p>
      <h2 id="shelf-title" class="headline">Eight jars, one Sicilian summer</h2>
      <p class="explainer">Drag the shelf. The jar in the middle steps forward and the counter names it.</p>
      <span class="hint" data-hint>Drag the shelf</span>
    </div>
    <div class="stage shelf" data-reveal aria-label="Product shelf">
      <svg class="shelf__badge" viewBox="0 0 200 200" aria-hidden="true"><!-- circular textPath --></svg>
      <div class="shelf__track" data-track>
        <a class="shelf__item" href="products/caponata.html" data-name="Caponata">
          <img src="assets/item-caponata.webp" alt="Caponata jar" draggable="false"></a>
        <a class="shelf__item" href="products/pesto.html" data-name="Pistachio pesto">
          <img src="assets/item-pesto.webp" alt="Pistachio pesto jar" draggable="false"></a>
        <!-- one link per product; JS clones them until there are 8 -->
      </div>
    </div>
    <div class="hud" aria-live="polite"><span class="hud__label" data-hud-label>Caponata</span>
      <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>01 / 08</span></div>
  </div>
</section>
```

```css
.shelf { touch-action: pan-y; cursor: grab; user-select: none; }
.shelf__track { position: absolute; inset: 0; rotate: var(--shelf-angle, 10deg); }          /* R07 */
.shelf__item { position: absolute; left: 0; top: 50%; width: var(--w); height: var(--h); will-change: transform; }
.shelf__item img { width: 100%; height: 100%; object-fit: contain; }
.shelf__badge { position: absolute; right: var(--margin); top: 0; width: clamp(96px, 12vw, 180px); rotate: var(--turn, 0deg); }
/* Reduced motion / Lite: a plain scroll-snap row, no clones */
.shelf.is-static .shelf__track { position: relative; rotate: none; display: flex; align-items: center; gap: var(--s-5);
  height: 100%; overflow-x: auto; scroll-snap-type: x mandatory; padding-inline: var(--margin); }
.shelf.is-static .shelf__item { position: static; flex: 0 0 auto; width: clamp(120px, 22vw, 260px); height: 80%; scroll-snap-align: center; }
.shelf.is-static [data-clone] { display: none; }
```

## Inti kode

```js
import { defineSection, damp, clamp, createSpring } from './motion-core.js';
import { bindDrag } from './pointer-kit.js';
import { hud, armHint, pad } from './kit.js';

const CONFIG = {
  slots: [4, 3, 3], spacing: [0.92, 1.265, 1.15], // per stage width / × slot: desktop, tablet, phone (R07)
  size: 0.536 * 1.15, ratio: 1013 / 630,         // item width = slot × 0.616; height / width of the cutout (R07 jar)
  scale: [0.55, 1.35], bright: [0.7, 1.1],       // edge → centre along sin(π·x) (R07)
  blurMax: [4, 4, 2], speedBlur: [3.2, 3.2, 1.6],// px from slot distance², px × speed² (R07)
  wobble: 18, spread: 0.088,                     // deg sway over 3 slots; tanh warp around the centre (R07)
  jitter: [-0.053, 0.043, -0.031, 0.022, 0.048, -0.017], // × item height (R07 starts -0.053, 0.043; the rest is ours)
  wheel: 1.15, drag: 1.5, fling: 1.5 * 190, flingCap: 3.5, // input gains; release clamp(v px/ms) × 285 (R07)
  follow: [2.3, 11],                             // damp lambda idle / while dragging (R07)
  stiffness: 70, damping: 9, lean: 6, squash: 0.05, speedRef: 2400, // per-item spring, deg, scale loss, px/s (R07)
  badge: [-0.012, -0.012, -0.03], minItems: 8,  // deg badge turn per px of travel; clone up to 8 (R07)
  wheelY: 'auto',                                // vertical wheel moves the shelf only when the page itself can't scroll
};

defineSection(document.querySelector('[data-section="shelf"]'), (ctx) => {
  const stage = ctx.el.querySelector('.stage'), track = ctx.el.querySelector('[data-track]'), real = [...track.children];
  while (track.children.length < CONFIG.minItems) real.forEach((n) => {     // the endless loop needs >= 8 items
    const c = n.cloneNode(true); c.dataset.clone = ''; c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; track.append(c);
  });
  const items = [...track.children].map((el, i) => ({ el, i, img: el.querySelector('img'), bl: -1, br: -1, off: false,
    spring: createSpring({ stiffness: CONFIG.stiffness * (0.85 + 0.3 * ((i * 0.618) % 1)), damping: CONFIG.damping }) }));
  const setHud = hud(ctx.el), used = armHint(ctx.el, ['pointerdown', 'keydown']);   // not on hover
  let H = 0, target = 0, prev = 0, dragging = false, tier = 0, vw = 1, gap = 1, w = 1, h = 1, loop = 1;

  const onWheel = (e) => {
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1, side = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const yOk = CONFIG.wheelY === 'auto' ? document.documentElement.scrollHeight <= innerHeight + 1 : CONFIG.wheelY;
    if (!side && !yOk) return;                           // let the page scroll (R07 had no page scroll to protect)
    e.preventDefault(); used();
    target -= (side ? e.deltaX : e.deltaY) * unit * CONFIG.wheel;
  };
  const unbind = ctx.reduced ? () => {} : bindDrag(stage, {
    onStart: () => { dragging = true; },
    onMove: (dx) => { target += dx * CONFIG.drag; },
    onEnd: (v) => { dragging = false; target += clamp(v.x / 1000, -CONFIG.flingCap, CONFIG.flingCap) * CONFIG.fling; },
  });
  if (!ctx.reduced) stage.addEventListener('wheel', onWheel, { passive: false });

  return {
    onResize() {
      tier = innerWidth >= 1200 ? 0 : innerWidth >= 768 ? 1 : 2; vw = stage.clientWidth;
      const slot = vw / CONFIG.slots[tier]; gap = slot * CONFIG.spacing[tier]; loop = items.length * gap;
      h = Math.min(slot * CONFIG.size * CONFIG.ratio, stage.clientHeight * 0.58); w = h / CONFIG.ratio;   // R07: 72% of a full-screen hero; 58% keeps the 1.35× centre item inside our stage
      track.style.setProperty('--w', `${w}px`); track.style.setProperty('--h', `${h}px`);
    },
    update(dt) {
      H = damp(H, target, CONFIG.follow[dragging ? 1 : 0], dt);
      const vel = (H - prev) / Math.max(dt, 1e-3), speed = Math.min(1, Math.abs(vel) / CONFIG.speedRef); prev = H;
      let best = items[0], bestD = Infinity;
      for (const it of items) {
        let x = (it.i * gap + w / 2 + H + 2 * w) % loop; if (x < 0) x += loop; x -= 2 * w;   // endless wrap
        const off = x < -w || x > vw + w;
        if (off !== it.off) { it.off = off; it.el.style.visibility = off ? 'hidden' : ''; }
        if (off) continue;
        const q = x / vw, mid = q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0, d = Math.abs(x - vw / 2) / gap;
        const xs = (q + CONFIG.spread * Math.tanh((q - 0.5) / 0.16)) * vw;            // opens space around the centre item
        it.spring.set(-Math.sign(vel) * speed * CONFIG.lean); const lean = it.spring.step(dt);
        const s = (CONFIG.scale[0] + (CONFIG.scale[1] - CONFIG.scale[0]) * mid) * Math.max(0, 1 - 0.1 * d) * (1 - CONFIG.squash * speed);
        const rot = Math.sin(((it.i * gap + H) / (3 * gap)) * 2 * Math.PI) * CONFIG.wobble + lean;
        const y = CONFIG.jitter[it.i % CONFIG.jitter.length] * h;
        it.el.style.transform = `translate(${(xs - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
        const bl = Math.min(CONFIG.blurMax[tier], d * d) + speed * speed * CONFIG.speedBlur[tier];
        const br = CONFIG.bright[0] + (CONFIG.bright[1] - CONFIG.bright[0]) * mid;
        if (Math.abs(bl - it.bl) > 0.05 || Math.abs(br - it.br) > 0.01) {             // filters repaint: write only on change
          it.bl = bl; it.br = br; it.img.style.filter = `brightness(${br.toFixed(2)}) blur(${bl.toFixed(2)}px)`;
        }
        if (d < bestD) { bestD = d; best = it; }
      }
      const n = best.i % real.length;
      setHud(real[n].dataset.name, ((-H / loop) % 1 + 1) % 1, `${pad(n + 1)} / ${pad(real.length)}`);
      ctx.el.style.setProperty('--turn', `${(H * CONFIG.badge[tier]).toFixed(1)}deg`);
    },
    renderStatic() { stage.classList.add('is-static'); setHud(real[0].dataset.name, 0, `01 / ${pad(real.length)}`); },
    destroy() { unbind(); stage.removeEventListener('wheel', onWheel); },
  };
});
```

Catatan: `best` hanya membaca jarak yang sudah dihitung, jadi tidak ada layout read di loop. Ukuran stage dibaca di `onResize` saja.

## Mobile, touch & reduced-motion

- Touch: drag horizontal + fling lewat `bindDrag`. Stage memakai `touch-action: pan-y` (bukan `none` seperti R07), jadi swipe vertikal tetap menggulir halaman dan drag horizontal masuk ke rak.
- Phone (< 768 px): 3 slot, spacing 1,15, blur maks 2 px, blur gerak 1,6, badge −0,03°/px (angka phone R07 ≤ 480 px). Kalau perangkat target lemah, set `blurMax` 0 di phone.
- Wheel: `wheelY: 'auto'` berarti wheel vertikal hanya menggerakkan rak kalau halaman sendiri tidak bisa di-scroll (section satu layar, seperti homepage R07). Di landing page, rak bergerak lewat drag dan wheel horizontal (trackpad, shift+wheel), dan hint berbunyi "Drag the shelf". Di halaman satu layar, hint boleh "Scroll or drag".
- Reaksi cursor dan hover (Rich) hanya untuk `ctx.fine`, sama seperti R07.
- Reduced-motion: `renderStatic` mengubah rak jadi baris horizontal scroll-snap biasa: tanpa tilt, blur, wobble, spring, dan klon disembunyikan. R07 hanya mematikan parallax dan twist label; carousel, scaling, dan intro tetap jalan.
- Keyboard: item adalah `<a>` asli, bisa di-Tab. Klon diberi `aria-hidden` + `tabindex="-1"` supaya tidak dibaca dua kali.
- `defineSection` menghentikan loop saat section tidak terlihat (R07 menjalankan rAF terus walau idle).

## Jebakan

- **Wheel menjebak scroll halaman.** R07 memakai wheel non-passive + `preventDefault` + `touch-action: none`, aman di sana karena homepage-nya tidak punya scroll native. Di landing page, cara itu mengunci user di dalam rak. Pakai `wheelY: 'auto'` dan `touch-action: pan-y`.
- **Filter per item per frame mahal.** `blur()` + `brightness()` di setiap item memicu repaint (R07 sendiri mencatatnya). Tulis hanya saat nilainya berubah, lewati item di luar layar, dan turunkan blur di phone.
- **Layout read per frame.** R07 memanggil `getBoundingClientRect()` section tiap frame selama parallax aktif. Ukur di `onResize`.
- **Item kurang dari 8.** Ujung loop terlihat kosong atau item muncul tiba-tiba. Gandakan sampai ≥ 8 (R07) dan tandai klon untuk screen reader.
- **Klik setelah drag membuka link.** R07 memblok `click` di fase capture; `bindDrag` sudah melakukannya. Drag gambar/link native di desktop juga sudah dicegah starter (`bindDrag` membatalkan pointerdown mouse di `<img>`, `style.css` memberi `-webkit-user-drag: none`); `draggable="false"` di `<img>` tetap dipasang sebagai cadangan. Tap tetap membuka link.
- **Spring yang sama untuk semua item.** Rak bergerak seperti satu papan kaku. Variasikan stiffness per index dengan golden ratio (R07).
- **`deltaMode` baris.** Sebagian browser (Firefox dengan mouse wheel) mengirim delta dalam baris, bukan piksel. Kalikan 16.
- **Label 3D dengan banyak context.** Satu canvas WebGL per toples cepat mentok di batas context browser. R07 memakai satu renderer offscreen bergantian untuk semua label; ikuti itu di Rich.
- **Toples kaca di latar hijau.** Chroma key ikut menghapus warna di balik kaca. Lihat catatan rute.
- **"Library buku" belum pasti.** Catatan R07 menyebut tim mungkin memaksudkan rak toples ini atau stack kartu di `/en/experience`. Pola ini mengikuti rak toples. Untuk rasa "membalik halaman", pakai `page-turn-book`.
