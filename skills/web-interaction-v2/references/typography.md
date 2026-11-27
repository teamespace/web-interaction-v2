# Tipografi: pairing di-*deal*, bukan dipilih

Font generik adalah tanda paling cepat sebuah halaman "dibuat AI". Skill ini memakai library pairing dari **rasya-taste-v4** (`library/type.json`, 39 pairing Google Fonts yang dikurasi per jenis bisnis dan mood), ditambah 5 display ekspresif untuk level kreativitas 4–5 dan 5 display **bold** (Anton dan sejenisnya). Pairing dipilih oleh script, bukan oleh selera model, dan setiap build mencatat riwayat supaya dua build berturut-turut tidak memakai font yang sama.

## 1. Alur (wajib di setiap build)

```bash
# 1) deal: jenis brand + 1–3 mood + level kreativitas
node <skill>/scripts/type.mjs deal --kind product --mood warm,refined --creativity 3
#    → fraunces  Fraunces / Figtree / DM Mono — bakeries, roasters, food and homeware brands …
#      (ambil yang pertama; berikutnya hanya kalau bentrok dengan logo/foto brand)

# 2) css: <link> Google Fonts + blok :root
node <skill>/scripts/type.mjs css fraunces --kind product
```

Tempel `<link>` ke `<head>` `index.html` (ganti link starter) dan blok `:root` ke blok **Brand tokens** di `style.css` (ganti `--font-*` dan `--display-*` starter). Tulis id pairing di brief: `Tipe: fraunces — Fraunces / Figtree / DM Mono`.

- `--kind`: `product` (barang konsumen, makanan, fashion, kosmetik) · `service` (klinik, studio, hospitality, pendidikan) · `software` · `tech` (hardware, AI, infrastruktur) · `gaming`.
- `--mood`: `precise` `technical` `calm` `friendly` `bold` `trusted` `playful` `warm` `refined` `classic`.
- `--bold`: deal hanya dari set bold/condensed (lihat §4b). Set ini juga ikut pool biasa saat mood `bold`.
- `node <skill>/scripts/type.mjs list --kind product` menampilkan semua pairing yang cocok.
- Riwayat default di `~/.cache/web-interaction-v2/type-history.json` (8 terakhir dilewati). Untuk satu project dengan beberapa section, deal **sekali** untuk seluruh halaman.

## 2. Aturan (dari rasya-taste, berlaku di semua level)

- **Satu family, atau display + text dengan tugas tetap, plus satu mono** untuk label/HUD/hint. Tidak pernah tiga family proporsional. Maksimal 4 file font.
- **Dilarang** sebagai font utama: Inter, Inter Tight, Roboto, Open Sans, Lato, Montserrat, Poppins, Space Grotesk, Plus Jakarta Sans, Arial, Helvetica, Georgia/Times, system-ui / tampilan sistem. `check.mjs` menjadikannya **error**, begitu juga font yang gagal dimuat (fallback yang tampil).
- **Weight**: headline memakai `--display-weight` dari script (400 untuk product/service, 500 untuk tech/software/gaming). Ukuran dan tracking rapat yang membawa headline, bukan bold. Tidak pernah 700/800 pada family biasa; pengecualian hanya set bold (§4b), yang memang dirancang tebal dan dimuat di weight-nya sendiri. Text 400 dan 500 saja. Tidak ada weight tipis di bawah 20px.
- **Tracking**: `--display-tracking` / `--display-tracking-xl` dari library (negatif, −1% sampai −4.5% di ukuran besar).
- **Ukuran**: pakai skala `--t-*` di starter. Body ≥ 16px, label ≥ 11px (mono, uppercase, tracking `--track-label`), baris paragraf ≤ 62 karakter (explainer sudah 42ch).
- **Satu ukuran per jenis elemen** di seluruh halaman (semua judul kartu sama, semua label HUD sama).
- **Teks selalu live text**, tidak pernah dibakar ke gambar hasil generate (prompt aset selalu memakai kalimat "No text, no letters…").
- Load dari Google Fonts dengan `display=swap` dan `preconnect` (script sudah mencetaknya).

## 3. Tipografi per level kreativitas

| Level | Pairing | Perlakuan |
| --- | --- | --- |
| 1 Faithful | pool rasya-taste, mood `calm`/`trusted`/`precise` | skala default, tanpa efek teks |
| 2 Refined | pool rasya-taste, mood dari brief | line-mask reveal pada headline |
| 3 Adapted | pool rasya-taste, mood dari brief (dealer menilai kind + mood) | display boleh `--t-display` di hero, split reveal |
| 4 Remix | + 5 display ekspresif (Young Serif, DM Serif Display, Gloock, Syne, Unbounded) | kontras skala ekstrem (display ≥ 2× h2), satu "type moment" per halaman |
| 5 Experimental | sama dengan L4, ekspresif diberi bobot lebih | type ikut interaksi: axis `wdth`/`wght` (Mona Sans, Instrument Sans, IBM Plex Sans, Archivo) digerakkan cursor/scroll |

## 4. Pairing cepat (ringkasan; daftar lengkap: `type.mjs list`)

| Rasa brand | Contoh id | Display / Text / Mono |
| --- | --- | --- |
| Makanan, roastery, bakery (hangat) | `fraunces`, `lora`, `besley`, `young-serif`* | Fraunces / Figtree / DM Mono |
| Brand konsumen berkarakter | `bricolage`, `funnel`, `gabarito` | Bricolage Grotesque / Figtree / DM Mono |
| Premium, editorial, fashion | `instrument-serif`, `garamond`, `dm-serif`*, `gloock`* | Instrument Serif / Instrument Sans / DM Mono |
| Klinik, layanan terpercaya | `hanken`, `red-hat`, `newsreader`, `source-serif` | Hanken Grotesk / Hanken Grotesk / DM Mono |
| Software, AI, developer | `geist`, `plex`, `host`, `manrope`, `chivo` | Geist / Geist / Geist Mono |
| Hardware, kendaraan, alat | `mona`, `archivo`, `epilogue` | Mona Sans / Mona Sans / Geist Mono |
| Game, mainan, event | `anybody`, `sora`, `unbounded`*, `syne`* | Anybody / Onest / Martian Mono |

\* display ekspresif, hanya di level 4–5.

## 4b. Varian bold (Anton dan sejenisnya)

Untuk brand yang suaranya keras: poster, olahraga, street food, sneaker, festival, minuman energi. Display tebal/condensed, **selalu kapital**, leading rapat (`--display-case: uppercase`, `--display-leading: .9` dicetak oleh `type.mjs css`), dipasangkan dengan body sans yang tenang supaya tetap terbaca.

| id | Display / Text / Mono | Cocok untuk |
| --- | --- | --- |
| `anton` | Anton / Work Sans / DM Mono | poster, olahraga, street food, kampanye |
| `league-gothic` | League Gothic / Hanken Grotesk / JetBrains Mono | poster editorial, event, minuman craft |
| `antonio` | Antonio 700 / Manrope / JetBrains Mono | perlengkapan olahraga, outdoor, launch tech |
| `big-shoulders` | Big Shoulders 800 / Archivo / Martian Mono | industri, festival, transportasi |
| `archivo-black` | Archivo Black / Archivo / Martian Mono | streetwear, sneaker, minuman energi |

Aturan: hanya headline yang bold (h1/h2, angka besar); body, label, dan HUD tetap dari text/mono. Maksimal 3 kata per baris headline condensed, ukuran `--t-display` hanya di hero. Bebas Neue dan Oswald sengaja tidak dimasukkan: terlalu sering dipakai template.

## 5. Atribusi

Pairing `source: "rasya-taste-v4"` di `library/type.json` berasal dari rasya-taste-v4 (fork Taste Skill 2.5.1 oleh Leonxlnx, MIT). Mono ditambahkan untuk pairing yang belum punya (`monoAdded: true`) karena layout system skill ini memakai mono untuk label, HUD, dan hint.
