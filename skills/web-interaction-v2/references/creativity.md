# Level kreativitas (`creativity=1…5`)

Satu dial yang mengatur seberapa jauh hasil boleh menjauh dari referensi. Default **3**. User bisa menulis `creativity=4`, `kreativitas 2`, `C5`, atau "lebih liar / lebih mirip referensi" (naik/turun satu level).

Dial ini **tidak pernah** melonggarkan tiga hal: layout system (`layout-system.md`), story contract (interaksi harus jelas menjelaskan apa), dan quality gate. Level tinggi = lebih berani, bukan lebih berantakan.

## Ringkasan level

| Level | Nama | Satu kalimat |
| --- | --- | --- |
| 1 | Faithful | Mekanik dan angka referensi dipakai apa adanya, hanya konten dan brand yang diganti. |
| 2 | Refined | Mekanik referensi, tapi kelemahannya diperbaiki (mobile, reduced-motion, layout, aset lebih realistis). |
| 3 | Adapted | Mekanik referensi disesuaikan dengan cerita brand; boleh 1 pola pendukung; art direction berkomitmen. |
| 4 | Remix | Dua pola digabung jadi mekanik baru, atau satu pola dengan twist besar; layout editorial yang lebih berani. |
| 5 | Experimental | Mekanik baru yang diturunkan dari prinsip referensi, bukan bentuknya; boleh shader/WebGL kustom. |

## Knob yang diatur dial

| Knob | L1 | L2 | L3 | L4 | L5 |
| --- | --- | --- | --- | --- | --- |
| **Fidelity angka** (durasi, easing, range, stiffness) | angka referensi persis | angka referensi, bug diperbaiki | ±25% disesuaikan ke brand | bebas dalam rentang aman di file pola | bebas, didokumentasikan di CONFIG |
| **Jumlah pola per section** | 1 | 1 | 1 utama + 1 pendukung (reveal/HUD/teks) | 2 pola digabung | 2–3, satu mekanik baru |
| **Plafon teknik** (tangga ringan → berat) | sama dengan referensi atau lebih ringan | lebih ringan kalau setara | sesuai kebutuhan cerita | boleh naik satu anak tangga | boleh WebGL/shader kustom |
| **Template layout** | template default pola | template default pola | template mana pun dari `layout-system.md` | template + 1 elemen yang keluar grid secara sengaja (full-bleed, overlap type) | komposisi bebas di atas grid, tetap lolos audit |
| **Tipografi** (di-deal, `typography.md`) | pairing rasya-taste, mood calm/trusted | pairing rasya-taste sesuai mood brief | pairing rasya-taste, display di hero | + display ekspresif, kontras skala ekstrem (display ≥ 2× h2) | type ikut interaksi (axis wdth/wght, split, kinetic) |
| **Palet** (di-deal: `palette.mjs deal --kind <k> --mood <m> --creativity <n>`, `grounds.md`; theme yang berganti per varian/state boleh di semua level **kalau referensinya melakukannya**, mis. R01) | deal ground light/dark, warna produk sebagai aksen | deal, 1 accent yang memiliki halaman | deal, dominan 1 warna + aksen tajam, ground dibangun dengan cahaya + grain, theme swap dari `fields` palet | dealer boleh memberi palet **field** (seluruh halaman satu warna jenuh); warna state/varian menguasai halaman (theme di `<html>`) | dealer memprioritaskan field/flat-loud; warna bagian dari mekanik (mis. berubah oleh scroll/cursor) |
| **Amplitudo gerak** (jarak, rotasi, overshoot) | ×1.0 referensi | ×1.0 | ×0.8–1.2 | ×1.2–1.5 | bebas, tetap ada state tenang |
| **Ambisi aset** (selalu generate) | still produk realistis di latar polos + cutout | still realistis yang konsisten | art direction dengan sumber konkret ("terlihat seperti ___"), still + cutout | still + video (scrub/loop) hasil generate | aset sebagai mekanik (sequence, depth map, video scrub multi-arah) |
| **Copy** | deskriptif | deskriptif + klaim | klaim + bahasa brand | headline bernada kampanye | headline boleh bermain dengan interaksi |

## Cara memakai

1. Ambil level dari permintaan. Kalau tidak disebut, pakai 3 dan sebutkan di brief.
2. Di brief (lihat SKILL.md langkah 2), tulis baris `Creativity: L3 — Adapted` dan **satu kalimat apa yang berubah dari referensi** di level ini. Contoh:
   - L1: "Spin 720° + blur 12px + swap di 0.6 s seperti R01, ganti pouch dengan botol sambal."
   - L3: "Swap varian R01, tapi botolnya berputar di atas meja kayu dan uap cabai muncul saat blur puncak."
   - L5: "Varian berganti lewat 'tuang': tarik botol ke bawah, isinya mengalir dan warna halaman ikut terisi."
3. Setiap file pola punya bagian **Level kreativitas** dengan contoh konkret per level. Pakai itu, jangan menebak.
4. Kalau user bilang "lebih liar" setelah melihat hasil: naik satu level, ubah 2–3 knob saja, laporkan knob mana yang diubah.

## Batas keras (semua level)

- Story contract terpenuhi: pengunjung paham interaksi ini tentang apa dalam 3 detik, hanya dari melihat.
- Explain layer lengkap (eyebrow, headline, explainer, hint, HUD) dan posisinya konsisten di semua section.
- Lolos `scripts/check.mjs` (grid, overlap, ukuran teks) dan checklist `quality-gate.md`.
- Reduced-motion dan touch punya jalur sendiri.
- Font di-deal dari `library/type.json`, tidak pernah generik (lolos cek font `check.mjs`).
- Palet di-deal dari `library/palettes.json`; tidak ada muddy ground (beige/coklat/greige mid-tone) di level mana pun, kecuali brand menuntutnya (`--earthy` + cahaya + grain).
- Subjek selalu aset nyata (generate / aset user / Three.js PBR), tidak pernah digambar SVG/CSS.
- Budget aset di `quality-gate.md` tetap berlaku. L5 boleh memakai budget mode landing untuk satu section.
