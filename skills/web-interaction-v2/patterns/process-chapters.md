# `process-chapters` — proses langkah demi langkah dengan story clock

| | |
| --- | --- |
| **Referensi** | R02 — Bloom Burr ([dribbble-shot.elx.onl/bloom-burr](https://dribbble-shot.elx.onl/bloom-burr/)) · tiga chapter pinned Grind → Pour → Sip, plus hero image sequence (`heroseq.js`) sebagai dasar rung Lite |
| **Menjelaskan** | proses pembuatan / cara pakai, langkah demi langkah, dengan angka yang berjalan (gram, detik, suhu, %) |
| **Cocok untuk** | kopi & teh (brew guide), sambal / makanan (resep), skincare (ekstraksi → formulasi → isi botol), kerajinan (bahan → rakit → finishing), minuman racikan |
| **Template layout** | `chapters` (pinned, stage full-bleed di belakang, caption bawah-kiri, HUD baris bawah) |
| **Trigger** | scroll (scrub murni, tidak ada autoplay) |
| **Teknik default** | Lite — satu `sequence` 3 chapter di `<canvas>` + story clock yang menggerakkan readout DOM |

## Story contract

- Kopi: "Interaksi ini menunjukkan **cara biji jadi secangkir kopi** dengan cara **scroll menjalankan grind → pour → sip sementara timbangan dan timer ikut berjalan**; penonton belajar **dosis 15 g, tiga tuangan sampai 250 g, selesai di 3:30**."
- Sambal: "Interaksi ini menunjukkan **sambal dibuat dari cabai segar** dengan cara **scroll mengulek → menumis → membotolkan, termometer dan timer ikut naik**; penonton belajar **berapa lama dan pada suhu berapa sambal ditumis** (angka dari brand, bukan tebakan)."

```
eyebrow:   Fig. 02 — Bean to cup
headline:  Three steps, under four minutes
explainer: Scroll to brew. The scale and the timer count every gram and second.
hint:      Scroll
hud:       Bloom · ▬▬▬▬──── · 02/03          readout (caption): 0:45 · 50 g
```

Inti pola ini adalah **story clock**. Progress scroll tidak langsung jadi angka: progress dipetakan dulu ke "waktu cerita" lewat keyframe (R02: `p .30 → 0 s … p .84 → 210 s`), lalu waktu cerita dipetakan ke besaran fisik (`45 s → 50 g`, `70 s → 150 g`). Readout besar yang berjalan membuat proses terbaca tanpa suara, juga saat layar direkam untuk Instagram: penonton melihat angka naik, bukan cuma gambar bergerak. Clock ini tidak peduli renderer-nya sequence, video, atau Three.js, jadi angka dan gambar selalu dari satu sumber.

## Anatomi

1. Layer belakang (`.stage`): `<canvas>` yang menggambar frame sequence secara cover ×1.04, dengan scrim dari bawah berwarna `--bg`.
2. `.copy` kiri atas: eyebrow, headline, explainer, dan hint "Scroll" (hilang setelah p > 0.05).
3. Scroll → `p` (di-damp sekali) → chapter aktif dari window `[a, b]` → progress lokal `u` 0–1.
4. `u` → frame: `keys[k] + settle(u) · (keys[k+1] − keys[k])`. Tiap chapter "mendarat" di pose akhirnya (settle .55).
5. `u` → story clock → readout di caption chapter aktif (`15.0 g`, `1:10 · 150 g`, `100% full`).
6. Caption: tiga blok di satu slot, hanya chapter aktif yang tampil (crossfade). HUD: label langkah · bar `p` · `02/03`.
7. Hand-off: frame terakhir chapter N = frame pertama chapter N+1 (objek sama, posisi sama), jadi pergantian chapter tidak terlihat sebagai cut. Di Rich, hand-off ini jadi matrix blend objek 3D.
8. Opsional: ≤ 4 callout (gaya eyebrow + garis `var(--line)`) yang fade di window tertentu, seperti label Hopper / Grind dial / Flat burrs / Catch cup di R02.

## Angka dari referensi → CONFIG

| Parameter | Default (R02) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `--scroll-length` | 1000vh (scrub Grind 340 + Pour 360 + Sip 200 = 900vh, + 100vh stage) | 500–1000vh | Di HP 600–700vh lewat media query (rekomendasi; R03 mencatat scroll fatigue) |
| `chapters[].a/b` | 0 / .378 / .778 / 1 | tiap chapter ≥ .2 | proporsi 340 : 360 : 200 dari R02 |
| `follow` | Lenis lerp .08 → `followToLambda(.08)` ≈ 5 | 4–12 | ≥ 20 kalau `setupSmoothScroll` aktif (hindari smoothing dobel) |
| `settle` | .55 (hero `frameAt`: `u + (smoothstep(u) − u)·.55`) | 0–.8 | 0 = linear, besar = tiap chapter berhenti pelan |
| `cover` | 1.04 | 1–1.08 | overscan supaya tepi frame tidak terlihat |
| `ahead` / `behind` | 8 / 2 frame | 4–12 / 1–3 | prefetch searah scroll |
| `keep` / `keepMobile` | 36 / 24 bitmap (LRU) | 24–48 / 16–24 | bitmap terjauh di-`close()` |
| Sequence | 12 fps, 1280w (tier d) / 854w (tier m), 406 frame = 26.7 MB / 14 MB | 12–24 fps, total ≤ 8 MB (`assets.md`) | R02 tiga kali di atas budget |
| DPR canvas | 1.5 desktop / 2 layar kecil | | dibalik karena tier mobile lebih kecil |
| Clock Grind | mound bubuk tumbuh di p .46–.58; timbangan 0.0 → 15.0 g | | readout `0.0 g → 15.0 g` |
| Clock Pour | p .30/.36/.43/.50/.57/.64/.84 → 0/10/45/70/90/115/210 s | | keyframe piecewise R02 |
| Air (gram) | 0→50 g (0–10 s), 50→150 (45–70 s), 150→250 (90–115 s) | | tiga fase: bloom, kedua, akhir |
| Clock Sip | kopi naik di mug p .10–.46 | | readout 0 → 100% (rekomendasi, R02 tidak punya counter di Sip) |
| Caption | in: autoAlpha 0→1, y 24px→0, .035 p, stagger .008, `.late` di .13; out di .90 (grind) / .93 (pour) | | di sini: class `.is-on` + transisi CSS `--dur-2` (rekomendasi, lihat Jebakan) |
| Callout 3D→DOM | in .70–.74, out .78–.81 | maks 4 terlihat (`layout-system.md`) | |
| Hand-off (Rich) | keluar .88–1 chapter A, masuk 0–.08 chapter B, hop `sin(πk)·1.4` (.7 mobile) | | matrix blend |

Kolom *Rentang aman* adalah rekomendasi kami, bukan angka dari referensi.

## Tangga teknik

- **Lite (default)** — satu `sequence` (tiga clip disambung) di-scrub di `<canvas>` dengan decode window + LRU seperti hero R02. Story clock → readout DOM, caption per chapter. Hand-off gratis karena end frame chapter N dipakai sebagai start frame chapter N+1. Paling stabil di iOS, foto-real, dan berlaku untuk produk apa pun.
- **Standard** — satu chapter diganti Three.js prosedural yang **realistis** (`three-realism.md`: kaca `transmission`, keramik clearcoat, kayu/kertas dengan tekstur hasil generate, bayangan kontak; mis. Pour: dripper dan server dari `LatheGeometry`, stream air berupa tube Bézier yang vertex-nya ditulis ulang tiap frame dengan riak `1 + .12·sin(u·38 − t·22)`, cairan dengan clipping plane, angka timbangan di `CanvasTexture` yang digambar ulang hanya saat teks berubah). Chapter lain tetap sequence. Clock yang sama menggerakkan tinggi cairan dan readout. Renderer `alpha`, DPR cap 1.25, ACES exposure 1.05.
- **Rich** — scene multi-chapter penuh seperti R02: satu canvas WebGL fixed dipakai bersama, objek travelling (`matrixAutoUpdate = false`) di-blend (decompose → lerp/slerp → compose) dari pose chapter A → carry pose → pose chapter B dengan hop busur, callout 3D→DOM lewat `Vector3.project`, partikel bubuk di vertex shader (900/500), rim light per chapter (lerp .08), adaptive DPR (rata-rata 90 frame, < 48 fps → turun .3, maks 2 ronde), dan warm-up `compileAsync` di balik loader.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Grind → Pour → Sip dengan proporsi 340/360/200, clock Pour R02 persis (0:00 → 3:30, 50/150/250 g), caption fade .035 dan keluar di .90. |
| 2 Refined | Sama, plus tier mobile 854w + LRU 24, `renderStatic` berupa daftar chapter, scroll HP dipendekkan ke ±700vh, satu `sp` yang di-damp untuk frame dan angka, bitmap dibebaskan saat off-screen. |
| 3 Adapted | Proses brand sendiri (ulek → tumis → botol; petik → layukan → seduh) dengan satuan brand (°C, menit, ml) di readout besar; satu pendukung: 2–4 callout per chapter yang menamai alat/bahan. |
| 4 Remix | Gabung dengan `film-scroll-opening` (portal membuka langsung ke chapter 1) atau `transform-reveal-3d` (chapter terakhir = produk jadi meletup keluar); atau naik ke rung Standard untuk satu chapter. |
| 5 Experimental | Clock jadi mekanik: tekan-tahan untuk menuang (lama tahan = gram), scroll mundur = waktu mundur dengan readout merah, atau warna halaman mengikuti suhu/kepekatan dari clock. |

## Aset

| File | ID | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `ch1-start.png` | `still` | rasio final 16:9, subjek di sepertiga tengah | `Studio product photograph like <concrete source, e.g. a 1970s Braun catalogue>: <tool for step 1> on <surface>, <raw ingredient> ready beside it. Locked-off camera at <angle>, subject in the centre third so a 9:16 crop keeps it, calm empty area on the left third for captions. <light>. <palette>. <finish>. No text, no letters, no words, no watermark, no signature.` |
| `ch1-end.png` = `ch2-start.png` | `still` | image2image dari `ch1-start` | `Same photo, same camera, same light, same background. <result of step 1, e.g. the beans are ground and the catch cup is full>. Nothing else changes. No text, no letters, no words, no watermark, no signature.` |
| `ch2-end.png` = `ch3-start.png`, `ch3-end.png` | `still` | image2image berantai | sama dengan baris di atas, satu langkah per gambar |
| `ch1.mp4` … `ch3.mp4` | `scrub-clip` (mentah) | 4–6 s per chapter, satu aksi | `Locked-off camera, no camera movement. <one action for this step> in one continuous motion from the first frame to the last. Nothing else moves. No cuts, no new objects. No text, no letters, no words, no watermark, no signature.` start=`chN-start`, end=`chN-end` |
| `seq/` + `seq-m/` | `sequence` | 12 fps, 1280w / 854w, WebP q≈70, `manifest.json`, total ≤ 8 MB | dari clip yang sudah disambung (lihat rute) |

Catatan rute: setiap chapter **butuh start + end frame** (OpenArt image2video dengan `endFrame`, Flow "Frames to Video", Gemini `image` + `lastFrame`). End frame chapter N harus **file yang sama** dengan start frame chapter N+1: itulah hand-off. Sambung lalu ekstrak:

```
printf "file '%s'\n" ch1.mp4 ch2.mp4 ch3.mp4 > raw/list.txt
ffmpeg -f concat -safe 0 -i raw/list.txt -an -c:v libx264 -crf 16 raw/process.mp4
media_prep.sh frames raw/process.mp4 assets/seq 12 1280 72
media_prep.sh frames raw/process.mp4 assets/seq-m 12 854 70
```

`CONFIG.keys` = jumlah frame kumulatif per clip (durasi × 12), mis. 3 × 5 s → `[0, 60, 120, 179]`. Sequence tidak perlu all-intra; all-intra (`media_prep.sh scrub`) hanya dibutuhkan kalau memilih scrub video, bukan canvas. Kalau HP portrait jadi target utama, generate set 9:16 terpisah untuk `seq-m` daripada mengandalkan crop.

## Markup

```html
<section class="section section--pinned" id="process" data-section="process" style="--scroll-length: 1000vh" aria-labelledby="process-title">
  <div class="sticky">
    <div class="grid" data-layout="chapters">
      <div class="stage" aria-hidden="true"><canvas data-seq></canvas></div>
      <div class="copy">
        <p class="eyebrow">Fig. 02 — Bean to cup</p>
        <h2 id="process-title" class="headline">Three steps, under four minutes</h2>
        <p class="explainer">Scroll to brew. The scale and the timer count every gram and second.</p>
        <span class="hint" data-hint>Scroll</span>
      </div>
      <div class="caption">
        <div data-chapter class="is-on"><p class="eyebrow">01 / 03 — Grind</p><p>Fifteen grams, ground right before the pour.</p><p data-readout>0.0 g</p></div>
        <div data-chapter><p class="eyebrow">02 / 03 — Pour</p><p>A bloom, then two slow pours to 250 g.</p><p data-readout>0:00 · 0 g</p></div>
        <div data-chapter><p class="eyebrow">03 / 03 — Sip</p><p>Straight into the mug, still steaming.</p><p data-readout>0% full</p></div>
      </div>
      <div class="hud"><span class="hud__label" data-hud-label>Dosing</span>
        <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>01/03</span></div>
    </div>
  </div>
</section>
```

```css
/* process-chapters: captions share one slot, a scrim keeps them legible, .is-static lists them all */
[data-section="process"] .stage::after { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to bottom, color-mix(in oklab, var(--bg) 80%, transparent), transparent 35% 50%, color-mix(in oklab, var(--bg) 90%, transparent)); }
[data-section="process"] .caption { display: grid; }
[data-section="process"] [data-chapter] { grid-area: 1 / 1; opacity: 0; transform: translateY(24px);
  transition: opacity var(--dur-2) var(--ease-out), transform var(--dur-2) var(--ease-out); }
[data-section="process"] [data-chapter].is-on, .is-static [data-chapter] { opacity: 1; transform: none; }
.is-static [data-chapter] { grid-area: auto; margin-bottom: var(--s-5); }
[data-readout] { margin-top: var(--s-3); font: 400 var(--t-h2)/1 var(--font-mono); font-variant-numeric: tabular-nums; }
```

## Inti kode

```js
import { defineSection, stickyProgress, range, clamp, damp, smoothstep } from './motion-core.js';
import { hud, armHint, pad } from './kit.js';

// Story clock: linear through [[x, y], ...] keyframes (x ascending), clamped at both ends.
const keyframes = (K, x) => {
  const i = K.findIndex(([kx]) => kx >= x), j = i < 0 ? K.length - 1 : Math.max(1, i);
  const [[ax, ay], [bx, by]] = [K[j - 1], K[j]];
  return ay + (by - ay) * clamp((x - ax) / (bx - ax));
};
const mmss = (s) => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
const WATER = [[0, 0], [10, 50], [45, 50], [70, 150], [90, 150], [115, 250]]; // brew seconds -> grams (R02)

const CONFIG = {
  seq: 'assets/seq/', seqMobile: 'assets/seq-m/', // media_prep.sh frames output, manifest.json inside
  keys: [0, 60, 120, 179],  // first frame of each chapter clip, then the last frame
  follow: 5,                // damp lambda on progress (= followToLambda(.08), R02's Lenis lerp)
  settle: 0.55, cover: 1.04, // R02: each chapter eases into its end pose; overscan so no edge shows
  ahead: 8, behind: 2, keep: 36, keepMobile: 24, // R02: decode window around the playhead, bitmap LRU
  chapters: [               // windows in section progress (R02 scrub lengths 340 / 360 / 200vh)
    { a: 0, b: 0.378, steps: [[0, 'Dosing'], [0.46, 'Grinding'], [0.6, 'Inside the burrs']],
      clock: [[0.46, 0], [0.58, 15]], read: (t) => `${t.toFixed(1)} g` },
    { a: 0.378, b: 0.778, steps: [[0, 'Dosing'], [0.3, 'Bloom'], [0.43, 'Second pour'], [0.57, 'Final pour'], [0.64, 'Drawdown']],
      clock: [[0.3, 0], [0.36, 10], [0.43, 45], [0.5, 70], [0.57, 90], [0.64, 115], [0.84, 210]],
      read: (t) => `${mmss(t)} · ${Math.round(keyframes(WATER, t))} g` },
    { a: 0.778, b: 1, steps: [[0, 'Serving'], [0.1, 'Filling'], [0.46, 'Ready']],
      clock: [[0.1, 0], [0.46, 100]], read: (t) => `${Math.round(t)}% full` },
  ],
};

defineSection(document.querySelector('[data-section="process"]'), (ctx) => {
  const canvas = ctx.el.querySelector('[data-seq]'), g = canvas.getContext('2d');
  const caps = [...ctx.el.querySelectorAll('[data-chapter]')], outs = caps.map((c) => c.querySelector('[data-readout]'));
  const setHud = hud(ctx.el), used = armHint(ctx.el), N = caps.length;
  const base = ctx.small ? CONFIG.seqMobile : CONFIG.seq, keep = ctx.small ? CONFIG.keepMobile : CONFIG.keep;
  const blobs = [], bmps = new Map();
  let mf = null, loading = null, sp = 0, last = 0, want = 0, shown = -1;

  const get = async (i) => { blobs[i] ||= await (await fetch(base + mf.pattern.replace('%04d', pad(i + mf.start, 4)))).blob(); };
  const load = async (only) => {
    if (!mf) {                         // no sequence yet (assets not generated): captions, counters and HUD still run
      const res = await fetch(`${base}manifest.json`).catch(() => null);
      if (!res || !res.ok) { console.warn(`process-chapters: no ${base}manifest.json, showing the poster`); return; }
      mf = await res.json();
    }
    if (only !== undefined) return get(only);
    for (const step of [16, 8, 4, 2, 1]) // coarse to fine: the whole story scrubs after the first pass
      await Promise.all([...Array(mf.count).keys()].filter((i) => i % step === 0).map(get));
  };
  const decode = (i) => {
    if (i < 0 || i >= mf.count || bmps.has(i) || !blobs[i]) return;
    bmps.set(i, null); // reserved while decoding
    createImageBitmap(blobs[i]).then((b) => {
      if (!bmps.has(i)) return b.close(); // evicted meanwhile
      bmps.set(i, b);
      const far = [...bmps.keys()].sort((x, y) => Math.abs(y - want) - Math.abs(x - want));
      while (bmps.size > keep) { const k = far.shift(); bmps.get(k)?.close(); bmps.delete(k); }
    });
  };
  const nearest = (i) => { for (let d = 0; d < mf.count; d++) for (const j of [i - d, i + d]) if (bmps.get(j)) return j; return -1; };
  const draw = (i) => {
    const b = bmps.get(i), { width: W, height: H } = canvas, s = Math.max(W / b.width, H / b.height) * CONFIG.cover;
    g.drawImage(b, (W - b.width * s) / 2, (H - b.height * s) / 2, b.width * s, b.height * s); shown = i;
  };
  // One progress -> chapter -> local u -> story clock -> readout, HUD and frame: they never drift apart.
  const tell = (p) => {
    const k = Math.max(0, CONFIG.chapters.findIndex((c) => p <= c.b)), c = CONFIG.chapters[k];
    const u = range(p, c.a, c.b), text = c.read(keyframes(c.clock, u)), e = u + (smoothstep(u) - u) * CONFIG.settle;
    caps.forEach((el, i) => el.classList.toggle('is-on', i === k));
    if (outs[k].textContent !== text) outs[k].textContent = text;
    setHud(c.steps.filter(([x]) => x <= u).at(-1)[1], p, `${pad(k + 1)}/${pad(N)}`);
    return Math.round(CONFIG.keys[k] + e * (CONFIG.keys[k + 1] - CONFIG.keys[k]));
  };

  return {
    update(dt) {
      const p = stickyProgress(ctx.el), dir = p >= last ? 1 : -1;
      last = p;
      if (p > 0.05) used();
      want = tell((sp = damp(sp, p, CONFIG.follow, dt)));
      if (!mf) return; // readouts already run while frames load
      for (let d = -CONFIG.behind; d < CONFIG.ahead; d++) decode(want + d * dir); // prefetch in scroll direction
      const f = nearest(want);
      if (f >= 0 && f !== shown) draw(f);
    },
    onEnter() { loading ||= load(); }, // fetch only when the section comes near
    onLeave() { if (!ctx.reduced) { bmps.forEach((b) => b?.close()); bmps.clear(); } }, // free decoded frames
    onResize() {
      const r = Math.min(devicePixelRatio, ctx.small ? 2 : 1.5); // R02 sequence canvas DPR cap
      canvas.width = Math.round(canvas.clientWidth * r); canvas.height = Math.round(canvas.clientHeight * r);
      if (bmps.get(shown)) draw(shown); else shown = -1; // resizing clears the canvas
    },
    renderStatic() { // reduced motion: every chapter listed with its final readout, over the last frame
      ctx.el.classList.add('is-static');
      CONFIG.chapters.forEach((c, i) => { outs[i].textContent = c.read(c.clock.at(-1)[1]); });
      setHud('Served', 1, `${pad(N)}/${pad(N)}`);
      const n = CONFIG.keys.at(-1);
      loading = load(n).then(() => blobs[n] && createImageBitmap(blobs[n])).then((b) => { if (b) { bmps.set(n, b); draw(n); } });
    },
    destroy() { bmps.forEach((b) => b?.close()); bmps.clear(); },
  };
});
```

Mengganti proses cukup di `CONFIG.chapters`: `steps` (label HUD per `u`), `clock` (`u` → nilai cerita), `read` (nilai → teks readout). Untuk rung Standard/Rich, ganti `draw()` dengan render Three.js yang membaca nilai clock yang sama.

## Mobile, touch & reduced-motion

- Touch: scroll native yang menggerakkan semuanya, tidak perlu gesture lain. Hint tetap "Scroll".
- HP memuat `seq-m` (854w, tier m R02), LRU 24, DPR canvas cap 2. Persingkat `--scroll-length` di `@media (max-width: 767px)`; window chapter berbasis `p`, jadi proporsinya tetap.
- Sequence 16:9 di layar portrait kehilangan ±2/3 lebarnya oleh cover. Jaga subjek di sepertiga tengah, atau buat set 9:16 sendiri untuk `seq-m`.
- Reduced-motion: `renderStatic` → section tidak lagi pinned (CSS starter), ketiga chapter tampil sebagai daftar dengan readout akhir (`15.0 g`, `3:30 · 250 g`, `100% full`) di atas frame terakhir. Lenis tidak dinyalakan (`setupSmoothScroll`).
- `defineSection` menghentikan loop di luar layar, dan `onLeave` membebaskan bitmap yang sudah di-decode (blob terkompresi tetap disimpan, jadi kembali ke section tidak mengunduh ulang).

## Jebakan

- Sequence terlalu berat: hero R02 26.7 MB (desktop) / 14 MB (mobile), frame pertama 134 KB. Tetap ≤ 8 MB: 12 fps, 1280/854w, q≈70, 4–6 s per chapter.
- Men-decode semua frame sekaligus menghabiskan memori GPU. R02 hanya men-decode 8 frame ke depan + 2 ke belakang dengan LRU 36/24 dan `close()` untuk yang dibuang. Ikuti pola itu.
- Angka dari `p` mentah tapi frame dari `p` yang di-damp → readout mendahului gambar. Pakai satu `sp` untuk frame, caption, readout, dan HUD.
- Hand-off patah: kalau end frame chapter N bukan file yang sama dengan start frame chapter N+1, pergantian chapter terlihat sebagai cut.
- Lenis (R02: lerp .08) ditambah `damp` = smoothing dobel, terasa berat. Pilih salah satu, atau naikkan `follow`.
- Keyframe `clock` wajib naik di x; `keyframes()` mengandalkan itu. Format readout tetap (`toFixed(1)`, `m:ss`) + `tabular-nums` supaya lebarnya tidak bergoyang.
- Caption R02 di-scrub GSAP dengan fade selebar .035 p: kalau scroll berhenti di tengah, caption diam setengah transparan. Class `.is-on` + transisi waktu selalu selesai.
- Reduced-motion di R02 hanya mematikan Lenis; scene tetap scrub, wobble dan shader `uTime` tetap jalan. Di sini wajib `renderStatic`.
- Standard/Rich: R02 tidak punya fallback kalau WebGL gagal (hanya `console.error`). Tangkap error dan jatuhkan ke sequence/still. Warm-up shader (`initTexture` per slice 24 ms, `compileAsync`, render 1 frame) sebelum scroll pertama, kalau tidak scroll pertama tersendat.
- Rich: hindari menyajikan file mentah besar seperti `three.module.js` R02 (1.27 MB, tidak di-minify); pakai import map starter yang di-pin.
