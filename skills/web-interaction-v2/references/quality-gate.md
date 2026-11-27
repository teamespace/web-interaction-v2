# Quality gate

Wajib sebelum hasil diserahkan. Bagian otomatis dijalankan oleh script; sisanya dicek manual di browser. Laporkan dengan jujur apa yang tidak bisa dicek.

## 0. Otomatis

```bash
node <skill>/scripts/check.mjs <build-folder>          # script menyajikan folder itu sendiri
node <skill>/scripts/check.mjs http://127.0.0.1:8765/  # atau URL server yang sudah jalan
```

**Menyajikan halaman.** `check.mjs <folder>` menjalankan server statisnya sendiri; tidak perlu dev server. Untuk melihat di browser: `python3 -m http.server 8765 --directory <build>`. Jangan menulis `.claude/launch.json` (atau file lain) ke folder skill. Build paralel: tiap build di folder output/scratch sendiri, port sendiri, dan `--out` sendiri kalau hasil check tidak di folder build.

Script memakai Google Chrome yang terpasang (sekali install `playwright-core` ke `~/.cache/web-interaction-v2`, ±10 MB). Ukuran default 1440×900, 1240×800 (tepi breakpoint 12 kolom) dan 390×844 (lebar < 768 diemulasikan sebagai HP sentuh: `isMobile` + `hasTouch`, jadi `(hover: hover)` dan `finePointer()` false), plus satu pass reduced-motion; tablet: tambahkan `--sizes 1440x900,820x1180,390x844`. Yang dicek:
- console error, request gagal, HTTP ≥ 400, gambar rusak, horizontal overflow, jumlah `<h1>`
- font display/body/mono: bukan font generik (Inter, Roboto, Poppins, Montserrat, Space Grotesk, Arial/Helvetica, system-ui, …) dan benar-benar termuat
- tidak ada placeholder (`data-placeholder`, gambar SVG data-URI) yang tersisa di `.stage`/`.media`/`.panel`
- request media (video/audio) yang di-abort Chrome (`ERR_ABORTED`) bukan error
- per `[data-section]`: explain layer lengkap, slot di garis kolom grid, tepi kiri copy seragam, explain layer tidak saling tumpuk, ukuran teks minimum, maksimal 5 ukuran font (teks berukuran 0 tidak dihitung)
- frame pinned: isi `.sticky` muat di 100svh (**error** kalau terpotong); elemen fixed/absolute tidak menutupi eyebrow, headline, explainer (**error**; pakai `.page-nav`)
- ground (`grounds.md`): latar efektif section (`.ground-lit` dihitung di posisi teks; gambar `url()` dilewati). **Warning** muddy ground (OKLCH L 0.45–0.85 dan C < 0.03) dan greige hangat yang flat; **error** kalau kontras body/explainer, label (eyebrow, HUD, hint), atau teks lain di stage/panel di ground sebenarnya di bawah target. Teks yang berada di atas gambar/video/canvas dilaporkan untuk dicek manual di screenshot
- HUD (opsional, tiga bentuk di `layout-system.md` §1a): kalau ada, **error** "HUD does not say what it measures" untuk bar/ticks tanpa label, nilai bersatuan, atau langkah bernama; warning kalau tanpa `.hud__title`. Tanpa HUD: warning hanya kalau tidak ada `.caption`/`[data-state-label]` yang menamai state
- scroll: warning kalau section dengan `.stage` tidak pinned (`.section--pinned` atau anak `position: sticky`)
- reduced-motion: headline + explainer tetap terlihat

Exit code 1 = ada error, perbaiki dulu. Warning dibaca dan diputuskan. Screenshot per section ada di `<build>/checks/` (`<size>-00-load.png` = tampilan pertama, hint masih terlihat), **lihat screenshot-nya**, jangan hanya membaca angka.

## 1. Story & layout

- [ ] Story contract ditulis di README build dan terbaca di halaman lewat headline + explainer + HUD.
- [ ] Orang yang baru melihat section bisa menjawab "ini tentang apa" dalam 3 detik tanpa membaca paragraf.
- [ ] Hint ada, jelas, hilang setelah interaksi pertama, tingginya tetap; teks reduced-motion (`data-hint-reduced`) tidak menyebut scroll.
- [ ] State saat ini terbaca: HUD lengkap (`hud--steps`), readout satu baris (`hud--readout`), atau caption/label di stage (`data-state-label`). Kalau ada HUD, ia berubah saat interaksi, di posisi yang sama di semua section, dan **mengatakan apa yang diukur**; bukan garis/ticks saja (`layout-system.md` §1a).
- [ ] Section interaktif pinned dan digerakkan scroll (`scrollDriver`); drag/keys/klik memanggil `seek`/`nudge`; hint menyebut scroll (`layout-system.md` §7).
- [ ] Ground berkomitmen (warna dalam, off-white bersih dengan tint, near-black, atau plate), palet di-deal (`palette.mjs`, id di README), tidak ada beige/coklat/greige mid-tone yang flat; ground dibangun dengan cahaya + grain (`grounds.md`).
- [ ] Kontras ≥ 4.5:1 untuk body dan label di ground sebenarnya, juga di atas media dan di setiap theme swap (lihat screenshot).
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
- [ ] Di phone, copy + stage + HUD muat satu layar (`fitStage`; `check.mjs` gagal kalau frame pinned terpotong).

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
