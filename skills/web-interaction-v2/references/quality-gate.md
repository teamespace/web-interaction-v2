# Quality gate

Wajib sebelum hasil diserahkan. Bagian otomatis dijalankan oleh script; sisanya dicek manual di browser. Laporkan dengan jujur apa yang tidak bisa dicek.

## 0. Otomatis

```bash
node <skill>/scripts/check.mjs <build-folder>
```

Script memakai Google Chrome yang terpasang (sekali install `playwright-core` ke `~/.cache/web-interaction-v2`, ±10 MB). Ukuran default 1440×900 dan 390×844 (lebar < 768 diemulasikan sebagai HP sentuh: `isMobile` + `hasTouch`, jadi `(hover: hover)` dan `finePointer()` false), plus satu pass reduced-motion. Yang dicek:
- console error, request gagal, HTTP ≥ 400, gambar rusak, horizontal overflow, jumlah `<h1>`
- font display/body/mono: bukan font generik (Inter, Roboto, Poppins, Montserrat, Space Grotesk, Arial/Helvetica, system-ui, …) dan benar-benar termuat
- tidak ada placeholder (`data-placeholder`, gambar SVG data-URI) yang tersisa di `.stage`/`.media`/`.panel`
- per `[data-section]`: explain layer lengkap, slot di garis kolom grid, tepi kiri copy seragam, explain layer tidak saling tumpuk, ukuran teks minimum, maksimal 5 ukuran font
- reduced-motion: headline + explainer tetap terlihat

Exit code 1 = ada error, perbaiki dulu. Warning dibaca dan diputuskan. Screenshot per section ada di `<build>/checks/`, **lihat screenshot-nya**, jangan hanya membaca angka.

## 1. Story & layout

- [ ] Story contract ditulis di README build dan terbaca di halaman lewat headline + explainer + HUD.
- [ ] Orang yang baru melihat section bisa menjawab "ini tentang apa" dalam 3 detik tanpa membaca paragraf.
- [ ] Hint ada, jelas, hilang setelah interaksi pertama, tingginya tetap.
- [ ] HUD berubah saat interaksi (label/counter/progress), di posisi yang sama di semua section.
- [ ] Hanya token spacing/tipe/warna dari starter; tidak ada hex literal di komponen.
- [ ] Template layout sesuai pola (atau pilihan yang disebut di brief), tidak ada elemen yang "hampir" sejajar.
- [ ] Momen utama interaksi terjadi di area tengah stage, terlihat tanpa harus mencari.

## 2. Reduced-motion

- [ ] `prefers-reduced-motion: reduce` menghasilkan state statis yang rapi dan tetap bermakna (pakai `renderStatic`). Interaksi boleh tetap ada tapi langsung lompat ke state akhir.
- [ ] Lenis tidak dinyalakan (`setupSmoothScroll` sudah menangani).
- [ ] Section pinned dipendekkan (CSS starter sudah menangani `.section--pinned`).
- [ ] WebGL/video berat diganti poster.

## 3. Touch & mobile

- [ ] Efek hover-only punya pengganti di touch (drag, tap, atau versi otomatis), dicek dengan `finePointer()`.
- [ ] Target sentuh ≥ 44px (R05 gagal di sini).
- [ ] Partikel, resolusi, dan ukuran aset diturunkan di layar kecil; HP tidak mengunduh versi desktop (R04 gagal: 15.8 MB).
- [ ] Di phone, copy + stage + HUD muat satu layar.

## 4. Performa

- [ ] Loop hanya jalan saat section terlihat (`defineSection`). Video/animasi CSS dijeda di `onLeave`.
- [ ] Semua smoothing berbasis `dt` (`damp`, `spring.step(dt)`), bukan faktor per frame.
- [ ] `devicePixelRatio` dibatasi 1.5–2 untuk canvas/WebGL; WebGL di-dispose di `destroy()`.
- [ ] Ukuran diukur ulang di `onResize` dengan transform dibersihkan dulu.

### Budget aset (setelah kompresi)

| Jenis | Mode A (1 section) | Mode B total |
| --- | --- | --- |
| JS sendiri + library kecil (gzip, tanpa three) | ≤ 60 KB | ≤ 150 KB |
| three.js + addons | ≤ 180 KB gz | ≤ 180 KB gz |
| Gambar (`still`, `cutout`, `variant-set`) | ≤ 1.5 MB | ≤ 4 MB |
| Model GLB (Draco/Meshopt) | ≤ 2 MB | ≤ 5 MB |
| Video scrub (all-intra) | ≤ 6 MB desktop, versi mobile lebih kecil | ≤ 12 MB |
| Image sequence | ≤ 8 MB, dimuat bertahap | ≤ 15 MB |

Budget gambar dihitung dari **semua** file, termasuk stiker dan varian yang belum terlihat. Contoh `variant-spin-swap`: 3 varian × 300 KB + 15 stiker × 80 KB = 2,1 MB, lewat budget 1,5 MB. Jadi varian ≤ 250 KB dan stiker ≤ 40 KB (3 × 250 + 15 × 40 = 1,35 MB); thumbnail picker memakai file varian yang sama.

## 5. Aset dan font

- [ ] Semua subjek adalah aset nyata (generate, aset user, atau Three.js PBR). Tidak ada produk/orang/makanan/gigi yang digambar SVG/CSS, tidak ada primitif polos yang tersisa.
- [ ] Pairing font di-deal (`type.mjs`), id-nya tercatat di README; weight display sesuai script, tidak ada 700/800.
- [ ] Tidak ada teks/logo palsu hasil generator; tepi cutout bersih di latar gelap dan terang.
- [ ] Varian konsisten (kamera, cahaya, posisi objek sama).
- [ ] Video tanpa audio, `scrub-clip` all-intra (`media_prep.sh info` menunjukkan keyframes = frames).
- [ ] `alt` bermakna untuk gambar konten; dekorasi `aria-hidden`.
- [ ] Sumber aset (rute, model, prompt) tercatat di README build. Tidak ada API key di file mana pun.

## 6. Aksesibilitas

- [ ] Konten penting tetap HTML (heading, paragraf, link), bukan hanya di canvas.
- [ ] Teks yang di-split tetap terbaca screen reader (`split.js`).
- [ ] Elemen interaktif bisa dijangkau keyboard, fokus terlihat; picker/gallery/book punya navigasi panah.
- [ ] Scroll tidak dibajak tanpa jalan keluar.

## 7. Kebersihan

- [ ] Semua angka penting di `CONFIG` dengan komentar.
- [ ] README build: referensi (Rxx/URL), pola, level kreativitas, story contract, parameter CONFIG, daftar aset, apa yang belum diverifikasi.
- [ ] Tidak ada kode yang disalin mentah dari situs referensi.

## 8. Verifikasi manual di browser

- [ ] Buka hasilnya (preview/dev server atau server statis), coba interaksi utama sungguhan: scroll, hover, drag, klik, keyboard.
- [ ] Cek di lebar desktop dan 375–390px.
- [ ] Kalau sesuatu tidak bisa dicek (rasa di 120 Hz, iOS Safari, gyro), tulis di laporan.
