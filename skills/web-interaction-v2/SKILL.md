---
name: web-interaction-v2
description: Bikin landing page interaktif kelas Awwwards dari 10 referensi kurasi tim, dalam dua mode, 1 section interaktif atau full landing, dengan level kreativitas 1–5 yang bisa diatur, layout grid yang rapi dan konsisten, dan aset gambar/video yang dibuat lewat MCP OpenArt, Google Flow (Claude in Chrome), atau API key (gpt-image, Gemini, fal). Pakai skill ini setiap kali user minta "bikinin section/landing interaktif", "interaction v2", efek seperti produk berputar lalu berganti, proses dibuat yang di-scroll, subjek menoleh ikut cursor, klik bagian untuk lihat detail, rak produk yang bisa digeser, galeri foto mengelilingi objek, buku yang bisa dibalik, parallax objek melayang, atau menyebut salah satu referensi (Bowld, Bloom Burr, The Varnish, Breeder, Dental Enamel, Palmo, Pediatric Wiggle, Agrumea, The Immortals, Superplay), walaupun tidak menyebut kata skill. Also use for building an interactive hero/section or a full landing page with scroll, cursor, drag or 3D motion and AI-generated assets.
---

# Web Interaction v2

Skill ini menghasilkan **landing page interaktif**: mode **A** satu section, atau mode **B** full landing. Isinya 12 pola gerak yang diturunkan dari 10 referensi kurasi tim (Web Interaction Lab, R01–R20), sebuah layout system yang menjaga semua section rapi dan jelas, dial kreativitas 1–5, dan rute pembuatan aset (OpenArt MCP, Google Flow lewat Claude in Chrome, API key).

Output akhirnya hanya halaman web (HTML/CSS/JS + aset). Tidak ada perekaman atau editing video.

## Parameter

| Parameter | Nilai | Default |
| --- | --- | --- |
| `mode` | `section` (A) · `landing` (B) | `section`; "hero/section/bagian" = A, "landing/full/website" = B |
| `creativity` | `1`…`5` (Faithful → Experimental), lihat `references/creativity.md` | `3` |
| `pattern` | id pola atau kode referensi (`R04`, `cursor-gaze-video`) | dipilih dari story job |
| `assets` | `openart` · `flow` · `api` · `own` · `three` (tanpa generator: Three.js realistis) | ditanya setelah deteksi; aset subjek **selalu** dibuat |
| `stack` | `static` (HTML + ES module) · `react` · `next` · `astro` | `static`, kecuali project user sudah memakai framework |
| `out` | folder output | `web-interaction-lab/demos/<slug>/` kalau ada, selain itu `./<slug>/` |
| `lang` | bahasa teks halaman | `en` (README dan komentar kode juga English) |

Contoh: *"/web-interaction-v2 mode=landing creativity=4 brand='Kopi Senja' pattern=R02,R07 assets=openart"* atau cukup *"bikinin 1 section kayak Breeder tapi untuk sepatu, kreativitas 2"*.

## Pelajaran inti dari riset (baca dulu)

1. **Yang kelihatan berat sering bukan berat.** Anjing 3D yang menoleh (R04) = video di-scrub. Scene kopi (R02) = geometri prosedural tanpa model. "Parallax" Superplay (R20) = satu kamera CSS 3D yang maju. Galeri melingkar Immortals (R19) = strip foto datar yang dibengkokkan. Pilih **teknik gerak** paling ringan yang hasilnya setara: CSS → Canvas 2D → video/sequence → Three.js → GLB.
2. **Ringan di teknik, bukan di visual.** Subjek (produk, makanan, orang, hewan, tempat, gigi, alat) **selalu aset nyata**: di-generate lewat rute yang dipilih, aset user, atau Three.js PBR yang realistis kalau tidak ada generator. Tidak pernah digambar sendiri dengan SVG/CSS (R05 dan R18 yang memakai SVG justru dikritik tim: "buat lebih realistis"). SVG/CSS hanya untuk UI: garis, ikon UI, mask, grain, hit area.
3. **Font tidak pernah generik, ground tidak pernah kusam.** Pairing font dan palet di-*deal* dari library rasya-taste (`scripts/type.mjs`, `scripts/palette.mjs`), bukan dipilih. Inter, Roboto, Poppins, Montserrat, Space Grotesk, Arial/Helvetica, system-ui = gagal `check.mjs`. Ground berkomitmen (warna dalam yang jenuh, off-white bersih dengan tint, near-black, atau plate foto), tidak pernah beige/coklat/greige mid-tone yang keruh (`references/grounds.md`).
4. **Scroll selalu bisa menggerakkan interaksi.** Setiap section interaktif adalah section pinned yang progress-nya dari scroll (`scrollDriver` di `kit.js`), lalu drag, cursor, panah, dan klik menjadi input tambahan yang menggeser posisi scroll lewat `seek`/`nudge`. Satu state, scrollbar selalu jujur, dan pengunjung yang hanya scroll tetap melihat seluruh cerita. Pengecualian hanya untuk interaksi yang memang reaksi langsung (cursor-gaze tetap ikut cursor), tetapi tetap punya jalur scroll.
5. **Satu mesin**: sumber progress (scroll, pointer, waktu) → jendela `range(p, a, b)` → easing → properti. Tabel range di `CONFIG` membuat koreografi gampang di-tweak.
6. **Gerak berbasis waktu**: `damp(x, target, lambda, dt)` dan spring dengan `dt`, bukan `x += (t - x) * 0.1` per frame.
7. **Lifecycle**: setiap section `defineSection` → jalan hanya saat terlihat → `renderStatic` untuk reduced-motion → `destroy`.
8. **Interaksi harus menjelaskan sesuatu.** Explain layer (eyebrow, headline, explainer, hint) dan story contract wajib, dan state saat ini harus terbaca: lewat HUD (stepper lengkap atau readout satu baris) atau caption di stage. Stepper/progress bar opsional. Efek tanpa cerita = gagal, seindah apa pun.
9. **Referensi hampir semua lupa reduced-motion dan touch** (R19 dan R20 tidak punya sama sekali). Di skill ini dua-duanya wajib.
10. **Aset realistis dan konsisten** lebih penting daripada efek tambahan. API key tidak pernah ditulis ke file.

## Alur kerja

### 1. Intake (satu ronde, maksimal 4 pertanyaan)
Simpulkan sebanyak mungkin dari permintaan. Tanyakan hanya yang kosong, digabung dalam satu pesan:
- **Mode & brand/produk**: A atau B; apa yang dijual, untuk siapa; konten/teks yang sudah ada.
- **Apa yang harus dijelaskan interaksi** (story job). Tawarkan 2–3 pola dari `patterns/index.md` yang cocok, dengan rekomendasi.
- **Rute aset**: deteksi dulu (`references/assets.md` §1: tool OpenArt, tool Chrome, nama env var key, ffmpeg), lalu tawarkan pilihan dengan yang terdeteksi.
- **Level kreativitas** kalau tidak disebut (default 3).

Kalau skill berjalan tanpa user (subagent/otomatis), pilih default yang masuk akal dan tulis pilihan itu di README.

### 2. Kunci brief (tulis ke user, tunggu "oke" kecuali berjalan otomatis)

```
Mode:        A — 1 section            Creativity: L3 — Adapted (<satu kalimat apa yang berubah dari referensi>)
Story:       Interaksi ini menunjukkan ___ dengan cara ___; pengunjung belajar ___.
Pola:        <pattern-id> (Rxx) [+ pendukung]   Template: <split|center|overlay|panel|chapters|track>
Teknik:      <Lite|Standard|Rich> — <alasan singkat>
Look:        "Halaman ini terlihat seperti ____"  (kata benda konkret: artefak, tempat, tahun, publikasi)
Palet:       <id dari palette.mjs deal> — ground <light|tinted|dark|deep|field|plate>, --bg … --ink … --accent …
             (satu warna menguasai halaman; cahaya dari arah ___; theme swap di section ___)
Tipe:        <id dari type.mjs deal> — display <family> / body <family> / mono <family>
Explain:     eyebrow · headline · explainer · hint ("Scroll or …") · state: HUD steps | readout | caption (apa yang diukur, nama, nilai + satuan)
Aset:        file | ID | rute | perkiraan biaya
```

Mode B: tambahkan tabel rencana section dari `references/full-landing.md` §2.

### 3. Aset
Ikuti `references/assets.md` lalu file rute (`assets-openart.md`, `assets-google-flow.md`, `assets-api.md`; tanpa generator: `three-realism.md`). **Generate semua aset subjek yang dibutuhkan pola** (still, cutout, varian, clip, sequence, tekstur); jangan menggantinya dengan gambar SVG. Minta persetujuan biaya sebelum batch. Simpan mentah di `assets/raw/`, post-process dengan `scripts/media_prep.sh`, versi final di `assets/`. Sambil menunggu video, lanjutkan build dengan poster/placeholder.

### 4. Build
- Salin `assets/starter/` ke folder output: `index.html`, `style.css`, `motion-core.js`, `kit.js`, `main.js`, plus `pointer-kit.js` / `split.js` kalau pola memakainya. Helper yang sudah ada jangan ditulis ulang.
- Font: `node scripts/type.mjs deal --kind <kind> --mood <m1,m2> --creativity <n>` → ambil yang pertama → `node scripts/type.mjs css <id> --kind <kind>`; tempel `<link>` ke `index.html` dan blok `:root` ke Brand tokens (`references/typography.md`).
- Palet: `node scripts/palette.mjs deal --kind <kind> --mood <m1,m2> --creativity <n>` → ambil yang pertama → `node scripts/palette.mjs css <id>`; tempel blok `:root` (dan blok `[data-theme]` kalau ada swap) ke Brand tokens. Bangun ground dengan cahaya + grain (`.ground-lit`, `.ground-grain`), aturan di `references/grounds.md`. `--earthy` hanya kalau brand memang menuntut coklat/greige.
- Ganti hanya blok **Brand tokens** di `style.css`. Blok **Layout system** tidak diubah (`references/layout-system.md`).
- Section interaktif = `.section--pinned` + `scrollDriver` (`kit.js`; bab tidak rata: opsi `stops`); drag/keys/klik memanggil `seek`/`nudge`; `fitStage(ctx.el)` supaya frame muat 100svh. State terbaca lewat salah satu dari tiga bentuk HUD (`hud--steps`, `hud--readout`, atau caption `data-state-label`). Link keluar halaman ("← All sections") hanya di slot `.page-nav` (`references/layout-system.md` §1a, §4, §7).
- Baca file pola di `patterns/<id>.md` (seluruhnya, ±200 baris). Pakai Markup + Inti kode sebagai titik awal, sesuaikan dengan level kreativitas (tabel "Level kreativitas" di file pola).
- Satu section = satu `defineSection`. Semua angka penting di objek `CONFIG` di atas file, diberi komentar.
- Mode A (satu section sebagai halaman sendiri): headline section memakai `<h1>` (kebanyakan Markup di file pola memakai `<h2>` karena ditulis sebagai section landing).
- Library hanya kalau perlu, dari CDN dengan versi pasti: GSAP 3.12.5, Lenis 1.1.13, Three.js 0.160.0 (import map), Matter.js 0.20.0.
- Mode B: `references/full-landing.md` (struktur `sections/*.js`, ritme, budget total).
- Konten tetap HTML asli; canvas/WebGL/video hanya lapisan visual.

### 5. Cek
- `node scripts/check.mjs <build>` sampai 0 error, lalu **lihat** screenshot di `<build>/checks/`. Script menyajikan folder itu sendiri.
- Buka di browser (server statis: `python3 -m http.server <port> --directory <build>`), coba interaksinya sungguhan di desktop dan ±390px, emulasikan reduced-motion kalau bisa. Jangan menulis `.claude/launch.json` atau file lain ke folder skill; build paralel memakai folder scratch dan port sendiri.
- Jalankan checklist `references/quality-gate.md`.

### 6. Serahkan dan catat
Laporkan dalam beberapa baris: apa yang dibuat, pola + teknik + level, file utama, parameter `CONFIG` yang paling enak di-tweak, aset yang dipakai (rute/model), dan apa yang belum diverifikasi.
Kalau sesi punya akses ke doc tim "Web Interaction Lab", tambahkan satu baris di tab Log kerja.

## Format output

```
<out>/<slug>/
├── index.html      # explain layer + data-layout per section
├── style.css       # brand tokens + layout system (dari starter) + style section
├── motion-core.js  # salinan starter
├── kit.js          # salinan starter (reveal, hint, HUD, scrollDriver)
├── pointer-kit.js  # opsional
├── split.js        # opsional
├── main.js         # CONFIG + defineSection (mode B: sections/<nama>.js)
├── assets/         # final; assets/raw/ untuk hasil generate mentah (+ sidecar .json)
├── checks/         # screenshot + report.json dari check.mjs
└── README.md       # brief terkunci, story contract, referensi Rxx, pola, CONFIG, aset & sumbernya, yang belum diverifikasi
```

## Peta file

| File | Kapan dibaca |
| --- | --- |
| `patterns/index.md` | Selalu: story job → pola, referensi, teknik, berat |
| `patterns/<id>.md` | Setelah pola dipilih (baca seluruhnya) |
| `references/creativity.md` | Saat menentukan level dan menulis brief |
| `references/layout-system.md` | Sebelum build: story contract, explain layer, grid, template |
| `references/typography.md` | Sebelum build: deal pairing font (`scripts/type.mjs`, `library/type.json`) |
| `references/grounds.md` | Sebelum build: deal palet (`scripts/palette.mjs`, `library/palettes.json`), ground, cahaya + grain, kontras, theme swap |
| `references/three-realism.md` | Rung 3D, atau tidak ada generator: objek Three.js yang realistis |
| `references/assets.md` | Saat merencanakan aset; lalu satu file rute: `assets-openart.md` / `assets-google-flow.md` / `assets-api.md` |
| `references/full-landing.md` | Mode B |
| `references/quality-gate.md` | Sebelum menyerahkan |
| `assets/starter/*` | Titik awal setiap build |
| `scripts/check.mjs` | Audit otomatis layout + runtime + font + placeholder + ground/kontras + HUD + pinned (frame muat 100svh, tidak ada elemen fixed di atas copy) |
| `scripts/type.mjs` | Deal pairing font dan cetak `<link>` + token |
| `scripts/palette.mjs` | Deal palet dan cetak token warna `:root` + theme swap per section |
| `scripts/gen_image.py`, `scripts/gen_video.py` | Rute aset API key |
| `scripts/media_prep.sh` | Post-process gambar/video (scrub all-intra, loop, frames, cutout, webp) |
| `scripts/lint_patterns.mjs` | Untuk kontributor: validasi file pola baru |
