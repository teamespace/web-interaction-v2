# Mode B: full landing

Mode B merangkai beberapa pola jadi satu landing page yang terasa satu cerita. Yang membedakan landing kelas Awwwards dari kumpulan efek adalah **ritme** dan **konsistensi**, bukan jumlah efek.

## 1. Alur cerita dari story job

Susun section mengikuti pertanyaan yang ada di kepala pengunjung. Pilih satu pola per baris (lihat `patterns/index.md`):

| Urutan | Pertanyaan pengunjung | Story job | Pola yang cocok |
| --- | --- | --- | --- |
| 1. Hook | "Ini apa, kenapa menarik?" | buka dunia / kepribadian / varian | `film-scroll-opening`, `cursor-gaze-video`, `variant-spin-swap`, `orbit-gallery` |
| 2. Explain | "Bagaimana cara kerjanya / dibuatnya?" | proses / asal→produk / anatomi / rutinitas | `process-chapters`, `transform-reveal-3d`, `pick-and-inspect`, `brush-and-wiggle` |
| 3. Proof / range | "Ada pilihan apa? Siapa yang pakai?" | rentang produk / koleksi / katalog | `object-shelf`, `page-turn-book`, `orbit-gallery` |
| 4. World / close | "Aku mau jadi bagian dari ini" | semesta brand / unveil + CTA | `depth-fly-through`, `curtain-unveil` + CTA |

Tidak semua baris wajib. Landing 3–6 section sudah cukup. Section penghubung (teks pendek, angka, testimoni) memakai reveal ringan dari `kit.js`, bukan pola baru.

## 2. Rencanakan dulu (masuk ke brief, sebelum build)

| # | Section | Pertanyaan yang dijawab | Pola | Template | Berat | Trigger |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Hero | … | … | overlay | Sedang (video) | cursor |
| 2 | … | … | … | chapters | Berat (WebGL) | scroll |

Aturan ritme:
- **Maksimal 2 momen besar** (WebGL, pinned panjang, video scrub besar) per halaman. Sisanya ringan.
- **Selang-seling berat dan ringan**: setelah section pinned panjang, beri section yang scroll biasa.
- **Tidak ada dua section pembajak scroll berturut-turut** (pinned/scroll-lock/wheel-driven).
- **Satu objek yang terbawa** antar section (produk yang sama muncul lagi) bikin cerita nyambung.
- **Satu bahasa gerak**: easing dan durasi dari token (`--ease-*`, `--dur-*`); angka khusus pola tetap di CONFIG masing-masing.
- **Satu explain layer**: skema eyebrow, gaya hint, posisi HUD sama di semua section (`layout-system.md` §5). Maksimal 4 template berbeda.
- Level kreativitas berlaku per halaman; L4–L5 boleh menaikkan satu section saja jadi momen eksperimental.

## 3. Struktur kode

```
<slug>/
├── index.html          # semua section, nav, import map kalau perlu
├── style.css           # starter + blok per section di bawah
├── motion-core.js      # dari starter, tidak diubah
├── kit.js              # dari starter
├── pointer-kit.js      # kalau ada drag
├── split.js            # kalau ada split text
├── main.js             # initReveals, smooth scroll, import section
├── sections/
│   ├── hero.js         # export default function (el) { return defineSection(el, …) }
│   ├── process.js
│   └── range.js
├── assets/             # final, plus assets/raw/ untuk mentah
└── README.md
```

- **Satu clock**: `ticker` dari `motion-core.js`. Kalau memakai GSAP: `ticker.useGsap(gsap)` lalu `setupSmoothScroll({ Lenis, gsap, ScrollTrigger })`.
- **Satu sumber progress per section**: `stickyProgress(el)` untuk pinned, `passProgress(el)` untuk yang lewat biasa.
- **Event bus kecil** untuk sinkron antar layer: `dispatchEvent(new CustomEvent('section:progress', { detail: { id, p } }))`.
- **Lazy-load yang berat**: `import()` modul WebGL saat section hampir terlihat (IntersectionObserver `rootMargin: '50%'`), prefetch saat idle.
- Lebih dari satu scene WebGL → satu renderer bersama, atau render hanya section yang terlihat.

## 4. Nav, intro, transisi

- Nav sederhana, sticky, bisa keyboard, link ke anchor tiap section. Nav boleh sembunyi saat scroll turun dan muncul saat naik.
- Loader hanya kalau ada aset besar yang harus ditunggu; progress jujur; maksimal ±2.5 s; bisa di-skip.
- Transisi antar section: hand-off objek, portal mask (`film-scroll-opening`), wipe/clip-path, atau warna latar yang berganti. Semua punya fallback reduced-motion (langsung berpindah).

## 5. Budget total

Pakai tabel budget mode B di `quality-gate.md`. Hitung total semua section, bukan per section.

## 6. Checklist tambahan mode B

- [ ] Tabel rencana section ada di README build.
- [ ] Section bisa diakses lewat anchor/URL, tidak hanya lewat scroll berurutan.
- [ ] Maksimal 2 momen besar, tidak ada dua pembajak scroll berurutan.
- [ ] Explain layer konsisten di semua section (`check.mjs` membandingkan per section).
- [ ] Mobile punya alur lebih pendek: section pinned dipendekkan, momen besar disederhanakan (tangga teknik turun satu anak tangga).
