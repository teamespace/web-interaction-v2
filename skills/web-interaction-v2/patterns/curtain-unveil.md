# `curtain-unveil` — kain terangkat, karya terungkap

| | |
| --- | --- |
| **Referensi** | R03 — The Varnish ([dribbble-shot.elx.onl/the-varnish](https://dribbble-shot.elx.onl/the-varnish/)) · Room V "Look Closer": lampu menyala lalu kain beludru merah terangkat dari lukisan |
| **Menjelaskan** | peluncuran / reveal: satu hero piece yang "dibuka" di depan penonton |
| **Cocok untuk** | peluncuran jam atau sneaker edisi baru, karya galeri / hasil restorasi, mobil atau furnitur di showroom, koleksi fashion kapsul, menu signature restoran |
| **Template layout** | `chapters` (pinned, stage full-bleed di belakang copy) |
| **Trigger** | scroll (progress section pinned) · drag tepi kain (mouse/pen, menggeser scroll lewat `nudge`) · tap/Enter di tepi kain · waktu (tepi kain tetap bergoyang) |
| **Teknik default** | Standard — `clip-path: polygon()` 25 titik pada layer kain yang diambil dari plate kembar; tanpa WebGL |

## Story contract

- Jam tangan: "Interaksi ini menunjukkan **jam edisi baru** dengan cara **scroll menyalakan lampu dan mengangkat kain beludru dari plinth**; penonton belajar **ini peluncuran, bukan katalog biasa**."
- Galeri / restorasi: "Interaksi ini menunjukkan **lukisan yang baru selesai direstorasi** dengan cara **lampu ruangan menyala lalu tirai terangkat**; penonton belajar **detail mana yang dikembalikan restorator**."

```
eyebrow:   Fig. 05 — The unveiling
headline:  Forty hours under the cloth
explainer: Scroll to switch on the lights and lift the cloth, or pull its hem up. Four details light up once it's off.
hint:      Scroll or pull the hem
hud:       Cloth · Lifting · 63% lifted   + langkah: 01 Covered · 02 Lights on · 03 Lifting · 04 Unveiled
```

## Anatomi

Urutan yang dilihat penonton:

1. Section masuk dan menempel (pinned). Ruangan gelap, karya tertutup kain. Copy di kiri atas, HUD "Cloth · Covered · 00% lifted" dengan empat langkah bernama.
2. Progress > 0.07: **lampu menyala** sebagai step. Overlay gelap hilang, glow hangat muncul di atas karya.
3. Progress 0.13 → 0.62: **tepi bawah kain naik**. Tengah naik lebih dulu (seperti ditarik dari tengah atas), tepinya bergelombang terus berdasarkan waktu, kain memendek sampai 92% dari atas. Di tepi kain ada pegangan tak terlihat 48 px: drag ke atas dengan mouse/pen mengangkat kain dengan menggeser scroll (`nudge`), klik/Enter meluncur ke "Unveiled".
4. t ≥ 0.999: kain `visibility: hidden`. t > 0.98: label detail (maks 4) muncul dengan ring ping.
5. Sisa scroll = hold: karya terbuka, HUD "Unveiled · 100%", lalu pin lepas.

Layer (belakang → depan), semua di dalam `.unveil-scene` yang berukuran "cover" sehingga posisi dalam persen selalu jatuh di tempat yang sama pada plate:

`plate terbuka (<picture>)` → `.unveil-hem` (wrapper dengan `drop-shadow` = bayangan tepi kain) → `.unveil-cloth` (crop plate tertutup, dipotong `clip-path`) + `.unveil-grip` (tombol transparan yang ikut tepi kain) → `.unveil-dark` (overlay gelap) → `.unveil-glow` (cahaya lampu) → label → scrim template `chapters` → copy + HUD. Semua layer di atas grip `pointer-events: none`.

## Angka dari referensi → CONFIG

| Parameter | Default (R03) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| `--scroll-length` | 440vh (section `.loupe`, termasuk kaca pembesar) | 260–440vh | rumus: `100vh + (langkah HUD − 1) × 70vh` = 4 langkah → 310vh. R03 total 620 + 620 + 440vh = scroll fatigue |
| `lightsAt` | 0.07, step instan | 0.04–0.10 | L2 boleh transisi `--dur-1` |
| overlay gelap | hitam opacity 0.55 → 0 | 0.4–0.7 | step, bersamaan dengan glow 0 → 1 |
| posisi glow (`--lx --ly`) | 43.7% / 16.6% | ikut posisi lampu di plate | radial gradient hangat |
| `lift` | [0.13, 0.38], smoothstep | lebar 0.3–0.5 | default [0.13, 0.62]: di 310vh itu ±100vh scroll untuk mengangkat kain (R03 ±110vh di 440vh) |
| grip | — (R03 hanya scroll) | tinggi ≥ 48 px, lebar 50–70% kain | drag `dy` → `nudge(−dy / (tinggi kain × 1.04) × lebar lift)`: tepi kain kira-kira ikut tangan |
| `points` | 25 titik (j = 0…24) | 17–33 | < 17 tepi terlihat patah |
| `rise` | `base = 100 − t·104` % | 102–110 | harus > 100 supaya hem lewat atas sepenuhnya |
| `sag` | `sin(πx)·t·9` % | 4–14 | 0 = tepi naik rata seperti rolling door |
| `wave` | `sin(0.9j + 1.6·time)·1.6 + sin(0.37j − time)·2.2` % | amplitudo ×0.5–1.5 | time dalam detik |
| `idle` | wobble × `(0.4 + t)` | 0.2–0.6 | kain tertutup tetap "bernapas" |
| `shrink` | `scaleY(1 − t·0.08)`, origin top | 0.04–0.12 | |
| hide | `visibility: hidden` saat t ≥ 0.999 | | berhenti paint |
| `labelsAt` | t > 0.98; 6 hotspot, ring ping 2.4 s infinite | maks 4 label | aturan `layout-system.md` |
| rect karya / kain | karya x 26.1 y 23.9 w 33.4 h 37.2 %; kain −2.2 / −3 / +4.4 / +9 % → x 23.9 y 20.9 w 37.8 h 46.2 % | kain selalu lebih besar | ukur ulang untuk plate sendiri |
| scene cover | `width: max(100vw, 177.1vh); height: max(56.47vw, 100vh)` | rasio plate | rasio foto R03 1.771; plate 16:9 pakai 177.78 / 56.25 |
| `follow` | Lenis `lerp 0.075` (≈ λ 4.7 lewat `followToLambda`) | λ 6–12 | rekomendasi: `damp` progress λ 8; saat grip dipegang tanpa damp (tangan tidak boleh tertinggal) |
| ease CSS | `cubic-bezier(.22,1,.36,1)` | | sama dengan `--ease-out` starter |

## Tangga teknik

- **Lite** — kain = tumpukan gradient CSS (resep R03: dasar merah tua `#5a0f14`, lipatan vertikal `repeating-linear-gradient(90deg, …)`, shading atas-bawah, highlight radial). Warna dasar ditulis sebagai `color-mix(in oklab, var(--accent) 40%, black)` supaya tetap token. Karya = satu `still`. Murah, tapi kain terbaca "ilustrasi".
- **Standard (default)** — dua plate teregistrasi: `room-open` (karya terlihat) dan `room-covered` (karya tertutup beludru, hasil edit dari plate yang sama). Layer kain menampilkan `room-covered` hanya di dalam rect kain (background diselaraskan dengan scene), lalu dipotong polygon yang sama. Kain terlihat seperti foto sungguhan, mekanik 100% kode.
- **Rich** — `scrub-clip` kain ditarik (start = `room-covered`, end = `room-open`) yang di-scrub scroll dengan teknik Blob + seek dari `cursor-gaze-video`, atau plane WebGL dengan displacement kain. Mahal dan berisiko: model video cenderung mengubah karya di bawah kain. Pakai hanya kalau jatuhnya kain memang inti cerita.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Angka R03 persis: 440vh, lampu step di 0.07, lift 0.13–0.38, 25 titik, sag 9, kain gradient merah, 6 hotspot ping 2.4 s. |
| 2 Refined | Plate kembar (kain foto), bayangan hem, maks 4 label, reduced-motion = karya terbuka (R03 tetap menjalankan kain), plate 9:16 untuk mobile, progress di-`damp` berbasis dt, 300vh. |
| 3 Adapted | Material dan arah sesuai brand: linen krem untuk keramik, satin hitam untuk parfum, terpal untuk mobil; lampu = spot cone dari atas plinth; satu pola pendukung: headline menyala kata per kata (R03 Room I, `range(r, 0.08, 0.66)`). |
| 4 Remix | Setelah kain lepas, kaca pembesar R03 muncul (fade 0.34–0.44, zoom 3×, ikut pointer λ ≈ 35.9 saat dipegang / 9.0 saat dilepas = lerp 0.45 / 0.14), atau label menjadi `pick-and-inspect`. Varian R03: dua kain terbuka ke samping (hem vertikal). |
| 5 Experimental | Grip dengan resistensi: tarikan hem terasa berat (gain < 1), lepas di bawah 50% → `seek` balik ke awal lift dan kain jatuh lagi (tetap lewat scroll, bukan state sendiri); atau kain WebGL dengan displacement yang ikut cursor; warna halaman ikut berubah dari gelap ke terang bersama lampu. |

## Aset

| File | ID | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `room-open.webp` | `plate` | 16:9, 2400×1350, ≤ 350 KB; karya sedikit kiri dari tengah, sepertiga kiri atas kosong untuk copy | `Photograph: a quiet <gallery room / showroom> at dusk, <piece> on <wall / plinth> slightly left of centre, lit by a warm picture light from above. Locked-off camera at eye level, symmetrical, calm empty wall in the upper-left third for a headline. Low-key light, deep soft shadows. Palette: <wall colour>, warm brass, <accent>. Fine film grain, matte finish. No text, no letters, no words, no watermark, no signature.` |
| `room-covered.webp` | `plate` (edit) | image2image dari `room-open`, ukuran identik | `Same photo, same camera, same light, same framing. Only the <piece> is now completely covered by a heavy deep-red velvet cloth draped from its top edge, soft vertical folds, the hem hanging a little below the piece. Nothing else changes. No text, no letters, no words, no watermark, no signature.` |
| `room-open-m.webp`, `room-covered-m.webp` | `plate` | 9:16, 1080×1920, karya di sepertiga tengah frame | prompt yang sama dengan `vertical 9:16 framing, the piece centred in the middle third`; edit `-m` dibuat dari `room-open-m` |
| `cloth-mask.png` | — | putih = area kain, hitam = sisanya, blur 6–10 px | dibuat tangan / dari selisih dua plate |
| grain | `texture` | CSS `feTurbulence` | — |

Catatan rute: kain hanya ditampilkan di dalam rect kain, jadi perbedaan di luar rect tidak terlihat. Tapi model edit (Nano Banana di Flow, OpenArt, `gen_image.py --ref`) sering menggeser warna/cahaya seluruh gambar, dan itu muncul sebagai **kotak** di sekitar kain. `gen_image.py` tidak punya `--mask`, jadi tempel balik hanya area kain ke plate asli:
`ffmpeg -i room-open.png -i room-covered-raw.png -i cloth-mask.png -filter_complex "[1][0]scale2ref[c][o];[o]format=gbrp[o2];[c]format=gbrp[c2];[2]format=gbrp[m];[o2][c2][m]maskedmerge" room-covered.png` (`format=gbrp` di **ketiga** input wajib: tanpa itu `maskedmerge` bekerja di plane YUV, mask grayscale hanya mengenai luma, dan warna kain bocor ke ruangan di sekitarnya), lalu `media_prep.sh webp`. Untuk Rich: video butuh start + end frame (start = `room-covered`, end = `room-open`, prompt `locked-off camera, the cloth is pulled up and away from the top, nothing else moves`), lalu `media_prep.sh scrub`.

## Markup

```html
<!-- Pinned: --scroll-length = 100vh + (HUD steps - 1) * 70vh (4 steps = 310vh). -->
<section class="section section--pinned" id="unveil" data-section="unveil" style="--scroll-length: 310vh" aria-labelledby="unveil-title">
  <div class="sticky">
    <div class="grid" data-layout="chapters">
      <div class="stage">
        <div class="unveil-scene">
          <picture><source media="(max-width: 767px)" srcset="assets/room-open-m.webp">
            <img class="unveil-plate" src="assets/room-open.webp" alt="The new chronograph on a walnut plinth"></picture>
          <div class="unveil-hem"><div class="unveil-cloth" data-cloth aria-hidden="true"></div>
            <button class="unveil-grip" data-grip aria-label="Lift the cloth"></button></div>
          <div class="unveil-dark" aria-hidden="true"></div><div class="unveil-glow" aria-hidden="true"></div>
          <p class="unveil-label" style="--x: 31%; --y: 42%">Hand-set dial</p>
          <p class="unveil-label" style="--x: 52%; --y: 61%">Brushed steel case</p>
        </div>
      </div>
      <div class="copy">
        <p class="eyebrow">Fig. 05 — The unveiling</p>
        <h2 id="unveil-title" class="headline">Forty hours under the cloth</h2>
        <p class="explainer">Scroll to switch on the lights and lift the cloth, or pull its hem up. Four details light up once it's off.</p>
        <span class="hint" data-hint>Scroll or pull the hem</span>
      </div>
      <div class="hud hud--steps" aria-live="polite"><span class="hud__title">Cloth</span><span class="hud__label" data-hud-label>Covered</span>
        <span class="hud__bar" data-hud-bar></span><span class="hud__count" data-hud-count>00% lifted</span>
        <ol class="hud__steps"><li>Covered</li><li>Lights on</li><li>Lifting</li><li>Unveiled</li></ol></div>
    </div>
  </div>
</section>
```

CSS inti (rect kain sebagai angka tanpa satuan supaya background bisa diselaraskan dengan scene):

```css
/* The room is dark: copy, HUD and labels use a light ink locally. --room is the darkness (never --ink). */
#unveil .sticky { --room: #120e0b; --ink: #f4ede2; --ink-dim: color-mix(in oklab, var(--ink) 72%, transparent);
  --line: color-mix(in oklab, var(--ink) 22%, transparent); color: var(--ink); background: var(--room); }
#unveil .stage::after { content: ""; position: absolute; inset: 0; pointer-events: none;   /* scrim behind copy (top) + HUD (bottom) */
  background: linear-gradient(color-mix(in oklab, var(--room) 80%, transparent), transparent 38%, transparent 70%,
  color-mix(in oklab, var(--room) 80%, transparent)); }
.unveil-scene { position: absolute; left: 50%; top: 50%; translate: -50% -50%;
  width: max(100vw, 177.78svh); height: max(56.25vw, 100svh);
  --cx: 23.9; --cy: 20.9; --cw: 37.8; --ch: 46.2; --covered: url("assets/room-covered.webp"); }
.unveil-plate, .unveil-dark, .unveil-glow { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.unveil-hem { position: absolute; left: calc(var(--cx) * 1%); top: calc(var(--cy) * 1%);
  width: calc(var(--cw) * 1%); height: calc(var(--ch) * 1%);
  filter: drop-shadow(0 .6svh .8svh color-mix(in oklab, var(--room) 55%, transparent)); }
.unveil-cloth { position: absolute; inset: 0; transform-origin: top; background: var(--covered) no-repeat;
  background-size: calc(10000% / var(--cw)) calc(10000% / var(--ch));
  background-position: calc(var(--cx) / (100 - var(--cw)) * 100%) calc(var(--cy) / (100 - var(--ch)) * 100%); }
.unveil-dark { background: var(--room); opacity: .55; transition: opacity var(--dur-1) var(--ease-out); }
.unveil-glow { opacity: 0; transition: inherit; background: radial-gradient(circle at 43.7% 16.6%,
  color-mix(in oklab, var(--accent-ink) 38%, transparent), transparent 55%); }
.is-lit .unveil-dark { opacity: 0; } .is-lit .unveil-glow { opacity: 1; }
.unveil-label { position: absolute; left: var(--x); top: var(--y); opacity: 0; transition: opacity var(--dur-2) var(--ease-out);
  font: 500 var(--t-label)/1.2 var(--font-mono); letter-spacing: var(--track-label); text-transform: uppercase; }  /* eyebrow look, own class */
.is-revealed .unveil-label { opacity: 1; }
.unveil-dark, .unveil-glow, .unveil-label { pointer-events: none; }   /* the grip below them must stay reachable */
.unveil-grip { position: absolute; left: 20%; width: 60%; height: 48px; top: calc(var(--hem, 100) * 1%); translate: 0 -50%;
  border: 0; background: transparent; cursor: ns-resize; touch-action: pan-y; }  /* touch: a vertical swipe scrolls = lifts */
.unveil-grip:focus-visible { outline: 2px solid var(--ink); outline-offset: -8px; border-radius: var(--radius-1); }
@media (max-width: 767px) { .unveil-scene { width: max(100vw, 56.25svh); height: max(177.78vw, 100svh);
  --cx: 18; --cy: 30; --cw: 64; --ch: 34; --covered: url("assets/room-covered-m.webp"); } }
```

Angka rect mobile di atas hanya contoh; ukur dari plate `-m` yang dihasilkan. Section ini gelap: CSS di atas sudah memakai ink terang lokal di `.sticky` dan scrim atas-bawah (wajib di `chapters`), sementara warna gelap ruangan memakai token `--room`, bukan `--ink`.

## Inti kode

```js
import { defineSection, range, smoothstep, damp } from './motion-core.js';
import { bindDrag } from './pointer-kit.js';
import { hud, armHint, scrollDriver, pad } from './kit.js';

const CONFIG = {
  lightsAt: 0.07,          // R03: room lights switch on as a step
  lift: [0.13, 0.62],      // cloth lift window of section progress (smoothstepped); R03 0.13-0.38 of a 440vh section
  points: 25,              // R03: hem vertices, j = 0..24
  rise: 104,               // R03: hem base = 100 - t * 104 (%), > 100 so it clears the top
  sag: 9,                  // R03: the centre rises first, sin(pi * x) * t * 9 (%)
  wave: [[0.9, 1.6, 1.6], [0.37, -1, 2.2]], // R03: two sines [per vertex, rad/s, amplitude %]
  idle: 0.4,               // R03: wobble * (0.4 + t), a covered cloth still breathes
  shrink: 0.08,            // R03: scaleY(1 - t * 0.08), origin top
  labelsAt: 0.98,          // R03: details appear once the cloth is gone
  follow: 8,               // recommendation: damp lambda on progress (R03 used Lenis lerp 0.075 ~ 4.7)
  steps: ['Covered', 'Lights on', 'Lifting', 'Unveiled'], // HUD steps, same names as the <li>
};

defineSection(document.querySelector('[data-section="unveil"]'), (ctx) => {
  const cloth = ctx.el.querySelector('[data-cloth]'), grip = ctx.el.querySelector('[data-grip]');
  const setHud = hud(ctx.el), used = armHint(ctx.el), drive = scrollDriver(ctx.el); // scroll is the state
  const last = CONFIG.points - 1, [a, b] = CONFIG.lift;
  let p = 0, lit = null, revealed = null, hidden = null, held = false;

  // Bottom edge of the cloth as a clip-path polygon, walked right to left so the shape closes.
  const hem = (t, time) => {
    const base = 100 - t * CONFIG.rise, pts = [];
    for (let j = last; j >= 0; j--) {
      const x = j / last;
      const wobble = CONFIG.wave.reduce((s, [k, w, amp]) => s + Math.sin(j * k + time * w) * amp, 0);
      const y = Math.max(0, base - Math.sin(Math.PI * x) * t * CONFIG.sag + wobble * (CONFIG.idle + t));
      pts.push(`${(x * 100).toFixed(2)}% ${y.toFixed(2)}%`);
    }
    return `polygon(0% 0%, 100% 0%, ${pts.join(', ')})`;
  };

  const render = (q, time) => {
    const t = smoothstep(range(q, a, b)), on = q > CONFIG.lightsAt, done = t > CONFIG.labelsAt, gone = t >= 0.999;
    if (on !== lit) ctx.el.classList.toggle('is-lit', (lit = on));
    if (done !== revealed) ctx.el.classList.toggle('is-revealed', (revealed = done));
    if (gone !== hidden) cloth.style.visibility = grip.style.visibility = (hidden = gone) ? 'hidden' : 'visible';
    if (!gone) {                                   // nothing to paint once the cloth is off
      cloth.style.clipPath = hem(t, time);
      cloth.style.transform = `scaleY(${(1 - t * CONFIG.shrink).toFixed(4)})`;
      grip.style.setProperty('--hem', ((100 - t * (CONFIG.rise + CONFIG.sag)) * (1 - t * CONFIG.shrink)).toFixed(2)); // grip rides the hem centre
    }
    const step = done ? 3 : t > 0 ? 2 : on ? 1 : 0;
    setHud(CONFIG.steps[step], t, `${pad(Math.round(t * 100))}% lifted`, step);
  };

  // Mouse/pen drag on the hem lifts the cloth by scrolling the page (touch: vertical swipes already scroll natively).
  const unbind = bindDrag(grip, {
    onStart: () => { held = true; },
    onMove: (_dx, dy) => {
      if (drive.p < a) drive.seek(a, { smooth: false });        // skip the dark lead-in: the hand is on the cloth now
      drive.nudge((-dy / (cloth.offsetHeight * CONFIG.rise / 100)) * (b - a)); // 1 px of hand = 1 px of hem (roughly)
    },
    onEnd: () => { held = false; },
  });
  const onClick = () => drive.seek(b + 0.02);      // tap / Enter / Space: glide to "Unveiled"
  grip.addEventListener('click', onClick);

  return {
    update(dt, time) {                             // runs only while the section is near the viewport
      const target = drive.p;
      p = held ? target : damp(p, target, CONFIG.follow, dt); // the hand gets no lag; scroll gets a soft follow
      if (target > 0.02) used();                   // scrolling counts as using it
      render(p, time);
    },
    renderStatic() { render(1, 0); },              // reduced motion: lights on, piece uncovered, labels shown
    destroy() { unbind(); grip.removeEventListener('click', onClick); cloth.style.clipPath = ''; },
  };
});
```

## Mobile, touch & reduced-motion

- Plate 16:9 di layar portrait di-crop "cover" ke ±32% tengah lebarnya; karya R03 (x 26–60%) akan terpotong. Selalu buat plate 9:16 sendiri, karya di sepertiga tengah, dan ukur ulang `--cx --cy --cw --ch`.
- Sebaran scroll yang nyaman: lampu dan kain selesai di ±62% progress, sisanya hold dengan label. Pembaca yang scroll cepat tetap melihat kain terangkat karena progress di-`damp`.
- Touch: swipe vertikal di mana pun = scroll native = kain terangkat; grip memakai `touch-action: pan-y`, jadi di HP grip tidak menangkap gesture dan tidak pernah menjebak scroll. Drag grip efektif hanya untuk mouse/pen; tap grip tetap meluncur ke "Unveiled". Jangan pasang `touch-action: none` di stage (kaca pembesar R03 melakukannya dan menjebak scroll).
- Keyboard: scroll halaman (spasi, PageDown, panah) mengangkat kain; grip adalah `<button>` (Enter/Space meluncur ke akhir lift).
- `drop-shadow` di wrapper dihitung ulang tiap frame selama kain bergerak. Di HP, blur ≤ 1svh atau matikan bayangan (rekomendasi).
- Reduced-motion: `renderStatic` → lampu menyala, kain dan grip hilang, label tampil; starter mematikan pin (`.section--pinned { height: auto }`). R03 tetap menjalankan Lenis, kain, dan portal.
- `defineSection` menghentikan loop saat section tidak terlihat; wobble berbasis `time`, jadi tidak lompat saat kembali.

## Jebakan

- **Kain harus lebih besar dari karya** (R03 +4.4% lebar, +9% tinggi). Di t = 0 tepi bawah bergoyang ±1.5%; kalau kain pas dengan karya, bagian bawah karya mengintip.
- `range()` di `motion-core.js` linear, sedangkan R03 memakai smoothstep di dalam `range`. Tulis `smoothstep(range(p, a, b))`.
- Overlay gelap dan glow harus **di atas** kain. Kalau di bawah, kain tetap terang di ruangan gelap.
- Plate kembar yang tidak teregistrasi menghasilkan kotak tepi rect kain. Selalu `maskedmerge` kembali ke plate asli.
- Persentase `clip-path` mengacu ke kotak elemen sebelum `transform`; `scaleY` ikut memendekkan polygon. Itu sengaja (R03), jangan dikompensasi.
- R03 menampilkan 6 hotspot sekaligus; aturan skill maksimal 4 label terlihat bersamaan. Beri label stage class sendiri (`.unveil-label`) dengan gaya eyebrow, bukan class `.eyebrow`: `check.mjs` menghitung `.eyebrow` sebagai explain layer dan melaporkan overlap dengan copy di HP.
- Kaca pembesar R03 mencari hotspot terdekat dengan `setInterval` 120 ms. Di L4, hitung di `update()` saja.
- **Grip tertutup overlay.** `.unveil-dark`, `.unveil-glow`, dan label ada di atas kain di DOM; tanpa `pointer-events: none` drag tidak pernah sampai ke grip.
- **Drag yang menyimpan state sendiri** (spring kain terpisah dari scroll) membuat wheel berikutnya menarik kain kembali. Grip hanya memanggil `nudge`, dan selama dipegang progress tidak di-`damp` supaya tepi kain tidak tertinggal dari tangan.
- Drag dari lampu mati: grip melompat ke awal lift (`seek(lift[0])`) dulu, kalau tidak 13% pertama tarikan hanya menyalakan lampu dan terasa mati.
- Dengan Lenis aktif, `window.scrollTo` di `seek`/`nudge` dilawan Lenis; arahkan ke `lenis.scrollTo(y, { immediate: true })`.
- Jangan menaruh dua section pinned berat berurutan (hero 620vh + catalogue 620vh + loupe 440vh di R03). Selingi dengan section ringan.
