# `page-turn-book` — buku yang dibaca dengan scroll atau di-swipe

| | |
| --- | --- |
| **Referensi** | R03 — The Varnish ([dribbble-shot.elx.onl/the-varnish](https://dribbble-shot.elx.onl/the-varnish/)) · Room VII "Turn the pages yourself": buku katalog 3D yang halamannya membalik oleh scroll |
| **Menjelaskan** | menelusuri isi berurutan: katalog, menu, lookbook, laporan tahunan, cerita bergambar |
| **Cocok untuk** | menu musiman restoran, lookbook fashion, katalog furnitur/keramik, buku resep brand, company profile / annual report, buku cerita anak |
| **Template layout** | `center` di dalam section pinned (header di atas, buku selebar stage, HUD di bawah) |
| **Trigger** | scroll (pinned) · drag/swipe horizontal dengan fling · tap kiri/kanan · tombol · panah keyboard |
| **Teknik default** | Standard — CSS 3D: tiap halaman = rantai 2–3 strip bersarang (ilusi lengkung); Lite = 1 strip |

R03 **tidak** punya swipe/drag: di kodenya tidak ada handler pointer untuk buku, "swipe" di HP hanyalah scroll sentuh. Pola ini menambahkan drag + fling + snap + keyboard, dan semua input itu menggeser posisi scroll (`scrollDriver` di `kit.js`), jadi scroll tetap satu-satunya state.

## Story contract

- Restoran: "Interaksi ini menunjukkan **menu musim semi** dengan cara **scroll atau swipe membalik halaman buku menu**; penonton belajar **empat course dan bahan utamanya**."
- Fashion: "Interaksi ini menunjukkan **lookbook koleksi kapsul** dengan cara **halaman dibalik satu per satu, tiap spread satu look**; penonton belajar **cara memadukan 4 item inti**."

```
eyebrow:   Fig. 07 — The spring menu
headline:  Four courses, one season
explainer: Scroll to read the menu page by page, or swipe a page across with your finger.
hint:      Scroll or swipe
hud:       Menu · Mains · Spread 03 of 05   + langkah: 01 Cover · 02 Starters · 03 Mains · 04 Desserts · 05 Back
```

## Anatomi

Urutan yang dilihat penonton (mode pinned):

1. Buku tertutup, miring 54° seperti tergeletak di meja, cover di tengah stage.
2. Scroll 0 → 0.14: buku "ditegakkan" ke 14°. Scroll 0.12 → 0.24: cover terbuka dan buku bergeser setengah halaman sehingga spread berada di tengah.
3. Tiap turn berikutnya (0.32–0.44, 0.52–0.64, 0.72–0.84): halaman kanan terangkat dari spine, **melengkung paling kuat di tengah turn**, lalu rebah di tumpukan kiri. Di antara turn ada jeda: spread diam dan bisa dibaca.
4. Kapan saja: drag/swipe horizontal memegang halaman langsung; lepas → fling diproyeksikan lalu snap ke halaman terdekat (maks ±1 dari awal drag). Tap setengah kanan = maju, kiri = mundur. ←/→ saat buku fokus. Setiap snap memarkir scrollbar di jeda spread tujuan (`drive.seek`, instan, tidak terlihat karena frame sticky), jadi scroll berikutnya melanjutkan dari halaman itu.
5. HUD `hud--steps`: judul "Menu", nama spread (berganti di tengah turn), `Spread 03 of 05`, dan daftar nama spread (yang aktif menyala).

Layer (belakang → depan): `.book-stage` (perspective) → `.book` (rotateX tilt + geser) → `.leaf` × N (translateZ tumpukan + rotateY di spine) → `.strip` bersarang (rotateY relatif = lengkung) → `.face--front` / `.face--back` (isi halaman, iris per strip) + `::after` bayangan facet → tombol prev/next → HUD.

## Angka dari referensi → CONFIG

| Parameter | Default (R03) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `--scroll-length` | 620vh | 400–620vh | rumus: `100vh + turn × 100vh` (4 turn = 500vh, ±100vh per spread). Kalau jumlah leaf berubah, ubah juga `turns` |
| `turns` | `[[.12,.24],[.32,.44],[.52,.64],[.72,.84]]` | lebar 0.10–0.14, jeda ≥ 0.06 | R03: lebar 0.12, jeda 0.08. Jumlah window = jumlah leaf |
| `tilt` / `tiltDeg` | range [0, 0.14]; kamera 0.95 → 0.24 rad dari top-down | 40–60° → 0–20° | di CSS jadi `rotateX` buku (54° → 14°). Mode tanpa pin langsung 14° |
| geser buku | `x = −0.5 × (1 − turn0)` lebar halaman | | buku tertutup di tengah, spread terbuka di tengah |
| easing turn | smoothstep lalu easeInOutCubic; caption ganti di tengah turn | | spring menggantikan ease kedua; caption = `Math.round(pos)` |
| `curl` | bone i: `sin(πn) · 0.09 · stiffness · (i/30)^0.8` rad, 30 bone | 30–90° | dijumlahkan = 88° lengkung total di tengah turn |
| `coverStiffness` | 0.15 (halaman biasa 1) | 0.1–0.3 | cover hampir kaku |
| `stackGap` | z `lerp(−i·0.014, −(count−1−i)·0.014, n)` | 0.005–0.02 × lebar halaman | mencegah z-fighting antar leaf |
| rasio halaman | `BoxGeometry(1, 1.5, …)`, tekstur 1024×1536 | | halaman 2:3, spread 4:3 |
| perspective | kamera fov 32 | | CSS `perspective ≈ 1.74 × tinggi stage` (= 0.5 / tan 16°) |
| ambang drag | 6 px (bola galeri R03 Room II) | 6 mouse / ±10 touch | sudah di `bindDrag` |
| `dragGain` / `throwTime` | — (R03 tanpa drag) | 0.4–1 / 0.15–0.3 s | rekomendasi 0.5 (tepi bebas ±di bawah jari) / 0.2 s |
| `spring` | — | stiffness 120–220, damping 20–30 | rekomendasi 170 / 26 (ζ ≈ 1.0): kertas tidak memantul |
| `strips` / `shade` | — (Rich R03: 30 segmen) | 1–3 / 0.2–0.45 | 1 = Lite, 3 = Standard, HP maks 2; shade 0.35 = rekomendasi |

## Tangga teknik

- **Lite** — `strips: 1`. Satu kartu dua sisi per leaf (`rotateY` di spine, `backface-visibility`), bayangan facet yang menggelap di tengah turn, `translateZ` untuk urutan tumpukan. Jalan mulus di HP lama.
- **Standard (default)** — `strips: 2–3`. Leaf dipecah jadi strip bersarang yang masing-masing berputar relatif ke induknya, persis rantai bone R03 tapi di CSS. Bobot lengkung `(k/(S−1))^0.8` mengikuti falloff bone R03, jadi tepi bebas tertinggal di belakang spine. Isi halaman (gambar + teks HTML) diiris per strip, tetap tajam di DPR berapa pun.
- **Rich** — Three.js 0.160 (import map): tiap halaman `SkinnedMesh` dari `BoxGeometry(1, 1.5, t, 30, 2)` digeser +0.5 di X (pivot di spine), 31 bone berjarak 1/30, tebal 0.006 (cover 0.022), tepi `#d9c49a` (cover `#2a1810`). Bone 0 `rotation.y = −π·n − lift`, bone lain kumulatif seperti tabel. Lift halaman dalam saat cover dibuka `turn0 · 0.14 · cos(πn)` di 4 bone pertama. Tekstur Canvas 2D 1024×1536 (kertas `#f3f2ee` + noise ±3.5, plate 804×860 di (110, 170), tunggu `document.fonts.load`). Kamera fov 32, dolly 0.78 → 1 × jarak fit di 0.12–0.24. Meja 4.6 × 2.6 dengan tepi gradient 22%, `ShadowMaterial` 0.55, spotLight 24 / angle 0.55 / penumbra 0.9 / shadow 2048, lilin `#ffb35c` berkedip `1.6 + sin(t·9)·.12 + sin(t·23.7)·.08 + sin(t·3.1)·.15`, ambient 0.35, partikel debu 70. DPR maks 1.75, lazy: prefetch `requestIdleCallback` (timeout 4000 ms, fallback 2500 ms), mount saat jarak ≤ 300% viewport. **Lapisan input sama persis**: renderer hanya membaca `pos` lalu `n = clamp(pos − i)` per halaman.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Scroll saja, 4 turn di range R03, 620vh, tilt 54° → 14°, Lite. Tidak ada drag (seperti R03). |
| 2 Refined | Drag/swipe + fling + snap, tap kiri/kanan, ←/→, tombol 48 px, teks halaman sekali di `sr-only`, reduced-motion statis, Standard 3 strip, loop berhenti di luar layar. |
| 3 Adapted | Buku jadi benda brand: menu kain linen, lookbook kertas tebal, laporan tahunan bersampul kulit; halaman = foto AI tanpa teks + judul HTML; meja dan lampu hangat di belakang (plate R03 meja + lilin); HUD menyebut course/look. |
| 4 Remix | Isi spread bisa diklik dengan `pick-and-inspect` (tap satu hidangan → panel detail), atau `curtain-unveil` mengangkat kain dari buku tertutup sebelum cover dibuka. |
| 5 Experimental | Rich Three.js di mana titik pegang menentukan lengkung (sudut halaman "dikelupas" mengikuti pointer, bone diputar dari posisi Y pointer), atau buku yang halamannya mengganti warna halaman web per spread. |

## Aset

| File | ID | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `p01.webp` … `pNN.webp` | `variant-set` | 2:3, 1024×1536 (ukuran tekstur R03), WebP ≤ 200 KB per halaman | `Editorial still life for a <brand> <menu / lookbook> page: <dish / garment> on <surface>, top-down, centred, generous empty margin in the top third for a title. Soft daylight from the left. Palette: <colours>. Uncoated paper feel, fine grain. No text, no letters, no words, no watermark, no signature.` Halaman berikutnya: image2image dari `p01` + `same camera angle, same lighting, same framing, same paper colour, only the <dish / garment> changes.` |
| `cover.webp`, `back.webp` | `still` | 2:3, 1024×1536 | `Flat front view of a <cloth-bound / leather> book cover, <colour>, subtle blind-embossed border, even soft light, no title. No text, no letters, no words, no watermark, no signature.` |
| `desk.webp` (opsional) | `plate` | 16:9, 2400 lebar, tepi memudar ke warna `--bg` | `Photograph: a dark walnut desk seen from above, warm lamp light pooling in the centre, empty centre for an open book. Low-key light. No text, …` (R03: tepi plate di-gradient 22% tiap sisi) |
| tekstur kertas | `texture` | CSS `feTurbulence` di `.face` | — |

Catatan rute: judul, nama hidangan, dan harga **selalu HTML** di dalam `<template>`, tidak pernah di gambar (aturan prompt no-text). Konsistensi kertas dan cahaya antar halaman dijaga dengan image2image dari `p01`. Untuk Rich, tekstur halaman di-render dari Canvas 2D di runtime (teks + gambar), jadi aset tetap gambar tanpa teks.

## Markup

```html
<!-- Pinned: --scroll-length = 100vh + turns * 100vh (4 turns = 500vh). One .leaf per window in CONFIG.turns. -->
<section class="section section--pinned" id="book" data-section="book" style="--scroll-length: 500vh" aria-labelledby="book-title">
  <div class="sticky">
    <div class="grid" data-layout="center">
      <div class="copy">
        <p class="eyebrow">Fig. 07 — The spring menu</p>
        <h2 id="book-title" class="headline">Four courses, one season</h2>
      </div>
      <div class="aside">
        <p class="explainer">Scroll to read the menu page by page, or swipe a page across with your finger.</p>
        <span class="hint" data-hint>Scroll or swipe</span>
      </div>
      <div class="stage book-stage">
        <div class="book" data-book tabindex="0" role="group" aria-roledescription="book" aria-label="Spring menu. Left and right arrow keys turn the page.">
          <div class="leaf" data-leaf>
            <template data-front><img class="page-art" src="assets/cover.webp" alt=""><p class="page-title">Spring</p></template>
            <template data-back><img class="page-art" src="assets/p01.webp" alt=""><p class="page-title">Starters</p></template>
          </div>
          <!-- 3 more .leaf[data-leaf], one per window in CONFIG.turns -->
        </div>
        <button class="book-turn" data-turn="-1" aria-label="Previous page">←</button>
        <button class="book-turn" data-turn="1" aria-label="Next page">→</button>
      </div>
      <div class="hud hud--steps" aria-live="polite"><span class="hud__title">Menu</span><span class="hud__label" data-hud-label>Cover</span>
        <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>Spread 01 of 05</span>
        <ol class="hud__steps"><li>Cover</li><li>Starters</li><li>Mains</li><li>Desserts</li><li>Back</li></ol></div>
      <ol class="sr-only"><li>Starters: …</li><li>Mains: …</li><li>Desserts: …</li></ol>
    </div>
  </div>
</section>
```

CSS inti:

```css
.book-stage { perspective: calc(var(--stage-h) * 1.74); touch-action: pan-y; }   /* ~ R03 fov 32 */
.book { position: absolute; left: 50%; top: 50%; translate: -50% -50%; aspect-ratio: 4 / 3;
  width: min(92%, calc(var(--stage-h) * 1.17)); transform-style: preserve-3d; cursor: grab; user-select: none; }
.face__in img { pointer-events: none; -webkit-user-drag: none; }   /* a native image drag would cancel the pointer drag */
.leaf, .strip { position: absolute; top: 0; height: 100%; transform-origin: left center; transform-style: preserve-3d; }
.leaf { left: 50%; width: 50%; }                         /* spine at the centre of the spread */
.strip { left: calc(100% - .5px); width: calc(100% + .5px); }   /* child strips hang off the parent's edge */
.leaf > .strip { left: 0; width: calc(100% / var(--S)); }
.face { position: absolute; inset: 0; overflow: hidden; background: var(--bg-2);
  backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.face--back { transform: rotateY(180deg); }
.face__in { position: absolute; top: 0; height: 100%; width: calc(var(--S) * 100%); left: calc(var(--slice) * -100%); }
.face::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: var(--ink);
  opacity: calc(var(--shade, 0) * var(--kf, 1)); }      /* flat shading per facet */
.book-turn { position: absolute; top: 50%; translate: 0 -50%; min-width: 48px; min-height: 48px; }
.book-turn[data-turn="-1"] { left: 0; } .book-turn[data-turn="1"] { right: 0; }
```

## Inti kode

```js
import { defineSection, createSpring, range, smoothstep, clamp, lerp } from './motion-core.js';
import { bindDrag } from './pointer-kit.js';
import { hud, armHint, scrollDriver, pad } from './kit.js';

const CONFIG = {
  turns: [[0.12, 0.24], [0.32, 0.44], [0.52, 0.64], [0.72, 0.84]], // R03: scroll window per leaf
  tilt: [0, 0.14], tiltDeg: [54, 14], // R03: camera 0.95 -> 0.24 rad from top-down, here the book's rotateX
  strips: 3,            // 1 = Lite flat flip, 2-3 = Standard curl; phones get at most 2
  curl: 88,             // deg at mid-turn: R03 bones 0.09 * (i / 30)^0.8 summed over i = 1..30
  coverStiffness: 0.15, // R03: the cover (leaf 0) barely bends
  stackGap: 0.014,      // R03: z gap per leaf, x page width
  shade: 0.35,          // recommendation: facet shadow at mid-turn
  dragGain: 0.5,        // recommendation: leaves per page-width dragged (free edge ~ under the finger)
  throwTime: 0.2,       // recommendation: seconds of fling projected before snapping
  spring: { stiffness: 170, damping: 26 }, // recommendation: zeta ~1, paper settles without a bounce
};

defineSection(document.querySelector('[data-section="book"]'), (ctx) => {
  const book = ctx.el.querySelector('[data-book]'), leaves = [...book.querySelectorAll('[data-leaf]')];
  const names = [...ctx.el.querySelectorAll('.hud__steps > li')].map((li) => li.textContent); // one per spread = leaves + 1
  const N = leaves.length, S = ctx.small ? Math.min(2, CONFIG.strips) : CONFIG.strips;
  const weight = Array.from({ length: S }, (_, k) => (k / Math.max(1, S - 1)) ** 0.8); // R03 bone falloff
  const wSum = weight.reduce((a, b) => a + b, 0) || 1;
  const setHud = hud(ctx.el), used = armHint(ctx.el), drive = scrollDriver(ctx.el); // scroll is the state
  book.style.setProperty('--S', S);

  // Each leaf becomes a chain of nested strips (a CSS bone chain); each strip shows its slice of both faces.
  const strips = leaves.map((leaf) => {
    const [front, back] = ['front', 'back'].map((s) => leaf.querySelector(`template[data-${s}]`).innerHTML);
    const chain = [];
    for (let k = 0, parent = leaf; k < S; k++, parent = chain[k - 1]) {
      parent.insertAdjacentHTML('beforeend', `<div class="strip" aria-hidden="true" style="--kf:${(k + 1) / S}">
        <div class="face face--front"><div class="face__in" style="--slice:${k}">${front}</div></div>
        <div class="face face--back"><div class="face__in" style="--slice:${S - 1 - k}">${back}</div></div></div>`);
      chain.push(parent.lastElementChild);
    }
    return chain;
  });

  const pos = createSpring(CONFIG.spring);                       // turned leaves, 0..N, fractional mid-turn
  const edges = [0, ...CONFIG.turns.flat(), 1];
  const restAt = (k) => (edges[2 * k] + edges[2 * k + 1]) / 2;   // progress inside the pause after turn k
  const fromScroll = (p) => CONFIG.turns.reduce((s, [a, b]) => s + smoothstep(range(p, a, b)), 0);
  let lastP = -1, tiltK = 0, pageW = 1, dragging = false, from = 0, drawn = -1;

  const render = () => {
    const v = clamp(pos.value, 0, N), k = Math.round(v);
    if (Math.abs(v - drawn) < 1e-4) return; drawn = v;
    leaves.forEach((leaf, i) => {
      const n = clamp(v - i), bend = Math.sin(Math.PI * n);
      const z = lerp(-i, -(N - 1 - i), n) * CONFIG.stackGap * pageW;
      leaf.style.transform = `translateZ(${z.toFixed(2)}px) rotateY(${(-180 * n).toFixed(2)}deg)`;
      leaf.style.setProperty('--shade', (bend * CONFIG.shade).toFixed(3));
      const c = (bend * CONFIG.curl * (i === 0 ? CONFIG.coverStiffness : 1)) / wSum;   // + = the free edge lags
      strips[i].forEach((s, j) => { if (j) s.style.transform = `rotateY(${(c * weight[j]).toFixed(2)}deg)`; });
    });
    book.style.transform = `rotateX(${lerp(...CONFIG.tiltDeg, tiltK).toFixed(2)}deg) translateX(${(-25 * (1 - clamp(v))).toFixed(2)}%)`;
    setHud(names[k], v / N, `Spread ${pad(k + 1)} of ${pad(N + 1)}`, k);
  };

  // Snap to spread k, then park the scrollbar in that spread's pause (instant: the frame is sticky, so it is invisible).
  const go = (k, vel = 0) => {
    k = clamp(Math.round(k), 0, N);
    pos.set(k); pos.kick(vel);
    if (ctx.reduced) { pos.snap(k); render(); return; }          // reduced motion: no pin, the book itself is the state
    drive.seek(restAt(k), { smooth: false }); lastP = drive.p;
  };
  const unbind = bindDrag(book, {
    onStart: () => { from = Math.round(pos.target); },
    onMove: (dx) => { dragging = true; pos.snap(clamp(pos.value - (dx / pageW) * CONFIG.dragGain, 0, N)); if (ctx.reduced) render(); },
    onEnd: (v) => {
      if (!dragging) return; dragging = false;
      const vel = (-v.x / pageW) * CONFIG.dragGain;              // px/s -> leaves/s, carried into the spring
      go(clamp(Math.round(pos.value + vel * CONFIG.throwTime), from - 1, from + 1), vel);
    },
    onTap: (e) => { const r = book.getBoundingClientRect(); go(Math.round(pos.target) + (e.clientX > r.left + r.width / 2 ? 1 : -1)); },
  });
  const onKey = (e) => {
    const k = Math.round(pos.target), to = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: N }[e.key];
    if (to !== undefined) { e.preventDefault(); go(to); }
  };
  const onButton = (e) => go(Math.round(pos.target) + Number(e.currentTarget.dataset.turn));
  const on = [[book, 'keydown', onKey], ...[...ctx.el.querySelectorAll('[data-turn]')].map((b) => [b, 'click', onButton])];
  on.forEach(([t, type, fn]) => t.addEventListener(type, fn));

  return {
    update(dt) {
      const p = drive.p;
      if (Math.abs(p - lastP) > 2e-3) {                          // the reader scrolled: scroll owns the book again
        lastP = p; drawn = -1;
        tiltK = smoothstep(range(p, ...CONFIG.tilt));
        if (!dragging) pos.set(fromScroll(p));
        if (p > 0.02) used();
      }
      pos.step(dt);
      render();
    },
    onResize() { pageW = leaves[0].offsetWidth || 1; drawn = -1; render(); },
    renderStatic() { tiltK = 1; go(1); },                        // reduced motion: flat, open on the first spread
    destroy() { unbind(); on.forEach(([t, type, fn]) => t.removeEventListener(type, fn)); },
  };
});
```

Nama spread hanya ditulis sekali, di `<li>` HUD; kode membacanya dari sana (`names`), jadi HUD dan buku tidak bisa berbeda. Section selalu pinned (prinsip 4 di `SKILL.md`): pengunjung yang hanya scroll tetap membaca seluruh buku.

## Mobile, touch & reduced-motion

- Touch: `touch-action: pan-y` di stage. Gerak vertikal tetap scroll (dan membalik halaman); gerak horizontal ditangkap `bindDrag` setelah ±10 px. Kalau browser mengambil gesture sebagai scroll, `pointercancel` → velocity 0 → snap ke halaman terdekat.
- Tap setengah kanan/kiri buku dan tombol ←/→ 48 px untuk yang tidak mau swipe (target ≥ 44 px).
- HP: maks 2 strip. Spread 4:3 di layar 390 px membuat halaman ±180 px lebar, jadi isi halaman = satu gambar besar + satu judul; teks panjang ada di `ol.sr-only` atau di bawah section.
- Keyboard: scroll halaman (spasi, PageDown) membalik halaman; buku fokus (`tabindex="0"`) menerima ←/→/Home/End, yang juga memindah scrollbar. HUD `aria-live` membacakan nama spread. Strip hasil kloning `aria-hidden`, karena isi tiap halaman terduplikasi 2 × S kali di DOM.
- Reduced-motion: starter melepas pin; `renderStatic` → buku rata, terbuka di spread pertama; drag, tap, tombol, dan keyboard langsung lompat tanpa animasi dan tanpa menggeser scroll (tidak ada pin untuk disinkronkan).
- `defineSection` menghentikan loop di luar layar; `render()` juga melewati frame yang tidak berubah.

## Jebakan

- Klaim "buku bisa di-swipe" di R03 tidak didukung kode: halaman hanya membalik oleh scroll. Kalau drag ditambahkan tanpa sinkron scroll, wheel berikutnya menarik buku kembali ke halaman versi scroll. Itu sebabnya `go()` memindah scrollbar ke jeda spread tujuan dengan `drive.seek(restAt(k), { smooth: false })`, lalu mencatat `lastP` supaya lompatan itu tidak dibaca sebagai scroll pembaca.
- Dengan Lenis aktif, `window.scrollTo` (di dalam `seek`) dilawan Lenis. Pakai `lenis.scrollTo(y, { immediate: true })`.
- Jangan pakai `seek` halus untuk snap: smooth-scroll melewati window turn di antaranya dan buku ikut membalik bolak-balik melawan spring.
- Jumlah window di `turns` harus sama dengan jumlah leaf, dan HUD punya leaf + 1 `<li>` (satu per spread, termasuk cover dan belakang).
- Leaf yang sejajar tanpa `translateZ` berkedip (z-fighting), terutama di Safari. Jangan set `stackGap` 0.
- `overflow`, `filter`, `opacity < 1`, atau `clip-path` pada `.book`, `.leaf`, `.strip` memaksa flatten dan lengkung hilang. Taruh efek seperti itu di `.face`.
- Strip yang miring meninggalkan celah rambut antar facet; CSS di atas menumpuk strip anak 0.5 px.
- Drag mouse di atas `<img>` halaman memicu drag-and-drop bawaan browser → `pointercancel` → halaman tidak ikut. Starter sudah mematikannya untuk `.stage img` (`-webkit-user-drag: none` di `style.css`, dan `bindDrag` mencegah default pointerdown mouse di `<img>`). `pointer-events: none` di CSS pola ini tetap dipakai supaya target drag selalu halaman, bukan gambarnya.
- Rich: R03 memakai Three r180 + React Three Fiber + drei; skill ini memakai Three 0.160 tanpa R3F. API `SkinnedMesh`/`Skeleton` dan `SRGBColorSpace` sama, lampu sama-sama physically based (sejak r155), tapi partikel debu harus ditulis sendiri (`Points`) dan intensitas lampu dicek ulang secara visual. Shadow map 2048 + DPR 1.75 berat untuk HP low-end (risiko yang dicatat di R03).
- Rich: tekstur Canvas 2D dibuat sebelum font siap → judul halaman memakai fallback font selamanya. Tunggu `document.fonts.load(...)` seperti R03, dan buat tekstur bertahap (yield antar halaman) supaya turn pertama tidak jank.
