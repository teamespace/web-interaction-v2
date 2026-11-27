# `<pattern-id>` — <nama singkat>

<!-- Template untuk file pola. Bahasa: prosa Indonesia, kode + komentar kode English.
     Panjang target 150–260 baris. Semua angka dari catatan riset (research/Rxx-*.md); jangan menebak.
     Kode memakai assets/starter/motion-core.js (defineSection, damp, createSpring, range, stickyProgress,
     passProgress, ease, clamp, mapRange, createVelocityTracker), pointer-kit.js (bindDrag), split.js,
     kit.js (hud, armHint, initReveals). Section HTML memakai explain layer + data-layout dari layout-system.md. -->

| | |
| --- | --- |
| **Referensi** | Rxx — Nama ([url](url)) · bagian yang dipakai |
| **Menjelaskan** | story job, mis. "variasi produk", "proses pembuatan", "anatomi/bagian" |
| **Cocok untuk** | 3–5 contoh brand/produk |
| **Template layout** | `split` / `center` / `overlay` / `panel` / `chapters` / `track` |
| **Trigger** | cursor / scroll / klik / drag / wheel / waktu |
| **Teknik default** | Lite / Standard / Rich + satu frasa |

## Story contract

Dua contoh kalimat "Interaksi ini menunjukkan ___ dengan cara ___; penonton belajar ___." untuk dua brand berbeda, plus contoh explain layer:

```
eyebrow:   Fig. 02 — …
headline:  …                (≤ 8 kata, klaim)
explainer: …                (≤ 140 karakter: apa yang dilakukan + apa yang terlihat)
hint:      …                (1–3 kata)
hud:       <label> · <progress> · <counter>
```

## Anatomi

Urutan yang dilihat penonton, bernomor. Sebut layer (belakang → depan).

## Angka dari referensi → CONFIG

| Parameter | Default (referensi) | Rentang aman | Catatan |
| --- | --- | --- | --- |

## Tangga teknik

- **Lite** — …
- **Standard (default)** — …
- **Rich** — …

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | … |
| 2 Refined | … (perbaikan atas referensi) |
| 3 Adapted | … |
| 4 Remix | … (gabung dengan pola apa) |
| 5 Experimental | … |

## Aset

| File | ID (`assets.md`) | Spesifikasi | Prompt template |
| --- | --- | --- | --- |

Catatan rute: hal khusus untuk OpenArt / Google Flow / API (mis. butuh start+end frame).

## Markup

HTML section dengan explain layer dan data-layout (≤ 30 baris).

## Inti kode

Snippet JS ≤ ~70 baris: CONFIG + defineSection(...) dengan update / renderStatic / onEnter / onLeave / destroy.

## Mobile, touch & reduced-motion

## Jebakan

Bug atau kelemahan yang ditemukan di referensi + cara menghindarinya.
