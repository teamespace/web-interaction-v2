# Layout system + story contract

Tujuan file ini: setiap section **rapi, konsisten, dan jelas menjelaskan apa**, di level kreativitas mana pun. Semua token sudah ada di `assets/starter/style.css` (blok "Layout system"). Jangan mengubah token layout per build; yang diganti per build hanya blok "Brand tokens".

## 1. Story contract (wajib, ditulis sebelum build)

Setiap interaksi harus bisa diselesaikan kalimat ini:

> **"Interaksi ini menunjukkan ___ dengan cara ___ ; penonton belajar ___."**

Contoh:
- "Menunjukkan **cara biji jadi secangkir kopi** dengan cara **scroll menggerakkan grinder → dripper → cangkir**; penonton belajar **3 langkah dan takarannya**." (process-chapters)
- "Menunjukkan **riwayat tiap gigi** dengan cara **klik satu gigi, gigi terangkat dan panel berganti**; penonton belajar **gigi mana yang perlu dirawat**." (pick-and-inspect)

Lalu petakan kalimat itu ke **explain layer**:

| Slot | Isi | Batas |
| --- | --- | --- |
| `.eyebrow` | Kategori / nomor figur / langkah ("Fig. 02 — The grind") | 2–6 kata, mono, uppercase |
| `.headline` | Klaim, bukan deskripsi ("Ground seconds before it's poured") | ≤ 8 kata (maks 10) |
| `.explainer` | Apa yang dilakukan + apa yang akan terlihat ("Scroll to grind. Watch the dial set the size.") | ≤ 140 karakter |
| `.hint` | Affordance pendek yang selalu menyebut scroll: "Scroll or drag", "Scroll or tap a tooth", "Scroll · move your cursor". Teks pengganti: `data-hint-touch` (layar sentuh) dan `data-hint-reduced` (reduced motion: section tidak di-pin, jadi hint tidak boleh berkata "Scroll", mis. "Use ← → to turn") | ≤ 5 kata, satu baris di phone, hilang setelah interaksi pertama |
| `.hud` (opsional) | State hidup yang **mengatakan apa yang diukur**: judul · nama langkah · nilai + satuan ("Brew · Grinding · 18 g", daftar langkah bernama). Tiga bentuk, lihat §1a | judul 1–2 kata, label ≤ 3 kata |
| `.cta` (opsional) | Satu aksi | ≤ 4 kata |
| `.caption` (pinned) | Teks per chapter di slot tetap | ≤ 2 baris |

Aturan:
- Hint wajib ada kalau section punya `.stage` interaktif. State saat ini juga wajib **terbaca** (label ganti, nilai naik), sehingga orang paham apa yang terjadi hanya dari melihat: lewat HUD, atau lewat caption/label di stage yang menamai state-nya (§1a).
- Label di dalam stage (callout seperti "Flat burrs", nomor gigi) memakai gaya `.eyebrow` dan garis tipis `var(--line)`. Maksimal 4 label terlihat bersamaan.
- Satu `<h1>` per halaman (hero), section lain `<h2>`.
- **Slot yang teksnya berganti** (headline, explainer, caption, panel yang berubah per varian/state) memesan tingginya, supaya picker dan HUD di bawahnya tidak meloncat saat teks berganti. Pakai `min-height` dalam satuan baris dari teks terpanjang di lebar phone (headline 2 baris: `min-height: calc(2 * var(--lh-snug) * 1em)`, explainer 3 baris: `calc(3 * var(--lh-body) * 1em)`), atau tumpuk teks semua varian di satu sel grid (`display: grid`, semua anak `grid-area: 1 / 1`, yang tidak aktif `visibility: hidden`, bukan `display: none`) sehingga slot setinggi teks terpanjang.

## 1a. HUD dengan makna (opsional, tiga bentuk)

Stepper dan progress bar **tidak wajib**. Pilih bentuk yang paling ringan yang tetap membuat state terbaca:

| Bentuk | Markup | Kapan |
| --- | --- | --- |
| 1. Lengkap | `.hud.hud--steps`: judul + daftar langkah bernama + nilai | cerita berlangkah yang namanya penting (proses, tur) |
| 2. Readout | `.hud.hud--readout`: satu baris judul · label · nilai, tanpa bar dan tanpa daftar langkah ("To the stage · Friday · 420 m") | satu nilai berjalan sudah cukup |
| 3. Tanpa HUD | caption/label di stage yang menamai state saat ini, beri atribut `data-state-label` | nama produk/state sudah tertulis di dekat subjek (rak produk, galeri) |

File pola menulis bentuk lengkap; bentuk 2 dan 3 selalu boleh dipakai sebagai gantinya.

Aturannya tetap: **kalau HUD ada, ia mengatakan apa yang diukur**. Garis progress dan tick mark saja tidak menjelaskan apa-apa (feedback tes: "HUD cuma garis").

1. `.hud__title` menyebut apa yang diukur ("Journey", "Brew", "View", "Enamel").
2. Lalu **nama langkah** (`.hud__label`, `.hud__steps`) **atau** **nilai dengan satuan** di `.hud__count`: "Day 21", "Step 3 of 6", "62% cleaner", "18 g", "Turned 90°". Angka telanjang ("02/05", "36") tidak cukup.
3. Bar atau ticks saja = **tidak boleh**. `check.mjs` gagal (error "HUD does not say what it measures") kalau HUD tidak punya label, nilai bersatuan, atau langkah bernama, dan memperingatkan HUD tanpa `.hud__title`. Section dengan `.stage` tanpa HUD diperingatkan hanya kalau tidak ada `.caption` atau `[data-state-label]` yang menamai state.

Markup `hud--steps` (sudah di `assets/starter/style.css`):

```html
<div class="hud hud--steps" aria-live="polite">
  <span class="hud__title">Journey</span>                      <!-- what it measures -->
  <span class="hud__label" data-hud-label>Drying</span>       <!-- current step name -->
  <span class="hud__bar" data-hud-bar></span>                  <!-- hidden in hud--steps: the list is the progress -->
  <span class="hud__count" data-hud-count>Day 21</span>       <!-- a value with a unit -->
  <ol class="hud__steps"><li>Slope</li><li>Picking</li><li>Drying</li><li>Roasting</li></ol>
</div>
```

- Langkah memakai nama asli dari cerita (bukan "Step 1"), 1–2 kata, 3–7 langkah. Langkah aktif tidak pernah terpotong (namanya utuh, langkah lain berbagi sisa lebar). Di phone hanya langkah aktif yang ditulis namanya, sisanya nomor.
- **Lebih dari 7 langkah** (maksimal ±10): tambahkan `hud__steps--many` pada `<ol>`; di phone langkah non-aktif menjadi tick tanpa nomor, dan `.hud__count` membawa posisinya ("No. 04 of 08"). Di atas 10, kelompokkan menjadi bab, atau pakai readout (bentuk 2).
- `li.is-on` (aktif, `aria-current="step"`) dan `li.is-done` diatur oleh `kit.js`. Nama langkah adalah label: tidak boleh diredupkan dengan `opacity` (kontras ≥ 4.5:1, lihat `grounds.md` §4).
- `hud(section)` dari `kit.js` mengembalikan `set(label, progress, count, stepIndex)`. Argumen ke-4 (`stepIndex`, 0-based) menandai `li` aktif:

```js
const setHud = hud(ctx.el);
setHud(CONFIG.steps[step], p, `Day ${Math.round(p * 42)}`, step);
```

- Readout (bentuk 2) untuk HUD tanpa langkah (cursor, slider nilai): `.hud__title` + `.hud__label` + `.hud__count` bersatuan dalam satu baris: "Gaze · Left · 32°".

```html
<div class="hud hud--readout" aria-live="polite">
  <span class="hud__title">To the stage</span><span class="hud__label" data-hud-label>Friday</span><span class="hud__count" data-hud-count>420 m</span>
</div>
```

## 2. Grid

| Breakpoint | Kolom | Margin | Gutter | Catatan |
| --- | --- | --- | --- | --- |
| < 768 (phone) | 4 | 20px | 16px | semua slot ditumpuk berurutan |
| 768–1199 (tablet) | 8 | 40px | 20px | |
| ≥ 1200 (desktop) | 12 | clamp(48px, 4.4vw, 80px) | 24px | max lebar 1600px |

- Semua konten section ada di `.grid`. Slot ditempatkan dengan `grid-column`, bukan margin/left manual.
- Elemen boleh full-bleed (keluar margin) hanya kalau disengaja: `.stage` di template `track`, `.media` di `overlay`/`chapters`. `check.mjs` menganggap elemen selebar viewport sebagai full-bleed yang sah; selain itu tepi kiri harus jatuh di garis kolom.
- Teks di dalam `.copy` berbagi satu tepi kiri. Maksimal 2 sumbu perataan per section (mis. tepi kiri copy + tengah stage).

## 3. Spacing, tipe, radius, motion

- **Spacing**: hanya `--s-1 … --s-11` (4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160). Jarak antar blok copy `--s-5`, eyebrow→headline `--s-4`, padding section `--section-pad` (64/96/128 per breakpoint).
- **Tipe**: family di-deal dengan `scripts/type.mjs` (`typography.md`), tidak pernah generik. 5 peran ukuran — `--t-display` (hero saja), `--t-h2`, `--t-h3`, `--t-body`, `--t-label`. Maksimal 4 peran dipakai dalam satu section (`check.mjs` memperingatkan > 5 ukuran). Display/headline memakai `--font-display`, label/HUD/hint memakai `--font-mono`.
- **Radius**: `--radius-1/2/3` saja. Satu keluarga radius per halaman.
- **Motion**: easing `--ease-out` untuk masuk, `--ease-in-out` untuk transisi besar, `--ease-spring` untuk tekan/pilih. Durasi `--dur-1…4` (0.35/0.6/0.9/1.2 s). Angka khusus pola tetap di `CONFIG` JS.
- **Warna**: hanya token (`--bg`, `--bg-2`, `--ink`, `--ink-dim`, `--line`, `--accent`, `--accent-ink`), di-deal dengan `scripts/palette.mjs` (`grounds.md`). Tidak ada hex literal di komponen.

## 4. Template layout

Pasang di `.grid`: `<div class="grid" data-layout="split">`. Slot: `.copy`, `.aside`, `.stage`, `.hud`, `.panel`, `.caption`, `.media`. Setiap pola menyebut template default-nya; level kreativitas ≥ 3 boleh memilih template lain.

```
split (default untuk 1 objek + penjelasan)          center (objek lebar, header di atas)
┌──────────────────────────────────────────┐       ┌──────────────────────────────────────────┐
│ eyebrow           │                       │       │ eyebrow                 │                │
│ HEADLINE          │        STAGE          │       │ HEADLINE (col 1–7)      │ explainer (9–12)│
│ explainer         │      (col 6–12)       │       ├──────────────────────────────────────────┤
│ [hint]            │                       │       │                 STAGE (1–12)              │
│ hud ▬▬▬── 02      │                       │       ├──────────────────────────────────────────┤
└──────────────────────────────────────────┘       │ hud ▬▬▬▬▬▬▬▬▬──────────────────────── 02/05 │
  data-flip = stage di kiri                          └──────────────────────────────────────────┘

overlay (media full-bleed, copy di bawah)           panel (pilih bagian → detail)
┌──────────────────────────────────────────┐       ┌──────────────────────────────────────────┐
│░░░░░░░░░░░░░ MEDIA full-bleed ░░░░░░░░░░░│       │ eyebrow / HEADLINE (1–7)                 │
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│       │                          │ ┌──────────┐  │
│ HEADLINE (1–7)          │ explainer (9–12)│       │     STAGE (1–8)          │ │ PANEL    │  │
│ hud ▬▬▬────────────────────────────── 01 │       │                          │ │ (9–12)   │  │
└──────────────────────────────────────────┘       │ hud ▬▬▬───────── 36      │ └──────────┘  │
  wajib scrim gradient untuk kontras                 └──────────────────────────────────────────┘

chapters (pinned, stage di belakang)                track (deretan horizontal full-bleed)
┌──────────────────────────────────────────┐       ┌──────────────────────────────────────────┐
│ eyebrow 01/03                            │       │ HEADLINE (1–6)          │ explainer (9–12)│
│        ░░░░ STAGE full ░░░░              │       ├──────────────────────────────────────────┤
│        ░░░░░░░░░░░░░░░░░░░░              │       │◄─ item ─ item ─ ITEM ─ item ─ item ─►     │
│ caption (1–4)                            │       ├──────────────────────────────────────────┤
│ hud ▬▬▬▬▬▬──────────────────── grinding  │       │ hud / hint                               │
└──────────────────────────────────────────┘       └──────────────────────────────────────────┘
```

Di wireframe, "hud ▬▬▬── 02" hanya menunjukkan posisi; isinya mengikuti §1a (salah satu dari tiga bentuk).

Di phone (4 kolom) semua template menumpuk: eyebrow → headline → explainer → hint → stage → hud. `--stage-h` di phone = 46svh sebagai batas atas. Tinggi copy tidak bisa ditebak (headline 2–5 baris, display lebar seperti Krona One), jadi **panggil `fitStage(ctx.el)` dari `kit.js`** di setiap section: ia mengukur frame pinned dan mengecilkan stage ke sisa 100svh setelah copy, picker, dan HUD (minimal 200px), di phone dan di template bertumpuk (`center`, `track`, `panel`) di layar mana pun; ini juga menggantikan tebakan `calc(100svh - 440px)`. Section dengan picker (kartu varian, tombol pilihan): picker ada **di dalam `.copy`** (setelah explainer, sebelum hint) dan `.grid` diberi atribut `data-has-picker` (batas atas 40svh di phone). Padding frame pinned: `--frame-pad` (32px phone, 64px dari 768px). `check.mjs` gagal kalau isi `.sticky` melewati 100svh.

- **Template `panel` di bawah 1200px**: panel turun ke bawah stage sebagai baris ringkas (padding 16px; `.panel__media` close-up di kiri, teks di kanan; `.panel__more` untuk fakta panjang disembunyikan), supaya copy + stage + panel + HUD tetap satu frame. **`chapters` di 768–1199px**: copy dan caption di kolom 1–5.
- **Slot navigasi halaman** (link "← All sections", nama brand): `<nav class="page-nav" aria-label="Site"><div class="grid"><a href="../">← All sections</a></div></nav>` sebelum `<main>` (contoh ter-komentar di starter). Posisinya fixed di garis kolom pertama, dan frame pinned serta section pertama otomatis memesan tingginya, jadi tidak pernah menimpa eyebrow. Jangan menaruh link seperti ini `position: fixed` sendiri atau di dalam `.copy`. `check.mjs` gagal kalau elemen fixed/absolute menutupi eyebrow, headline, atau explainer. Mode B: header situs mengambil peran ini.

## 5. Konsistensi antar section (mode landing)

- HUD (kalau ada) selalu di posisi yang sama relatif ke section (bawah stage atau baris bawah frame pinned). Bentuk HUD boleh berbeda per section (§1a).
- Eyebrow memakai satu skema penomoran di seluruh halaman ("Fig. 01…", atau "01 / Process").
- Hint memakai satu gaya dan satu bahasa kerja ("Scroll or drag", "Scroll or tap"), selalu menyebut scroll.
- Satu template boleh dipakai ulang; jangan lebih dari 4 template berbeda dalam satu landing.
- Section berat (pinned/WebGL) diselingi section ringan.

## 6. Legibility

- Di phone: explainer ≥ 15px, label/HUD/hint ≥ 11px (`check.mjs` mengecek).
- Kontras body dan label ≥ 4.5:1 di ground sebenarnya (termasuk panel, pill hint, section dengan theme swap) dan di atas media; di template `overlay` dan `chapters` selalu pakai scrim. Ground dan palet: `references/grounds.md`.
- Momen utama interaksi terjadi di area tengah stage dan terlihat tanpa harus mencari (bukan di pojok, bukan di bawah lipatan).
- Hint terbaca dalam satu pandangan dan tingginya tetap (tidak mendorong layout saat teksnya berubah).

## 7. Scroll selalu ada

Pengunjung yang hanya scroll harus tetap melihat seluruh cerita. Karena itu:

- **Setiap section interaktif di-pin dan digerakkan scroll**: `<section class="section section--pinned" style="--scroll-length: …">` dengan `<div class="sticky">` di dalamnya, progress dari `scrollDriver(section, { steps })` di `kit.js`. Scroll adalah satu-satunya sumber state.
- **Input lain menggeser scroll**, bukan state sendiri: drag → `drive.nudge(dx / lebarStage * gain)`, panah/klik langkah → `drive.seekStep(i)`, tombol/kartu → `drive.seek(p)`. Scrollbar selalu jujur dan semua input sinkron.
- Reaksi langsung (cursor-gaze, hover tilt) boleh tetap ikut cursor, tetapi section tetap pinned dan scroll menggerakkan sesuatu yang bermakna (langkah, sudut, varian).
- **Panjang scroll**: `--scroll-length` = 100vh (frame) + **60–100vh per langkah**. 4 langkah ≈ 340–500vh. Langkah yang punya animasi panjang (pour, spin) dapat 100vh; langkah ringkas 60vh. Lebih dari 100vh per langkah terasa macet.
- **Hint menyebut scroll**: "Scroll or drag", "Scroll or tap a part". Tandai hint terpakai sendiri saat `drive.p > 0.05` (`const used = armHint(el, [...]); if (drive.p > 0.05) used();`). Di reduced motion section tidak di-pin: beri `data-hint-reduced` ("Use ← → to turn", "Tap a part"); `armHint` menukar teksnya.
- **Langkah tidak rata** (bab dengan panjang berbeda, hold + flight): jangan menulis ulang logika stop. `scrollDriver(el, { stops: [0, .18, .42, 1] })` memberi `drive.stop` (indeks stop yang sudah dicapai), `seekStop(i)`, `nextStop()`, `prevStop()`; `seekStep(i)` ikut memakai stop. `scrollTo` membulatkan ke piksel, jadi `seekStop` mendarat 1px **setelah** stop dan `next/prevStop` mencari stop yang lebih dari 2px dari posisi sekarang. Hasilnya panah kiri dan kanan selalu pindah stop, tidak pernah mendarat di stop yang sama.
- `check.mjs` memperingatkan section dengan `.stage` yang tidak pinned (`.section--pinned` atau anak `position: sticky`). Pengecualian yang disengaja: `data-no-pin` di section, dengan alasan di README.
- Reduced motion: `.section--pinned` dipendekkan oleh CSS starter; `renderStatic` menggambar state yang bermakna dan panah tetap bisa berpindah langkah tanpa scroll.

```js
const drive = scrollDriver(ctx.el, { steps: CONFIG.steps.length });
bindDrag(stage, { onMove: (dx) => drive.nudge((dx / stage.clientWidth) * CONFIG.dragGain) });
return { update(dt) { p = damp(p, drive.p, CONFIG.follow, dt); draw(p); } };
```
