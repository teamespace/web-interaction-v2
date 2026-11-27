# Tipografi: pairing di-*deal*, bukan dipilih

Font generik adalah tanda paling cepat sebuah halaman "dibuat AI". Skill ini memakai library pairing di `library/type.json`: basis dari **rasya-taste-v4**, dikurasi ulang dengan skor **`character`** (1–3), daftar **`aiDefault`** yang tidak pernah di-deal, 17 display berkarakter baru, dan 5 display **bold** (Anton dan sejenisnya). Pairing dipilih oleh script, bukan oleh selera model, dan setiap build mencatat riwayat supaya dua build berturut-turut tidak memakai font (atau display face) yang sama.

## 1. Alur (wajib di setiap build)

```bash
# 1) deal: jenis brand + 1–3 mood + level kreativitas + riwayat per project
node <skill>/scripts/type.mjs deal --kind product --mood warm,refined --creativity 3 --history <project>/.type-history.json
#    → imbue  c3 Imbue / Hanken Grotesk / Azeret Mono — perfume, fashion, wine, theatre …
#      (ambil yang pertama; berikutnya hanya kalau bentrok dengan logo/foto brand)

# 2) css: <link> Google Fonts + blok :root (+ aturan axis kalau ada)
node <skill>/scripts/type.mjs css imbue --kind product
```

Tempel `<link>` ke `<head>` `index.html` (ganti link starter) dan blok `:root` ke blok **Brand tokens** di `style.css` (ganti `--font-*` dan `--display-*` starter). Kalau `css` juga mencetak aturan `.headline { font-variation-settings: var(--display-axes); }`, tempel sekali di `style.css`. Tulis id pairing di brief: `Tipe: imbue — Imbue / Hanken Grotesk / Azeret Mono`.

- `--kind`: `product` (barang konsumen, makanan, fashion, kosmetik) · `service` (klinik, studio, hospitality, pendidikan) · `software` · `tech` (hardware, AI, infrastruktur) · `gaming`.
- `--mood`: `precise` `technical` `calm` `friendly` `bold` `trusted` `playful` `warm` `refined` `classic`.
- `--bold`: deal hanya dari set bold/condensed (§5). Set ini juga ikut pool biasa saat mood `bold`.
- `list [--kind k] [--mood m]` menampilkan pairing yang bisa di-deal (`c1`–`c3` = character); `list --all` ikut menampilkan yang `aiDefault`.
- **Riwayat.** Default `~/.cache/web-interaction-v2/type-history.json`; 8 deal terakhir dilewati, baik id pairing **maupun** display family-nya. Untuk satu project dengan beberapa section, deal **sekali** untuk seluruh halaman.
- **Build paralel** (beberapa agent sekaligus) tidak boleh berbagi file riwayat global: tiap build memberi `--history <project>/.type-history.json` sendiri, **atau** `--seed <n>` yang berbeda per build.
- **`--seed <n>`** membuat deal deterministik (seed + brief yang sama = hasil yang sama). Tanpa `--history`, `--seed` tidak membaca/menulis riwayat sama sekali; dengan `--history`, riwayat tetap dipakai. `--no-history` mematikan riwayat tanpa seed.
- Dealer **tidak pernah** memberi pairing `aiDefault`, dan tidak pernah memberi display face default starter (dibaca dari `--font-display` di `assets/starter/style.css`; saat ini Instrument Serif). Build yang masih memakai font starter = belum di-deal.

## 2. Aturan (berlaku di semua level)

- **Satu family, atau display + text dengan tugas tetap, plus satu mono** untuk label/HUD/hint. Tidak pernah tiga family proporsional. Maksimal 4 file font.
- **Dilarang** sebagai font utama: Inter, Inter Tight, Roboto, Open Sans, Lato, Montserrat, Poppins, Space Grotesk, Plus Jakarta Sans, Arial, Helvetica, Georgia/Times, system-ui / tampilan sistem. `check.mjs` menjadikannya **error**, begitu juga font yang gagal dimuat (fallback yang tampil). Display face `aiDefault` (§2b) juga tidak boleh menjadi display: `check.mjs` menjadikannya **error** (Instrument Serif, Instrument Sans, Fraunces, Playfair Display, Cormorant, DM Serif Display, Syne, Geist, Manrope, Outfit, Urbanist, DM Sans). Starter sengaja masih Instrument Serif sebagai penanda "belum di-deal", jadi check gagal sampai pairing di-paste.
- **Fallback** di belakang family yang di-deal hanya generik netral (`serif`, `sans-serif`, `monospace`), seperti yang dicetak `type.mjs css`. Fallback hanya tampil selama webfont dimuat, dan larangan di atas berlaku untuk family pertama (yang dicek `check.mjs`). Jangan menulis `system-ui` di stack.
- **Weight**: headline memakai `--display-weight` dari script (weight pertama di library untuk product/service, `tech` untuk tech/software/gaming). Ukuran dan tracking rapat yang membawa headline, bukan bold. Tidak pernah 700/800 pada family biasa; pengecualian hanya set bold (§5) dan face yang memang hanya punya satu weight tebal (Bagel Fat One, Shrikhand, Climate Crisis, dst.). **Text 400 dan 500 saja** (script hanya memuat 400;500 untuk text dan mono, atau weight yang ada kalau family-nya statis). Tidak ada weight tipis di bawah 20px.
- **Tracking**: `--display-tracking` / `--display-tracking-xl` dari library (negatif, −1% sampai −4.5% di ukuran besar).
- **Ukuran**: pakai skala `--t-*` di starter. Body ≥ 16px, label ≥ 11px (mono, uppercase, tracking `--track-label`), baris paragraf ≤ 62 karakter (explainer sudah 42ch).
- **Satu ukuran per jenis elemen** di seluruh halaman (semua judul kartu sama, semua label HUD sama).
- **Teks selalu live text**, tidak pernah dibakar ke gambar hasil generate (prompt aset selalu memakai kalimat "No text, no letters…").
- Load dari Google Fonts dengan `display=swap` dan `preconnect` (script sudah mencetaknya).

## 2b. Daftar `aiDefault`: kenapa tidak di-deal

Umpan balik test: Instrument Serif hasil deal terasa "masih kurang atau generik". Penyebabnya bukan kualitas font, tapi frekuensi: face-face ini sudah menjadi pilihan bawaan generator landing page AI dan template, sehingga halaman langsung terbaca "dibuat AI". Pairing ini tetap ada di `type.json` (`"aiDefault": true` + `aiDefaultWhy`) supaya keputusannya terdokumentasi, tapi dealer tidak pernah memberikannya dan `css` memberi peringatan.

| Face | Status | Alasan |
| --- | --- | --- |
| Instrument Serif | dikeluarkan dari display | serif editorial bawaan landing page AI, dan display default starter skill ini sendiri |
| Fraunces | dikeluarkan dari display | "serif hangat" bawaan build AI; SOFT/WONK tidak cukup mengubah kesan, jadi tidak dipertahankan |
| DM Serif Display | dikeluarkan | serif display template, peran yang sama dengan Playfair Display |
| Syne | dikeluarkan | wide face "creative agency" bawaan build AI |
| Geist | dikeluarkan dari display | default v0/Vercel; terbaca sebagai UI software hasil generate (Geist Mono tetap boleh sebagai mono) |
| Manrope, Outfit, Urbanist | dikeluarkan dari display | geometric template Tailwind, tidak punya suara di ukuran display (boleh sebagai text) |
| Instrument Sans | **text saja** | text face yang baik, terlalu polos dan umum sebagai display |
| Playfair Display, Cormorant (Garamond), Space Grotesk, Inter, Poppins, Montserrat | tidak ada di library | sudah lama menjadi wajah "AI landing page"; Inter/Poppins/Montserrat/Space Grotesk juga dilarang total (§2) |

Yang tidak dimasukkan ke daftar: EB Garamond, Lora, Literata, Nunito, Figtree, Work Sans, dst. tetap ada sebagai **character 1** (tenang, sah untuk level 1–2) dan tidak pernah di-deal di level 3–5.

## 3. Character dan level kreativitas

Setiap pairing punya `character`: **1** = tenang/netral (grotesk kerja, serif teks), **2** = punya suara (Bricolage sempit, Newsreader, Young Serif, Pathway Extreme, set bold), **3** = display paling khas (didone kontras tinggi, wide ekstrem, heavy/playful). Dealer menyaring pool berdasarkan level lalu menambah skor untuk character tinggi:

| Level | Pool character | Bobot character | Perlakuan tipe |
| --- | --- | --- | --- |
| 1 Faithful | 1–2 (sedikit condong ke 1) | — | skala default, tanpa efek teks; mood `calm`/`trusted`/`precise` |
| 2 Refined | 1–2 | — | line-mask reveal pada headline |
| 3 Adapted | 2–3 | +0.8 per langkah di atas 2 | display boleh `--t-display` di hero, split reveal |
| 4 Remix | 2–3 | +1.6 | kontras skala ekstrem (display ≥ 2× h2), satu "type moment" per halaman |
| 5 Experimental | 2–3 | +2.4 (hampir selalu c3) | type ikut interaksi: axis (`wdth`, `opsz`, `YEAR`, `wght`) digerakkan cursor/scroll; `css` dengan `--creativity 5` atau `--axes` memuat rentang axis-nya (§3b) |

Skor = kind × 2 + mood cocok × 1.5 + bonus character + jitter acak (0–0.9, deterministik dengan `--seed`). Field lama `expressive` sekarang sama dengan `character: 3`.

## 3b. Axis variable: dimuat sesuai yang dipakai CSS

`type.mjs css` membangun URL css2 Google Fonts dengan axis yang benar-benar dipakai:

- **`opsz`** dimuat (rentang penuh) untuk face yang punya `opsz` di library (Bodoni Moda, Imbue, Newsreader, Bricolage, Piazzolla, Hedvig, Pathway Extreme…). Browser memakai optical size otomatis sesuai ukuran font, jadi headline besar otomatis lebih tajam.
- **`wdth`** dimuat kalau `--display-stretch` ≠ 100% (Bricolage 88%, Pathway Extreme 75%, Archivo 110%, Mona 104%, Anybody 130%). Tanpa axis ini `font-stretch` diam-diam tidak berpengaruh.
- **Axis custom** (`YEAR`, `ROND`, `SOFT`, `WONK`…) dimuat kalau dipakai di `--display-axes`; script lalu mencetak aturan `font-variation-settings` untuk `.headline`.
- Urutan axis mengikuti aturan css2: alfabetis, tag huruf kecil dulu lalu huruf besar, mis. `family=Pathway+Extreme:opsz,wdth,wght@8..144,75..100,500`, `family=Climate+Crisis:YEAR@1979..2050`.
- Display hanya dimuat di satu weight (`--display-weight`); text dan mono 400;500.
- **`--axes`** (otomatis dengan `--creativity 5`): `type.mjs css <id> --axes` memuat rentang penuh `wght` (dan `wdth` kalau ada) dari display face, mis. `family=Mona+Sans:wdth,wght@75..125,200..900`, supaya scroll/cursor bisa menggerakkan axis (`el.style.fontVariationSettings = '"wght" 640'`, atau `font-weight`/`font-stretch`). Rentangnya ada di `library/type.json` (`display.wght`, `display.wdth`, dari metadata Google Fonts). Face statis (Krona One, Anton, Bagel…) tidak punya axis: script mencetak catatan, dan gerak tipe memakai transform, scale, atau letter-spacing, atau deal pairing lain.

Setiap URL di library sudah divalidasi (HTTP 200 + `@font-face`) dengan User-Agent Chrome untuk kelima kind, dan dirender di specimen headless Chrome (display, body 16px, label mono 11px). Doto (dot-matrix) dicoba lalu dibuang: terlalu tipis di ukuran h2.

## 4. Pairing cepat (ringkasan; daftar lengkap: `type.mjs list`)

| Rasa brand | Contoh id (character) | Contoh Display / Text / Mono |
| --- | --- | --- |
| Makanan, bakery, snack, retro (hangat, playful) | `bagel` 3, `shrikhand` 3, `young-serif` 2, `eczar` 2, `besley` 2 | Bagel Fat One / Onest / DM Mono |
| Fashion, beauty, parfum, hotel (premium) | `bodoni-moda` 3, `imbue` 3, `gloock` 3, `darker-grotesque` 3 | Bodoni Moda / Albert Sans / IBM Plex Mono |
| Penerbit, heritage, advisory, budaya | `libre-caslon` 2, `piazzolla` 2, `newsreader` 2 | Libre Caslon Display / Libre Franklin / DM Mono |
| Studio, wellness, klinik (tenang tapi khas) | `hedvig` 2, `newsreader` 2, `schibsted` 2, `hanken` 1 | Hedvig Letters Serif / Hedvig Letters Sans / Fragment Mono |
| Brand konsumen berkarakter | `bricolage` 2, `funnel` 2, `gabarito` 2 | Bricolage Grotesque (88%) / Figtree / DM Mono |
| Software, developer, AI | `pathway-extreme` 2, `familjen` 2, `mona` 2, `plex` 1 | Pathway Extreme (75%) / Pathway Extreme / JetBrains Mono |
| Hardware, audio, mobilitas, alat | `krona-one` 3, `pathway-extreme` 2, `archivo` 2, `mona` 2 | Krona One / Instrument Sans / Space Mono |
| Olahraga, outdoor, event, transport | `sofia-xcond` 2, set bold (§5) | Sofia Sans Extra Condensed / Sofia Sans / Azeret Mono |
| Game, mainan, arcade, signage | `rubik-mono` 3, `bungee` 3, `dela-gothic` 3, `anybody` 3, `unbounded` 2 | Rubik Mono One / Rubik / Kode Mono |
| Aktivisme, festival, streetwear | `climate-crisis` 3, `gasoek` 3 | Climate Crisis / Work Sans / Martian Mono |

Catatan per face: Shrikhand, Bagel, Climate Crisis, Gasoek, Bungee, Rubik Mono One, Dela Gothic, Krona One hanya untuk headline (body/label selalu text/mono). Climate Crisis, Gasoek, Bungee, Rubik Mono One dicetak kapital (`--display-case: uppercase`), maksimal 3 kata per baris. Krona One, Rubik Mono One, Anybody, Climate Crisis sangat lebar: jaga headline pendek.

## 5. Varian bold (Anton dan sejenisnya)

Untuk brand yang suaranya keras: poster, olahraga, street food, sneaker, festival, minuman energi. Display tebal/condensed, **selalu kapital**, leading rapat (`--display-case: uppercase`, `--display-leading: .9` dicetak oleh `type.mjs css`), dipasangkan dengan body sans yang tenang supaya tetap terbaca.

| id | Display / Text / Mono | Character | Cocok untuk |
| --- | --- | --- | --- |
| `anton` | Anton / Work Sans / DM Mono | 2 | poster, olahraga, street food, kampanye |
| `league-gothic` | League Gothic / Hanken Grotesk / JetBrains Mono | 2 | poster editorial, event, minuman craft |
| `antonio` | Antonio 700 / Manrope / JetBrains Mono | 2 | perlengkapan olahraga, outdoor, launch tech |
| `big-shoulders` | Big Shoulders 800 / Archivo / Martian Mono | 3 | industri, festival, transportasi |
| `archivo-black` | Archivo Black / Archivo / Martian Mono | 2 | streetwear, sneaker, minuman energi |

Aturan: hanya headline yang bold (h1/h2, angka besar); body, label, dan HUD tetap dari text/mono. Maksimal 3 kata per baris headline condensed, ukuran `--t-display` hanya di hero. Bebas Neue dan Oswald sengaja tidak dimasukkan: terlalu sering dipakai template.

## 6. Atribusi

Pairing `source: "rasya-taste-v4"` di `library/type.json` berasal dari rasya-taste-v4 (fork Taste Skill 2.5.1 oleh Leonxlnx, MIT). Mono ditambahkan untuk pairing yang belum punya (`monoAdded: true`) karena layout system skill ini memakai mono untuk label, HUD, dan hint. Pairing `source: "wiv2"` dikurasi untuk skill ini; semua font dari Google Fonts (OFL).
