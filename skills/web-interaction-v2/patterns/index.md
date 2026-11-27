# Index pola

12 pola dari 10 referensi kurasi tim. Pilih dari **apa yang harus dijelaskan** (story job), bukan dari efek yang paling keren. Setiap file pola berisi story contract, angka referensi → `CONFIG`, tangga teknik, tabel level kreativitas, aset + prompt, markup, inti kode, mobile/reduced-motion, dan jebakan.

## Story job → pola

| Story job (yang dijelaskan) | Pola | Ref | Template | Trigger | Teknik default | Berat |
| --- | --- | --- | --- | --- | --- | --- |
| Masuk ke dunia brand, set mood | [`film-scroll-opening`](film-scroll-opening.md) | R03 | overlay (pinned) | scroll | video/sequence di-scrub + portal mask CSS | Sedang |
| Kepribadian, subjek bereaksi, produk 360° | [`cursor-gaze-video`](cursor-gaze-video.md) | R04 | overlay / split | cursor, drag | `scrub-clip` all-intra | Sedang |
| Varian produk (rasa, warna) | [`variant-spin-swap`](variant-spin-swap.md) | R01 | split / center | klik | cutout rotateY + blur, swap di puncak | Ringan |
| Rentang produk | [`object-shelf`](object-shelf.md) | R07 | track | wheel, drag | cutout + transform DOM + spring per item | Ringan |
| Proses dibuat/dipakai, langkah demi langkah | [`process-chapters`](process-chapters.md) | R02 | chapters (pinned) | scroll | image sequence di canvas + story clock → counter | Sedang |
| Bahan mentah → produk jadi | [`transform-reveal-3d`](transform-reveal-3d.md) | R12 | chapters (pinned) | scroll | sequence/scrub-clip, Three.js untuk level atas | Berat |
| Anatomi, bagian-bagian | [`pick-and-inspect`](pick-and-inspect.md) | R05 | panel | klik, keyboard | SVG/gambar + clone terangkat + panel detail | Ringan |
| Rutinitas perawatan, before → after | [`brush-and-wiggle`](brush-and-wiggle.md) | R18 | split / panel | drag, tap | render realistis + erase Canvas 2D + spring | Ringan |
| Unveil karya/produk utama | [`curtain-unveil`](curtain-unveil.md) | R03 | overlay (pinned) | scroll | clip-path polygon bergelombang | Ringan |
| Katalog, menu, lookbook, cerita berhalaman | [`page-turn-book`](page-turn-book.md) | R03 | center | scroll, drag/swipe, panah | CSS 3D page flip | Sedang |
| Dunia/komunitas/koleksi di sekitar satu hero | [`orbit-gallery`](orbit-gallery.md) | R19 | center / overlay | wheel, drag, panah | kartu CSS 3D di silinder + hero turntable | Sedang |
| Semesta brand yang playful, ekosistem | [`depth-fly-through`](depth-fly-through.md) | R20 | pinned full | scroll | kamera CSS 3D perspective + objek melayang | Sedang |

Berat: **Ringan** = CSS/SVG/DOM, aset gambar saja · **Sedang** = video/sequence atau CSS 3D besar · **Berat** = WebGL/Three.js. Mode B maksimal 2 section Sedang-besar/Berat (`references/full-landing.md`).

## 10 referensi kurasi

| Ref | Situs | Bagian yang dipilih tim | Teknik yang sebenarnya | Pola | Catatan riset |
| --- | --- | --- | --- | --- | --- |
| R01 | [Bowld](https://dribbble-shot.elx.onl/bowld-hero/) | interaksi 3D saat objek berganti | `model-viewer` spin 720° + blur 12px, swap di 0.6 s, tema & copy & stiker dikoreografikan ±2.1 s | `variant-spin-swap` | `research/R01-bowld.md` |
| R02 | [Bloom Burr](https://dribbble-shot.elx.onl/bloom-burr/) | proses pembuatan kopi (Three.js) | 3 chapter pinned di-scrub, geometri prosedural, hand-off objek, counter dari story clock | `process-chapters` | `research/R02-bloom-burr.md` |
| R03 | [The Varnish](https://dribbble-shot.elx.onl/the-varnish/) | scroll awal, show lukisan, buku | video scrub + portal mask; tirai clip-path; buku SkinnedMesh dibalik scroll (tanpa swipe) | `film-scroll-opening`, `curtain-unveil`, `page-turn-book` | `research/R03-the-varnish.md` |
| R04 | [Breeder](https://dribbble-shot.elx.onl/breeder-landing/) | anjing menoleh ikut cursor | video all-intra 6 s di-scrub cursor, bukan 3D | `cursor-gaze-video` | `research/R04-breeder.md` |
| R05 | [Dental Enamel](https://per-celebrate-continue-housewares.trycloudflare.com/es-saas-dental-enamel/) | section 2, klik gigi | odontogram SVG prosedural, clone terangkat spring 550 ms, panel `aria-live` | `pick-and-inspect` | `research/R05-dental-enamel.md` |
| R12 | [Palmo](https://www.palmo.co.in/) | 3D scroll | R3F sticky canvas, kelapa terbelah di-scrub, burst scroll-locked → kaleng, runway spin 720° | `transform-reveal-3d` | `research/R12-palmo.md` |
| R18 | [Pediatric Wiggle](https://per-celebrate-continue-housewares.trycloudflare.com/es-saas-pediatric-dentist-wiggle/) | oke, tapi harus lebih realistis + layout rapi | SVG + Canvas erase, gigi goyang spring (k 240, d 6), copot setelah 5 tap | `brush-and-wiggle` | `research/R18-pediatric-wiggle.md` |
| R07 | [Agrumea Farm](https://www.agrumeafarm.it/en) | scroll produk | rak toples miring tak berujung, wheel/drag, spring per item, label 3D | `object-shelf` | `research/R07-agrumea-farm.md` |
| R19 | [The Immortals](https://theimmortals.world/) | galeri foto mengelilingi objek | strip WebGL looping dibengkokkan shader, fade kedalaman, snap + counter tahun | `orbit-gallery` | `research/R19-the-immortals.md` |
| R20 | [Superplay](https://www.superplay.co/) | scroll parallax + objek melayang | kamera CSS 3D (`perspective: 500px`) maju di kedalaman, loop melayang, warna latar berganti | `depth-fly-through` | `research/R20-superplay.md` |

Catatan riset lengkap ada di folder `research/` Web Interaction Lab (tidak ikut terpasang bersama skill). Semua angka penting sudah dipindahkan ke file pola.

## Kombinasi yang sudah terbukti cocok (untuk level 4–5 atau mode B)

| Gabungan | Hasil |
| --- | --- |
| `cursor-gaze-video` + `variant-spin-swap` | subjek menoleh, klik ganti subjek dengan blur di puncak gerak |
| `object-shelf` → `variant-spin-swap` | pilih toples di rak, toples terbang ke hero dan tema halaman berganti |
| `transform-reveal-3d` → `process-chapters` | bahan jadi produk, lalu produk dipakai langkah demi langkah |
| `pick-and-inspect` + `brush-and-wiggle` | pilih bagian, lalu rawat bagian itu |
| `orbit-gallery` + `depth-fly-through` | koleksi mengorbit, scroll terbang masuk ke salah satu dunia |
| `film-scroll-opening` → pola apa pun | pembuka sinematik yang membuka ke section berikutnya lewat portal |
