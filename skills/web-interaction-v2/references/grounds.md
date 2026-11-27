# Ground (latar) dan palet

Ground adalah warna atau bidang yang menguasai section. Feedback tes terakhir: latar beige/coklat/greige yang setengah-setengah membuat halaman terlihat kusam ("yang coklat masih kureng"), sebagus apa pun interaksinya. File ini mengatur cara memilih dan membangun ground. Palet tidak dipilih dengan selera, tapi di-*deal* dengan `scripts/palette.mjs` (§6).

## 1. Komit ke satu ground

Setiap section memakai salah satu dari empat ground ini, dengan sengaja:

| Ground | Contoh | Kapan |
| --- | --- | --- |
| **Warna dalam yang jenuh** | biru ultramarine, merah carmine, hijau botol, aubergine | brand yang punya warna; level 4–5; section klimaks |
| **Off-white bersih dengan tint** | flour `#f6f1e7`, frost `#f7f9fa`, sky `#cbe4f2` | produk dengan foto kuat, layanan, software |
| **Near-black** | soot `#0f0f0f`, blue-black `#0a0d14`, warm-black `#0c0a08` | tech, gaming, produk premium, subjek yang bercahaya |
| **Foto / plate** | foto subjek full-bleed, tekstur material (kayu, kertas, batu) hasil generate | template `overlay` / `chapters`, cerita tentang tempat atau bahan |

**Dilarang**: mid-tone yang kehilangan warna, yaitu beige, coklat susu, greige, abu-abu batu di tengah rentang terang. Secara angka: **OKLCH L 0.45–0.85 dan chroma C < 0.03** = *muddy ground*. Teks tidak kontras di atasnya, foto tenggelam, aksen jadi kotor. `check.mjs` memperingatkan ground seperti ini dan `palette.mjs` tidak pernah men-deal-nya.

Zona abu-abu yang juga berisiko (di-flag di `library/palettes.json`):
- `greige`: off-white hangat yang sudah keruh (L 0.85–0.94, C 0.008–0.03, hue 35–115), mis. `#efe9e0`, `#ddd6c6`. Beige lama starter ada di sini.
- `brown`: coklat gelap yang belum cukup gelap untuk menjadi near-black (L 0.2–0.55, hue 35–95), mis. `#2b2216`, `#472913`.

Keduanya hanya boleh kalau **brand memang menuntutnya** (kopi, kulit, kayu, roti) dan dealer dijalankan dengan `--earthy`. Lalu ground **tidak boleh flat**: wajib dibangun dengan cahaya dan tekstur (§3), atau diganti plate foto material asli.

## 2. Satu warna dominan + satu aksen

- Satu warna menguasai halaman (ground, atau field besar). Satu aksen tajam untuk CTA, progress HUD, fokus, satu kata. Tidak ada warna ketiga di UI; warna lain datang dari foto subjek.
- Aksen tidak dipakai sebagai latar besar kecuali catatan palet (`note`) menyuruhnya.
- `--ink-dim` dan `--line` selalu diturunkan dari `--ink` (color-mix), bukan hex abu-abu terpisah.
- Gradient hanya dari token (`--bg`, `--ink`, `--accent`, putih/hitam via `color-mix`). Tidak ada gradient ungu-ke-biru generik.

## 3. Membangun ground dengan cahaya

Ground flat terasa seperti template. Ground yang hidup punya **satu sumber cahaya yang sama dengan subjek**. Starter sudah menyediakan utility (di `style.css`):

```html
<!-- section biasa -->
<section class="section ground-lit ground-grain" style="--light-x: 72%; --light-y: 28%">
<!-- section pinned: di frame .sticky, BUKAN di section yang tingginya 400vh (gradient-nya akan melar sepanjang scroll) -->
<section class="section section--pinned" style="--scroll-length: 400vh">
  <div class="sticky ground-lit ground-grain" style="--light-x: 72%; --light-y: 28%">
```

- **Cahaya**: `.ground-lit` = radial gradient terang di `--light-x/--light-y` (taruh di arah datangnya cahaya pada foto subjek: kalau bayangan produk jatuh ke kiri bawah, cahaya dari kanan atas) + `var(--bg)` di bawahnya. Kekuatan: `--light: 18%` (campuran putih di pusat cahaya; 10–25%).
- **Vignette**: termasuk di `.ground-lit`, tepi menggelap `--vignette: 22%` (campuran hitam; 0 untuk mematikan). Menarik mata ke tengah stage.
- **Grain**: `.ground-grain` = noise `feTurbulence` (SVG data-URI, ±0.5 KB) di `::before`, `mix-blend-mode: overlay`, `--grain: .14` (0.08–0.2). Menghapus banding gradient dan memberi rasa material. Grain tidak pernah menutupi teks dengan opacity tinggi.
- **Plate**: untuk ground foto/tekstur, aset di-generate seperti aset subjek (`references/assets.md`), dengan ruang kosong untuk teks, lalu scrim gradient dari `--bg` (template `overlay` sudah punya).

Ground near-black juga butuh cahaya: satu glow redup di belakang subjek (`--light: 8%`) membuat hitam terasa dalam, bukan kosong.

### 3a. Menyatu dengan latar studio foto/video

Kalau subjek difoto di atas latar polos (sweep studio, clip turntable), halaman harus memakai warna latar itu, supaya tidak terlihat kotak foto:

1. Ambil warna tepi dengan ffmpeg: `ffmpeg -i in.mp4 -vf "crop=iw:8:0:0,scale=1:1:flags=area" -frames:v 1 -f rawvideo -pix_fmt rgb24 - | xxd -p` (strip 8px atas; ulangi untuk tepi kiri/kanan dan pakai rata-ratanya).
2. Ganti `--bg` (dan `--bg-2` sedikit lebih gelap/terang) dengan warna itu, lalu hitung ulang `--ink-dim`: `node scripts/palette.mjs dim <ink> <bg baru>`.
3. Sembunyikan sisa tepi dengan mask lonjong yang lembut di media: `mask-image: radial-gradient(closest-side, #000 70%, transparent)`, supaya tidak ada persegi yang terlihat walau warnanya meleset sedikit.
4. Jangan menaruh `.ground-lit` / `.ground-grain` di atas sambungan itu: cahaya dan grain hanya di area yang tidak bersentuhan dengan tepi media (mis. di belakang copy), atau pakai glow di belakang subjek yang warna pusatnya sama dengan latar foto.

### 3b. Tint per produk (level 1–3)

Ground boleh bergeser ke warna produk yang aktif (rak produk, varian), tapi tetap tipis: campur `--bg` dengan warna produk di L 1–3 (≈ 6–14%). Pilih urutan supaya produk yang bersebelahan punya hue berdekatan: blush → sage langsung menghasilkan campuran keruh (chroma 0.026, masuk zona muddy). Periksa setiap tint dengan `palette.mjs dim <ink> <tint>` dan naikkan `--ink-dim` ke nilai tertinggi yang dibutuhkan semua tint.

## 4. Kontras (dicek di ground sebenarnya)

| Teks | Target | Catatan |
| --- | --- | --- |
| Body, explainer, caption | ≥ 4.5:1 | termasuk `--ink-dim`; `palette.mjs css` memilih persentase `--ink-dim` yang ≥ 5:1 (ada cadangan untuk cahaya dan grain). Kalau `--bg` diganti (warna sampel foto, tint), jalankan `palette.mjs dim <ink> <bg>` |
| Label: eyebrow, HUD, hint, callout | ≥ 4.5:1 | label kecil (12px) tidak dapat keringanan "large text" |
| Headline display | ≥ 3:1 | tetap usahakan 4.5:1 |
| Teks di stage (callout, nama, angka) | ≥ 4.5:1, atau ≥ 3:1 kalau ≥ 24px | `check.mjs` mengecek semua teks terlihat di `.stage`, `.panel`, `.aside`, `.caption`; teks dekoratif diberi `aria-hidden="true"` |
| Teks di atas media/foto | ≥ 4.5:1 terhadap piksel di belakangnya | pakai scrim; cek di screenshot, karena script tidak bisa menghitung kontras di atas gambar |
| `--accent-ink` di atas `--accent` | ≥ 4.5:1 | sudah dihitung di `library/palettes.json` (`contrast.accentInk`) |

"Ground sebenarnya" = warna latar efektif di belakang teks itu (naik ke parent sampai ketemu background yang tidak transparan), bukan `--bg` di `:root`. Panel, hint pill, dan section dengan theme swap punya ground sendiri.

## 5. Theme swap per section

Mode landing boleh (dan sering sebaiknya) berganti ground antar section, mengikuti `fields` di palet:

```html
<section class="section" data-theme="field-1"> … </section>
```

- `node scripts/palette.mjs css <id>` mencetak blok `[data-theme="field-N"]` untuk setiap field palet: `--bg`, `--bg-2`, `--ink`, `--ink-dim`, `--line` dihitung ulang (custom property turunan harus dideklarasikan ulang di theme, tidak ikut otomatis), plus `--accent` pengganti kalau aksen terlalu lemah di field itu.
- Ritme: maksimal satu swap per 2 section, satu swap boleh jadi klimaks (field jenuh). Batas antar ground dibuat tegas (hard seam) atau lewat transisi scroll, jangan gradient abu-abu panjang.
- Varian/state yang mengganti warna halaman (level 4–5, `creativity.md`) memakai mekanisme yang sama di `<html data-theme>`.
- **Mode A (satu section)**: catatan palet seperti "blush and aubergine fields in equal shares" ditulis untuk halaman dengan banyak section. Dalam satu section, `:root` tetap menjadi ground dan `field-1` hanya mengisi satu bagian frame (panel, satu band, state klimaks), bukan dibagi 50/50. `palette.mjs css` mencetak pengingat ini.
- **Satu warna per zona dari palet satu field** (mis. `cobalt-field`, `fields: []`, tapi pola butuh warna per zona/chapter seperti depth-fly-through): `node scripts/palette.mjs css <id> --zones 3` menurunkan blok `[data-zone="1..3"]` dari `--bg` (dicampur hitam di bawah ink terang, putih di bawah ink gelap, sejauh ink masih ≥ 7:1), lengkap dengan `--ink-dim` per zona. Jangan memilih hue baru.
- Kontras dicek ulang per theme; `check.mjs` melakukannya per section.

## 6. Deal palet

```bash
node <skill>/scripts/palette.mjs deal --kind <product|service|software|tech|gaming> --mood <m1,m2> --creativity <n>
#   → ambil yang pertama (→); --earthy kalau brand menuntut coklat/greige; --seed n untuk hasil yang bisa diulang
node <skill>/scripts/palette.mjs css <id>      # blok :root + theme swap, tempel ke Brand tokens di style.css
node <skill>/scripts/palette.mjs list --class field
```

- Mood memakai kosakata yang sama dengan `type.mjs`: precise technical calm friendly bold trusted playful warm refined classic.
- Creativity 1–3: ground light, tinted, dark, deep. Creativity 4–5: juga palet **field** (seluruh halaman satu warna jenuh); level 5 lebih memilihnya.
- Dealer melewati 8 palet terakhir yang dipakai (`~/.cache/web-interaction-v2/palette-history.json`), jadi dua build berurutan tidak sama.
- Warna brand user selalu menang: kalau brand punya warna, pakai palet yang ground-nya sesuai kelas di §1 dan ganti aksennya, lalu cek kontras.
- Tulis id palet di brief (baris `Palet:`) dan README build.

## 7. Cek otomatis

`check.mjs` per section: menghitung ground efektif (naik ke parent sampai ada `background-color` yang tidak transparan; `.ground-lit` dihitung warnanya di posisi teks, termasuk cahaya dan vignette; gradient lain dihitung sebagai `background-color`-nya; gambar `url()` dilewati), memperingatkan **muddy ground** (dan greige hangat), dan **error** kalau kontras body/explainer, label (eyebrow, HUD, hint), atau teks lain di stage/panel di ground-nya di bawah target. Teks yang di bawahnya ada gambar, video, atau canvas tetap dicek manual di screenshot.
