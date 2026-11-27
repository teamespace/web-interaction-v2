# Aset: jenis, spesifikasi, dan rute pembuatan

**Aturan utama: subjek selalu aset nyata.** Produk, kemasan, makanan, orang, hewan, tempat, bagian tubuh, alat, dan objek apa pun yang menjadi isi cerita **di-generate** (rute A/B/C) atau memakai aset milik user. Subjek **tidak pernah digambar sendiri** dengan SVG, CSS, atau Canvas 2D. Kalau tidak ada generator sama sekali, objek dibuat dengan **Three.js yang realistis** (material PBR + environment + bayangan, lihat `three-realism.md`), bukan bentuk datar.

SVG/CSS/Canvas hanya untuk lapisan UI: garis, grid, ikon UI, label, mask, grain, hit area transparan, efek (busa, partikel kecil, sapuan), dan dekorasi geometris yang memang bagian dari gaya.

File ini router aset. Baca dulu untuk menentukan **aset apa** yang dibutuhkan pola, lalu buka file rute yang dipilih user:

| Rute | Gambar | Video | File |
| --- | --- | --- | --- |
| **A. MCP** | OpenArt (`openart_generate_image`), atau MCP gambar lain yang terhubung | OpenArt (`openart_generate_video`, start/end frame) | `assets-openart.md` |
| **B. Claude in Chrome → Google Flow** | Nano Banana di dalam Flow | Veo / Omni: Frames to Video, Ingredients, Extend | `assets-google-flow.md` |
| **C. API key** | `scripts/gen_image.py` (OpenAI gpt-image, Gemini) | `scripts/gen_video.py` (Gemini, fal) | `assets-api.md` |
| **D. Aset user / Three.js** | folder/URL dari user; tanpa generator → objek Three.js PBR | footage user; tanpa generator → scene Three.js PBR | bagian 6 di bawah |

Rute gambar dan rute video boleh berbeda (mis. gambar lewat API key, video lewat Flow).

## 1. Deteksi rute yang tersedia (sebelum bertanya)

Cek cepat, lalu tawarkan pilihan dengan rekomendasi:
- **MCP**: ada tool bernama `mcp__openart__*` (atau `openart_*`) di sesi? Kalau ada, panggil `openart_model_list` untuk saldo kredit.
- **Chrome**: ada tool `mcp__claude-in-chrome__*`? Kalau ada, rute B mungkin. User harus sudah login Google di Chrome.
- **API key**: `env | cut -d= -f1 | grep -E '^(OPENAI_API_KEY|GEMINI_API_KEY|FAL_KEY)$'` (hanya nama variabel, **jangan pernah mencetak nilainya**).
- **ffmpeg**: wajib untuk post-processing video (`ffmpeg -version`).

Pertanyaan ke user (satu kali, digabung dengan intake lain):

> **Aset gambar & video mau dibuat lewat mana?**
> 1. MCP OpenArt (terdeteksi, saldo N kredit) · 2. Google Flow lewat Claude in Chrome · 3. API key (OPENAI/GEMINI/FAL terdeteksi: …) · 4. Aset sendiri (folder/URL) · 5. Tidak ada generator → objek dibuat dengan Three.js realistis
>
> Rekomendasikan rute yang terdeteksi. Skill **tetap generate** semua aset subjek yang dibutuhkan pola; yang ditanyakan hanya rutenya dan persetujuan biayanya.

Rule zero: **jangan pernah menulis, menyalin, atau mencetak API key** ke file mana pun. Key hanya dibaca dari environment oleh script.

## 2. Jenis aset (dipakai di file pola sebagai ID)

| ID | Apa | Spesifikasi akhir | Dibuat dari |
| --- | --- | --- | --- |
| `still` | Foto/ilustrasi utuh (hero, kartu, panel) | WebP, lebar 1600–2400 (hero) / 800–1200 (kartu), q80–86, ≤ 350 KB | image |
| `cutout` | Objek tanpa background (produk, objek melayang, stiker) | WebP alpha, tepi bersih di latar gelap & terang. Sisi panjang **sesuai ukuran tampil × 2**: objek kecil/melayang/item rak/close-up **400–600 px, ≤ 120 KB**; hero cutout 1200–1600, ≤ 300 KB | image (transparan langsung, atau latar hijau/biru polos → `media_prep.sh key`). Resize: `media_prep.sh webp in.webp out.webp 560` (ffmpeg libwebp, alpha tetap; tidak butuh `cwebp`) |
| `variant-set` | N gambar objek yang sama dalam varian (rasa, warna) dengan kamera/cahaya identik | sama dengan `cutout`/`still`; semua varian satu kanvas (mis. 4:5 1200×1500), objek mengisi ±80% tinggi, baseline sama | image2image dengan gambar pertama sebagai referensi |
| `plate` | Latar kosong yang cocok dengan objek (meja, ruangan, langit) dengan ruang kosong untuk teks | `still` di rasio final | image |
| `scrub-clip` | Video satu gerakan monoton, kamera terkunci (menoleh, rotasi 360°, buka-tutup, belah) untuk di-scrub cursor/scroll | MP4 H.264 **all-intra** 24 fps, 4–6 s, lebar 1600–1920, ≤ 6 MB, tanpa audio + versi mobile. Markup `data-src` / `data-src-mobile` tanpa `src`; JS memilih satu dan memuatnya sebagai Blob (`cursor-gaze-video.md`) | video start frame + end frame → `media_prep.sh scrub` |
| `loop-clip` | Ambient loop mulus (asap, air, kain, langit) | MP4 GOP normal, 4–8 s, ≤ 3 MB, frame awal = akhir. `<video muted loop playsinline preload="auto">`: clip pendek ini harus siap sebelum terlihat (`metadata` membuat frame pertama kosong sesaat) | video dengan start = end frame, atau `media_prep.sh pingpong` |
| `sequence` | Frame dari video untuk di-scrub di canvas (paling stabil di iOS) | WebP per frame, 24 fps, ≤ 8 MB total, `manifest.json` | `scrub-clip` → `media_prep.sh frames` |
| `texture` | Grain/noise (UI) · label, material, kain untuk Three.js | grain: CSS/SVG `feTurbulence` · label/material: WebP tileable 1024–2048 | grain: code · label/material: image (generate) |
| `model` | GLB 3D | Draco/Meshopt, ≤ 2 MB, ≤ 50k tris | dari user; generator 3D kalau terhubung (mis. MCP Higgsfield `generate_3d` dari foto produk hasil generate); tanpa itu Three.js PBR (`three-realism.md`) dengan tekstur hasil generate |

Setiap file pola punya tabel **Aset** yang memakai ID ini, lengkap dengan prompt template.

## 3. Aturan prompt (semua rute)

Bentuk prompt yang bekerja:

```
<medium + era/finish>: <subjek + aksi>. <komposisi + kamera + posisi subjek + ruang kosong>.
<cahaya>. <palet, sebut warnanya>. <tekstur/finish>. No text, no letters, no words, no watermark, no signature.
```

- **Mulai dari sumber konkret**, bukan mood: "studio product photo like a 1970s Braun catalogue", bukan "modern clean".
- **Rasio final sejak awal** (16:9 hero, 4:5 kartu, 9:16 stage mobile). Jangan crop dari 1:1.
- **Sisakan ruang** untuk teks: "empty calm area on the left third for a headline".
- **Kalimat negatif teks selalu ada** (script API menambahkannya otomatis).
- **Konsistensi set**: varian dibuat dengan image2image dari gambar pertama + kalimat "same camera angle, same lighting, same framing, only the <flavour/colour> changes".
- **Untuk video**: satu gerakan, satu arah, kamera terkunci: "locked-off camera, no camera movement, the head slowly turns from left to right, nothing else moves". Hindari elemen hidup di latar (air, daun, kerumunan) untuk `scrub-clip`, karena ikut maju-mundur saat di-scrub.
- **Start/end frame**: buat dua still dengan kamera identik (end frame = image2image dari start frame dengan pose berbeda). Untuk loop, start = end.
- **Cutout**: "isolated on a pure flat #00FF00 green background, no shadow on the background, soft even light", lalu `media_prep.sh key` (key hijau otomatis memakai despill). Kalau model mendukung transparansi (OpenAI `--transparent`), pakai itu. Bayangan tidak di-bake: bayangan kontak dibuat terpisah di CSS (elips `radial-gradient` di bawah objek).
  - Objek hijau/mint (matcha, sikat mint, botol hijau): latar **biru** polos (`isolated on a pure flat #0000FF blue background`), lalu `media_prep.sh key in.png out.webp 0x0000ff` (matte biru + despill biru `b ≤ max(r,g)+6`; hijau dan putih tidak tersentuh). Diuji pada sikat mint dengan bulu putih: bulu utuh, tanpa tepi biru di latar terang. Key putih (`0xffffff`, colorkey tanpa despill) hanya untuk objek hijau **tanpa** bagian putih: ia ikut memakan bulu, jahitan, label, dan highlight putih.
  - Objek biru: latar #00FF00 seperti biasa. Objek biru **dan** hijau: magenta polos + `key in.png out.webp 0xff00ff` (colorkey), lalu cek tepi.
  - Stiker berbingkai putih: generate di #00FF00, **jangan pernah putih**; key putih ikut menghapus bingkainya.
  - Kaca/transparan (toples, botol bening, gelas): jangan di #00FF00, karena hijau tembus ke dalam produk dan ikut ter-key. Pakai latar putih atau abu terang + output transparan dari provider (OpenAI `--transparent`), atau biarkan latar plate dan jangan di-cutout.
- **Set varian**: semua varian memakai satu kanvas (mis. 4:5 1200×1500), objek mengisi ±80% tinggi dengan baseline (dasar objek) di tinggi yang sama, supaya swap tidak meloncat.
- **Realisme** (permintaan tim untuk R18): sebut material, cahaya, dan lensa ("macro 100mm, soft window light, subsurface scattering on enamel"), jangan "3D render cartoon" kecuali memang gaya yang dipilih.

## 4. Alur kerja aset

1. **Asset plan** (masuk ke brief): tabel `file | ID | rasio/ukuran | prompt singkat | rute`. Hitung perkiraan biaya (kredit OpenArt / jumlah generate) dan minta persetujuan sebelum generate batch.
2. **Generate** lewat rute terpilih. Simpan hasil mentah di `<build>/assets/raw/` dengan nama deskriptif.
3. **Post-process** dengan `scripts/media_prep.sh`: `webp` untuk still (juga resize cutout, alpha tetap), `key` untuk cutout dari latar hijau/biru, `bbox` untuk posisi objek di kanvas cutout (lebar objek ÷ kanvas, garis dasar → ukuran item dan `transform-origin`), `scrub`/`loop`/`pingpong`/`frames`/`poster` untuk video. Hapus audio (script sudah melakukannya).
   - **Setiap edit gambar** (image2image "hapus X", "tambah plak", "ganti label"): `media_prep.sh diff master.png edit.png diff.png` lalu lihat `diff.png`. Putih = piksel yang berubah. Hanya area yang diminta boleh putih; kalau ada yang lain (round 2: edit "hapus satu gigi" menghapus **dua**, model juga sering menggeser warna seluruh gambar sedikit), ulangi edit atau tempel balik hanya area itu dengan `maskedmerge` (`brush-and-wiggle.md`).
4. **Taruh** versi final di `<build>/assets/`, catat sumber di README build (rute, model, prompt ada di sidecar `.json` untuk rute API).
5. **Cek**: tidak ada teks/logo palsu, tepi cutout bersih, varian konsisten, ukuran sesuai budget `quality-gate.md`.

## 5. Kapan boleh tidak generate

- User memberi aset sendiri → pakai itu (kompres, cutout kalau perlu), jangan diganti diam-diam.
- Elemen UI murni (garis, grid, ikon UI, grain, mask, partikel kecil) → CSS/SVG/Canvas, tidak perlu generate.
- Saldo/kredit tidak cukup → tawarkan model yang lebih murah atau rute lain, atau minta user menyediakan foto. Jangan mengganti subjek dengan gambar SVG.
- Tidak ada generator sama sekali → objek pakai Three.js PBR (`three-realism.md`); foto suasana/orang/tempat minta dari user. Tulis di README aset mana yang masih perlu foto asli.

Placeholder hanya boleh **selama generate berjalan**, dengan atribut `data-placeholder` supaya `check.mjs` menolaknya. Tidak ada placeholder yang tersisa saat hasil diserahkan.

## 6. Rute D: aset user, atau Three.js tanpa generator

- Folder/URL dari user: cek lisensi kalau aset dicari sendiri. Kompres dengan `media_prep.sh webp`, cutout dengan `media_prep.sh key` atau minta versi PNG transparan.
- Tanpa generator: objek (kemasan, botol, toples, cangkir, buah, alat, perangkat) dibangun di Three.js dengan geometri yang benar (`LatheGeometry` untuk benda putar, `RoundedBoxGeometry` untuk kotak/pouch, `ExtrudeGeometry` untuk logo/plat), `MeshPhysicalMaterial`, `RoomEnvironment`/HDRI, tone mapping ACES, dan bayangan kontak. Resep lengkap di `three-realism.md`.
- Grain, kertas, noise: `feTurbulence` / Canvas (ini UI, boleh).
- Yang **tidak boleh**: ilustrasi SVG/CSS sebagai pengganti foto produk, gigi, makanan, orang, atau tempat. Hasil R05/R18 yang memakai SVG adalah contoh yang dikritik tim ("buat lebih realistis").
