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
| `.hint` | Affordance pendek: "Scroll", "Drag to turn", "Tap a tooth", "Move your cursor" | 1–3 kata, hilang setelah interaksi pertama |
| `.hud` | State hidup: label langkah · progress bar · counter ("Grinding · ▬▬▬── · 02/03") | label ≤ 3 kata |
| `.cta` (opsional) | Satu aksi | ≤ 4 kata |
| `.caption` (pinned) | Teks per chapter di slot tetap | ≤ 2 baris |

Aturan:
- Hint dan HUD wajib ada kalau section punya `.stage` interaktif. HUD membuat perubahan **terbaca** (counter naik, label ganti), sehingga orang paham apa yang terjadi hanya dari melihat.
- Label di dalam stage (callout seperti "Flat burrs", nomor gigi) memakai gaya `.eyebrow` dan garis tipis `var(--line)`. Maksimal 4 label terlihat bersamaan.
- Satu `<h1>` per halaman (hero), section lain `<h2>`.
- **Slot yang teksnya berganti** (headline, explainer, caption, panel yang berubah per varian/state) memesan tingginya, supaya picker dan HUD di bawahnya tidak meloncat saat teks berganti. Pakai `min-height` dalam satuan baris dari teks terpanjang di lebar phone (headline 2 baris: `min-height: calc(2 * var(--lh-snug) * 1em)`, explainer 3 baris: `calc(3 * var(--lh-body) * 1em)`), atau tumpuk teks semua varian di satu sel grid (`display: grid`, semua anak `grid-area: 1 / 1`, yang tidak aktif `visibility: hidden`, bukan `display: none`) sehingga slot setinggi teks terpanjang.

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
- **Warna**: hanya token (`--bg`, `--bg-2`, `--ink`, `--ink-dim`, `--line`, `--accent`, `--accent-ink`). Tidak ada hex literal di komponen.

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

Di phone (4 kolom) semua template menumpuk: eyebrow → headline → explainer → hint → stage → hud. `--stage-h` di phone = 46svh, supaya copy + stage + HUD muat satu layar. Section dengan picker (kartu varian, tombol pilihan): picker ada **di dalam `.copy`** (setelah explainer, sebelum hint) dan `.grid` diberi atribut `data-has-picker`, sehingga di bawah 768px `--stage-h` turun ke 40svh (sudah di `style.css`).

## 5. Konsistensi antar section (mode landing)

- HUD selalu di posisi yang sama relatif ke section (bawah stage atau baris bawah frame pinned).
- Eyebrow memakai satu skema penomoran di seluruh halaman ("Fig. 01…", atau "01 / Process").
- Hint memakai satu gaya dan satu bahasa kerja ("Scroll", "Drag", "Tap").
- Satu template boleh dipakai ulang; jangan lebih dari 4 template berbeda dalam satu landing.
- Section berat (pinned/WebGL) diselingi section ringan.

## 6. Legibility

- Di phone: explainer ≥ 15px, label/HUD/hint ≥ 11px (`check.mjs` mengecek).
- Kontras body ≥ 4.5:1 di atas media; di template `overlay` dan `chapters` selalu pakai scrim.
- Momen utama interaksi terjadi di area tengah stage dan terlihat tanpa harus mencari (bukan di pojok, bukan di bawah lipatan).
- Hint terbaca dalam satu pandangan dan tingginya tetap (tidak mendorong layout saat teksnya berubah).
