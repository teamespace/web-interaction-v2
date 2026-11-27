# `orbit-gallery` — koleksi foto yang mengorbit satu objek hero

| | |
| --- | --- |
| **Referensi** | R19 — The Immortals ([theimmortals.world](https://theimmortals.world/)) · home: foto edisi Piala Dunia yang "berputar mengelilingi" trofi, snap, tahun bergulir |
| **Menjelaskan** | satu dunia / komunitas / koleksi / timeline yang berpusat pada satu objek: "semua ini terjadi di sekitar X" |
| **Cocok untuk** | arsip edisi di sekitar piala/medali, komunitas lari di sekitar sepatu flagship, koleksi produk di sekitar produk ikon, timeline brand di sekitar founder/botol pertama, portofolio di sekitar logo 3D |
| **Template layout** | `center` (header di atas, stage lebar, HUD di bawah). Di phone menumpuk jadi layout portrait |
| **Trigger** | drag/swipe (fling) · wheel horizontal · ←/→ · tap |
| **Teknik default** | Standard: drum CSS-3D (`rotateY` + `translateZ`) di depan objek `loop-clip` turntable, tanpa WebGL |

## Story contract

- Sepatu lari: "Interaksi ini menunjukkan **delapan tahun lomba yang dijalani satu sepatu** dengan cara **geser foto-foto lomba yang mengorbit sepatu, tahunnya ikut bergulir**; penonton belajar **sepatu ini teruji dari 2017 sampai sekarang**."
- Kompetisi barista: "Interaksi ini menunjukkan **setiap juara sejak edisi pertama** dengan cara **putar foto pemenang yang mengelilingi piala**; penonton belajar **siapa menang tahun berapa, di kota mana**."

```
eyebrow:   Fig. 03 — The archive
headline:  Eight years around one shoe
explainer: Drag the photos around the shoe. Each race swings past and the year rolls to match.
hint:      Drag or scroll   (touch: Swipe to spin)
hud:       Jakarta Marathon · ▬▬▬──── · 2019
```

## Anatomi

1. Ground `--bg`, **sama persis** dengan latar clip objek (tidak ada kotak di sekitar objek).
2. Kartu di sisi drum (belakang → depan): kartu > 1,6 slot disembunyikan; tetangga ±1 slot miring ±45°, opacity ±0,33, sedikit lebih gelap, sekitar kedalaman objek.
3. Objek hero (`loop-clip` turntable, atau `cutout` di Lite) di `translateZ(−0,43 × lebar kartu)`, tepinya di-feather mask radial.
4. Kartu depan (z 0) menutupi pinggang objek; puncak dan alas objek menyembul di atas/bawah kartu. Ini inti ilusi "melingkari".
5. Explain layer: eyebrow + headline kiri, explainer + hint kanan (desktop), HUD di bawah stage: nama item (slide dari mask) · bar posisi di koleksi · tahun yang bergulir (ukuran `--t-h3` supaya terbaca di HP).
6. Alur: input → `target` (dalam satuan kartu) → `cur` dikejar τ 185 ms → lepas: fling menambah luncuran → setelah gerak berhenti, snap ke kartu terdekat → label slide + tahun bergulir 600 ms. Tap tetangga → diputar ke depan. Opsional: tap kartu depan → kartu menggembung memenuhi stage, objek dan tetangga memudar (resep di bawah kode).

## Angka dari referensi → CONFIG

R19 memakai satuan wu (kamera fov 45°, z 5; ±217 px/wu @1440×900). Rasio di bawah dihitung ulang terhadap lebar kartu supaya berlaku di ukuran layar mana pun.

| Parameter | Default (R19) | Rentang aman | Catatan |
| --- | --- | --- | --- |
| Jumlah kartu | 23, wrap tak hingga | 7–12 | R19: minimal ±5 supaya wrap tidak kelihatan. 7–12 = rekomendasi (budget aset) |
| Lebar kartu | 0,35 × lebar viewport, 64:45 (486×350 px @1440×900) | desktop ≤ 38% stage; phone 0,6–0,7 × lebar | Dibatasi juga `0,62 × --stage-h` supaya objek muat (rekomendasi) |
| `radius` | tidak ada di source (hack); fit R ≈ 3,6 wu = **1,56 ×** lebar foto | 1,3–1,8 | Kecil = lengkung tajam, cepat hilang |
| `radiusSmall` | — (R19 rusak di portrait) | 1,05–1,3 | Rekomendasi: kedua tetangga tetap masuk layar portrait |
| `step` | fit ≈ 45° (0,79 rad); busur antar foto 1,23 × lebar | 0,6–0,9 | |
| `perspective` | fov 45°, z 5 ≈ 1100 px pada tinggi 900 | 2–2,6 × lebar | 1100 / 486 = 2,26 |
| `follow` | lerp `1 − e^(−0.09·Δ)`, Δ = dt/16,67 ms → τ ≈ 185 ms | λ 4–8 | λ = 0,09 × 60 = 5,4/s. R19 sudah dt-aware |
| `pxPerSlot` | 370 px gerak mouse per foto (wheel & drag ×0,5) | 0,6–1,0 × lebar | 370 / 486 = 0,76. 1 notch wheel (100) ≈ 0,27 kartu |
| `settle` | snap saat selisih ≤ 0,8 px virtual ≈ 0,004 kartu | 0,004–0,05 | Dua tahap (luncur, lalu ditarik ke terdekat) = "magnetis". Lebih besar = snap lebih cepat (rekomendasi) |
| `fadeDepth` | alpha `smoothstep(−1.6, 0, z)`: tetangga ±25%, hilang di 1,28 slot | 0,35–0,6 | Versi drum: `1 + (cos a − 1) / 0,44`, tetangga ≈ 0,33 |
| `hideBeyond` | 1,6 slot | 1,4–2 | Hanya ±3 foto yang pernah terlihat |
| `dim` | — (R19: shading kain 1 ± 0,2, bukan kedalaman) | 0,7–1 | Rekomendasi. 1 = tanpa filter (Lite, HP lemah) |
| `heroDepth` | objek z −1 wu, foto depan z 0, foto 2,32 wu | 0,3–0,6 | 1 / 2,32 = 0,43 |
| Tinggi objek | trofi 657 px vs foto 350 px = 1,88 × tinggi kartu | 1,6–2,0 × | CSS `height: 220%` = 1,88 ÷ 0,85 (objek mengisi ±85% tinggi clip) |
| `intro` | spin −9 wu ≈ 4,85 slot → 0, 1,2 s easeOutCirc + fade 0,7 s | 0–5 | Default memakai lerp yang sama (lebih cepat dari 1,2 s). 0 = mati |
| `flingTime` / `maxFling` | — (R19 tanpa touch) | 0,15–0,35 s / 2–4 | Rekomendasi |
| `rollMs` | tahun di-tween 600 ms linear, `Math.round` | 400–900 | Mulai dari item pertama (bug R19) |
| Label swap | lama 0 → −113%, baru 101% → 0, 600 ms easeInOutCubic, stagger 100 ms | — | Default hanya fase "masuk" (satu label). L1: keluar lalu masuk |
| Hover | zoom isi foto 1 → 1,14 di bingkai tetap, 500 ms easeOutSine | 1,06–1,14 | CSS `scale` pada `img` |
| `openMs` / `bulge` | morph 800 ms, bulge 0,5 wu, twist Y 0,4 / X −0,2; foto lain → 0 dalam 450 ms | 600–900 ms / 0,1–0,25 | Opsional, tidak di inti kode. 0,5 / 2,32 = 0,22. Standard: scale ke ukuran stage, tanpa twist |
| Rotasi objek | `+0,005 rad/frame` ≈ 17°/s @60 Hz (±21 s per putaran) | clip 6–8 s per putaran | Versi CSS: kecepatan = durasi clip, tidak tergantung Hz |
| `wheelY` | wheel vertikal di `window` | `false` di landing | `true` hanya kalau section = seluruh halaman (L1) |
| Keyboard | ↑/↓ ±100 px virtual (≈0,54 slot) lalu snap; Space ≈ 3,8 slot | ←/→ = 1 kartu | + Enter/Space buka, Esc tutup kalau buka-foto dipakai |

## Tangga teknik

- **Lite** — drum CSS-3D yang sama, objek = `cutout` diam, `dim: 1` (tanpa filter), tanpa open. Untuk koleksi produk di sekitar produk yang tidak perlu berputar.
- **Standard (default)** — drum CSS-3D + objek `loop-clip` turntable di latar yang sama, drag/fling/snap/keyboard, tahun bergulir, tap tetangga; buka-foto opsional. 7–12 still + 1 video ≤ 2 MB, tanpa WebGL. Ilusi cincin justru lebih kuat di layar kecil karena lengkung per-foto R19 nyaris tak terbaca di HP.
- **Rich** — Three.js 0.160.0 lewat import map (`three`, `three/addons/`): plane foto 36×8 segmen yang dibengkokkan di vertex shader ke cylinder asli (`a = uA + position.x / R`), alpha `smoothstep(−1.6, 0, z)`, kain 0,05 wu (1,5 gelombang, `1,4·t`) + shading ±20%, objek GLB di z −1 dengan `RoomEnvironment`, foto `depthWrite:false` + `renderOrder = −|x|`, morph bulge + twist saat klik. State `cur/target/snap` sama dengan kode di bawah; hanya `draw()` yang diganti menjadi set uniform. Pakai kalau objek harus benar-benar 3D (refleksi) atau ada transisi ke halaman detail.

## Level kreativitas

| Level | Untuk pola ini |
| --- | --- |
| 1 Faithful | Drum 64:45, R 1,56 × lebar, 45°/foto, τ 185 ms, snap setelah settle 0,004, tahun 600 ms linear, label keluar −113% lalu masuk, hover 1,14, objek 0,43 × lebar di belakang foto depan, latar abu terang polos seperti `#efefef` R19, `wheelY: true` (section = halaman). |
| 2 Refined | Kode di bawah apa adanya: drag/swipe + fling, ←/→, tap tetangga = pindah ke sana, hanya wheel horizontal, counter mulai dari item pertama, rotasi objek dari video (tidak tergantung Hz), layout portrait dengan drum lebih rapat, reduced-motion statis. |
| 3 Adapted | Objek dan koleksi milik brand: sepatu flagship dikelilingi foto lomba komunitas, HUD "Jakarta Marathon · 2019"; satu grading warna untuk semua foto; counter = angka yang bermakna (tahun, edisi, nomor anggota); kartu depan diberi bingkai/radius sesuai brand. |
| 4 Remix | + `variant-spin-swap`: objek tengah berganti varian sesuai edisi yang fokus, ditukar saat blur di puncak lemparan. Atau + `cursor-gaze-video`: turntable diganti `scrub-clip` yang waktunya mengikuti `cur`, sehingga objek "menoleh" ke foto yang sedang lewat. |
| 5 Experimental | Rich (plane melengkung per-vertex + kain + morph bulge ke hero full-screen), atau sabuk vertikal: foto mengorbit naik-turun di sekitar objek tinggi (botol, menara) dengan scroll sebagai input. |

## Aset

| File | ID | Spesifikasi | Prompt template |
| --- | --- | --- | --- |
| `orbit-01.webp` | `still` | 16:9 1600×900, WebP q80 ≤ 180 KB (R19 rata-rata 167 KB). Bingkai 64:45 memotong 80% lebar tengah | `Editorial photograph: <moment/person/product in use> in <place>, <era cue>. Subject centred inside the middle 80% of the frame, eye level, 35mm lens, nothing important near the left and right edges. <light>. <one grade: warm Kodak Portra 400 tones, soft contrast, fine grain>. No text, no letters, no words, no watermark, no signature.` |
| `orbit-02…NN.webp` | `still` (set) | sama; dibuat dengan `orbit-01` sebagai referensi gaya | `Same colour grade, film stock, grain and contrast as the reference image. New scene: <moment> in <place>. Subject centred inside the middle 80% of the frame. No text, no letters, no words, no watermark, no signature.` |
| `hero-start.png` | `still` | 9:16 1080×1920, objek tegak di tengah, ±85% tinggi frame | `Studio product photograph: <hero object>, upright, front view, centred, filling about 85% of the frame height. Plain seamless background in flat <--bg hex>, no gradient, no floor line, soft shadowless light from both sides. <material cues>. 85mm lens, locked-off camera. No text, no letters, no words, no watermark, no signature.` |
| `hero-turntable.mp4` | `loop-clip` | 9:16 720p, 6–8 s, ≤ 2 MB, tanpa audio, frame awal = akhir | video: `Locked-off camera, no camera movement, no zoom. The <object> rotates slowly and evenly on the spot, one full turn, like a product turntable. The background stays the same flat colour, nothing else moves, no shadow changes, no cuts.` start = end = `hero-start` |
| `hero-poster.webp` | `still` | frame 0 clip (juga state reduced-motion) | `media_prep.sh poster hero-turntable.mp4 hero-poster.webp 0` |
| `hero-cutout.webp` (Lite) | `cutout` | WebP alpha, sisi panjang 1400, ≤ 300 KB | `Studio product photograph: <object>, upright, front view, centred, isolated on a pure flat #00FF00 green background, no shadow on the background, soft even light. No text, no letters, no words, no watermark, no signature.` → `media_prep.sh key` |
| `hero.glb` (Rich) | `model` | ≤ 2 MB, ≤ 50k tris (R19: 2,12 MB, 9.891 tris, 3 tekstur 1024²) | image-to-3D dari `hero-start`, lalu glTF-Transform `resize 1024` + meshopt |

Catatan rute:
- **Turntable loop**: model video dengan start + end frame, keduanya diisi `hero-start` (OpenArt `veo3-1`/`kling-v3` image2video, Flow "Frames to Video" awal = akhir, Gemini `image` + `lastFrame`). Cek gerak satu arah: kalau objek berputar balik di tengah clip, buat ulang, atau buat setengah putaran lalu `media_prep.sh pingpong` (objek bergoyang, bukan berputar). Akhiri dengan `media_prep.sh loop raw/turntable.mp4 assets/hero-turntable.mp4 720`.
- **Warna latar**: setelah encode, ambil warna latar sebenarnya: `ffmpeg -v error -i assets/hero-turntable.mp4 -vf "crop=16:16:8:8,scale=1:1" -frames:v 1 -f rawvideo -pix_fmt rgb24 - | xxd -p`, lalu pakai hex itu sebagai `--bg`.
- **Satu grading**: generate `orbit-01` dulu, setujui, lalu semua foto lain image2image dengan `orbit-01` sebagai referensi (OpenArt `nano-banana-2`/`gpt-image-2` image2image, API `gen_image.py --ref`, Flow: Nano Banana + gambar referensi). Jangan pakai trofi atau objek bermerek orang lain; R19 memakai trofi FIFA.

## Markup

```html
<section class="section" id="orbit" data-section="orbit" aria-labelledby="orbit-title">
  <div class="grid" data-layout="center">
    <div class="copy">
      <p class="eyebrow" data-reveal>Fig. 03 — The archive</p>
      <h2 id="orbit-title" class="headline" data-reveal style="--d:.08s">Eight years around one shoe</h2>
    </div>
    <div class="aside">
      <p class="explainer" data-reveal style="--d:.16s">Drag the photos around the shoe. Each race swings past and the year rolls to match.</p>
      <span class="hint" data-hint>Drag or scroll</span>
    </div>
    <div class="stage orbit" data-orbit tabindex="0" role="region" aria-roledescription="carousel" aria-label="Race archive, use the arrow keys">
      <div class="orbit__ring">
        <video class="orbit__hero" src="assets/hero-turntable.mp4" poster="assets/hero-poster.webp"
          muted loop playsinline preload="auto" aria-hidden="true"></video>
        <figure class="orbit__card" data-year="2019" data-title="Jakarta Marathon">
          <img src="assets/orbit-01.webp" alt="Runners crossing the Jakarta finish line at dawn" draggable="false"></figure>
        <!-- 7–12 cards, same markup, in timeline order -->
      </div>
    </div>
    <div class="hud">
      <span class="hud__label" aria-live="polite"><span data-hud-label>Jakarta Marathon</span></span>
      <span class="hud__bar" data-hud-bar></span>
      <span class="hud__count" data-hud-count>2019</span>
    </div>
  </div>
</section>
```

```css
/* The 3D context is .orbit__ring: never put opacity, filter, overflow or mask on it (it flattens). */
.orbit { display: grid; place-items: center; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.orbit__ring { position: relative; width: min(38%, calc(var(--stage-h) * .62)); aspect-ratio: 64 / 45; transform-style: preserve-3d; }
.orbit__card { position: absolute; inset: 0; margin: 0; overflow: hidden; border-radius: var(--radius-1); will-change: transform, opacity; }
.orbit__card img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; transition: scale var(--dur-2) var(--ease-out); }
.orbit__card.is-front:hover img { scale: 1.14; }
.orbit__hero { position: absolute; left: 50%; top: 50%; height: 220%; width: auto; max-width: none; aspect-ratio: 9 / 16; translate: -50% -50%;
  -webkit-mask-image: radial-gradient(closest-side, #000 88%, transparent); mask-image: radial-gradient(closest-side, #000 88%, transparent); }
@media (max-width: 767px) { .orbit__ring { width: min(60%, calc(var(--stage-h) * .62)); } }
#orbit .aside .hint { margin-top: var(--s-4); }
#orbit .hud__label { overflow: clip; }
#orbit [data-hud-label] { display: inline-block; }
#orbit .hud__count { font: 400 var(--t-h3)/1 var(--font-display); color: var(--ink); }
```

## Inti kode

```js
import { defineSection, damp, clamp, lerp, smallScreen } from './motion-core.js';
import { bindDrag } from './pointer-kit.js';
import { hud, armHint } from './kit.js';

const CONFIG = {
  radius: 1.56, radiusSmall: 1.15, // drum radius × card width (R19 fit); phone: tighter (recommendation)
  step: 0.79, perspective: 2.26,   // rad between cards (R19 fit ≈ 45°); × card width (R19 ≈ 1100 / 486 px)
  follow: 5.4, settle: 0.004,      // damp lambda = 1 / 185 ms; snap once the glide is below this (R19)
  pxPerSlot: 0.76,                 // input px per card, × card width (R19: 370 px per 486 px photo)
  fadeDepth: 0.44, hideBeyond: 1.6, dim: 0.8, // opacity 1 + (cos a − 1) / fadeDepth; dim = recommendation
  heroDepth: 0.43, intro: 4.85,    // hero behind the front card, × card width (R19 z −1 wu); spin-in cards
  flingTime: 0.25, maxFling: 3,    // s of release velocity added to the glide, capped (recommendation)
  rollMs: 600, slideEase: 'cubic-bezier(.65,0,.35,1)', // year roll + label slide (R19)
  wheelY: false,                   // true = vertical wheel spins too (R19); traps page scroll
};

defineSection(document.querySelector('[data-section="orbit"]'), (ctx) => {
  const stage = ctx.el.querySelector('[data-orbit]'), ring = stage.querySelector('.orbit__ring');
  const hero = ring.querySelector('.orbit__hero'), label = ctx.el.querySelector('[data-hud-label]');
  const cards = [...ring.querySelectorAll('.orbit__card')], n = cards.length, setHud = hud(ctx.el);
  const hint = ctx.el.querySelector('[data-hint]'); if (hint && !ctx.fine) hint.textContent = 'Swipe to spin';
  armHint(ctx.el);                                          // default events: press, wheel, key, touch (not hover)
  let w = 1, R = 1, slotPx = 1, acc = 0, introDone = false, lastKey = '';
  let cur = 0, target = 0, dragging = false, snapped = true, front = 0;
  let shown = +cards[0].dataset.year, from = shown, rollT = 1; // start from item 0 (R19 started stale)
  const mod = (v) => ((v % n) + n) % n, offset = (i) => mod(i - cur + n / 2) - n / 2; // cards from the front
  const draw = () => {
    const near = mod(Math.round(cur));
    cards.forEach((c, i) => {
      const x = offset(i), a = x * CONFIG.step, o = clamp(1 + (Math.cos(a) - 1) / CONFIG.fadeDepth);
      c.style.transform = `translateZ(${-R}px) rotateY(${a}rad) translateZ(${R}px)`; // on the drum, facing out
      c.style.opacity = o;
      c.style.filter = CONFIG.dim < 1 ? `brightness(${lerp(CONFIG.dim, 1, o).toFixed(3)})` : '';
      c.style.visibility = Math.abs(x) > CONFIG.hideBeyond ? 'hidden' : 'visible';
      c.classList.toggle('is-front', i === near);
    });
    setHud(cards[front].dataset.title, clamp(mod(cur) / (n - 1)), String(shown));
  };
  const focus = (i) => {                                    // new front item: label slide + year roll
    if (i === front) return; front = i; from = shown; rollT = ctx.reduced ? 1 : 0;
    if (ctx.reduced) shown = +cards[i].dataset.year;
    else label.animate([{ transform: 'translateY(101%)' }, { transform: 'none' }], { duration: CONFIG.rollMs, easing: CONFIG.slideEase });
  };
  const go = (k) => {                                       // whole cards: keys, taps, reduced-motion input
    target = Math.round(target) + k; snapped = true; focus(mod(target));
    if (ctx.reduced) { cur = target; draw(); }
  };
  const push = (px) => {                                    // input px toward the next card
    if (!ctx.reduced) { target += px / slotPx; snapped = false; }
    else if (Math.abs(acc += px) >= slotPx) { go(Math.sign(acc)); acc = 0; } // reduced: step, no glide
  };
  const unbind = bindDrag(stage, {
    onStart: () => { dragging = true; },
    onMove: (dx) => push(-dx),
    onEnd: (v) => {                                         // fling: release velocity extends the glide
      dragging = false; acc = 0;
      if (!ctx.reduced) target += clamp((-v.x * CONFIG.flingTime) / slotPx, -CONFIG.maxFling, CONFIG.maxFling);
    },
    onTap: (e) => { const c = e.target.closest('.orbit__card'); if (c) go(Math.round(offset(cards.indexOf(c)))); }, // tap a neighbour
  });
  const onKey = (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); go(k); } };
  const onWheel = (e) => {                                  // horizontal wheel only, unless wheelY
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : CONFIG.wheelY ? e.deltaY : 0;
    if (d) { e.preventDefault(); push(d); }
  };
  stage.addEventListener('keydown', onKey); stage.addEventListener('wheel', onWheel, { passive: false });
  return {
    update(dt) {
      cur = damp(cur, target, CONFIG.follow, dt);
      if (!dragging && !snapped && Math.abs(target - cur) < CONFIG.settle) {
        target = Math.round(target); snapped = true; focus(mod(target)); // stage 2: magnetic pull
      }
      rollT = Math.min(1, rollT + (dt * 1000) / CONFIG.rollMs);
      shown = Math.round(lerp(from, +cards[front].dataset.year, rollT));
      const key = `${cur.toFixed(4)}|${shown}|${front}`;
      if (key !== lastKey) { lastKey = key; draw(); }      // idle frames write no styles
    },
    onEnter() {                                             // spin-in on first view; video only while visible
      if (!introDone && !ctx.reduced) cur = target - CONFIG.intro;
      introDone = true; if (!ctx.reduced) hero.play?.()?.catch(() => {});
    },
    onLeave() { hero.pause?.(); },
    onResize() {
      w = ring.offsetWidth; slotPx = w * CONFIG.pxPerSlot; R = w * (smallScreen() ? CONFIG.radiusSmall : CONFIG.radius);
      stage.style.perspective = `${w * CONFIG.perspective}px`; hero.style.transform = `translateZ(${-w * CONFIG.heroDepth}px)`;
      draw();
    },
    renderStatic() { hero.pause?.(); draw(); },
    destroy() { unbind(); stage.removeEventListener('keydown', onKey); stage.removeEventListener('wheel', onWheel); },
  };
}, { rootMargin: '0px' });
```

`rootMargin: '0px'` supaya spin-in dimulai saat section benar-benar terlihat (default 15% sudah memutar sebelum masuk layar). `hero.play?.()` membuat kode yang sama jalan untuk `<img>` cutout (Lite).

**Buka foto (opsional, ±12 baris; pengganti morph klik R19).** Tambah `open` (0/1) dan `openT` yang di `update` bergerak `±dt / 0,8 s`, plus `fill = min(lebar stage / w, tinggi stage / tinggi ring)` di `onResize`. Di `draw`, dengan `e = ease.inOutCubic(openT)` (tambah `ease` ke import): kartu depan mendapat tambahan `translateZ(sin(π·openT) · 0,22 · w) scale(lerp(1, fill, e))` (gembung lalu memenuhi stage), kartu lain dan objek `opacity × (1 − e)`. Buka hanya kalau `snapped` dan `|target − cur| < 0,05`; selama terbuka, `go`/`push` diabaikan. Tap kartu depan atau Enter/Space = buka, tap/Esc = tutup; reduced-motion: `openT = open` langsung.

## Mobile, touch & reduced-motion

- Touch: `bindDrag` di stage dengan `touch-action: pan-y`: swipe horizontal memutar, swipe vertikal tetap menggulir halaman (browser mengirim `pointercancel`, velocity 0). Fling = kecepatan 100 ms terakhir × 0,25 s, maks 3 kartu. R19 tidak punya input touch sama sekali dan di HP menyerah ke list DOM.
- Portrait (phone): template `center` menumpuk eyebrow → headline → explainer → hint → stage → HUD; kartu ±56–60% lebar stage (R19: 0,6–0,7), `radiusSmall` 1,15 supaya kedua tetangga terlihat, objek ±45% tinggi layar (resep portrait R19: ±50%). Satu jalur layout dari CSS + `smallScreen()` di `onResize`, bukan UA sniffing.
- Tap tetangga = putar ke sana (di R19 foto samping tidak bisa diklik). Dengan buka-foto: tap kartu depan = buka, tap lagi = tutup. `bindDrag` memblokir click setelah drag.
- Keyboard: stage `tabindex="0"`, ←/→ satu kartu (+ Enter/Space/Esc dengan buka-foto). Label HUD `aria-live="polite"`; counter yang bergulir sengaja tidak diumumkan.
- Reduced-motion (`renderStatic`): tanpa spin-in, video diam di poster, kartu langsung di posisi; drag/wheel dihitung per `pxPerSlot` lalu melompat satu kartu tanpa luncuran; tahun langsung berganti; buka-foto (kalau dipakai) instan. R19 tidak menangani reduced-motion sama sekali.
- Off-screen: `defineSection` menghentikan loop dan `onLeave` mem-pause video. Frame diam tidak menulis style (R19 merender setiap frame karena trofi selalu dirty).

## Jebakan

- Ini ilusi, bukan cincin penuh: R19 hanya menampilkan ±3 foto. Jangan membuat drum 360° yang terlihat semua; sembunyikan kartu > 1,6 slot.
- `opacity`, `filter`, `overflow`, atau `mask` di `.orbit__ring` membuat konteks 3D jadi flat dan objek tidak lagi terselip di antara kartu. Taruh di kartu/objek (leaf).
- Latar clip ≠ `--bg` → kotak terlihat di sekitar objek. Generate dengan hex `--bg`, ukur warna setelah encode, dan feather tepi objek dengan mask radial.
- Rotasi per frame (`+0,005 rad/frame`) dan lerp loader R19 berjalan 2× lebih cepat di 120 Hz. Kode ini hanya memakai `dt`; rotasi objek berasal dari durasi clip.
- Counter mulai dari nilai basi (R19: `now: 2022` padahal yang tampil 2026, snap pertama lompat dulu). Inisialisasi dari item pertama.
- Wheel di `window` membajak scroll halaman (R19). Default hanya wheel horizontal di stage; `wheelY: true` hanya untuk section yang mengisi seluruh halaman.
- Portrait R19 rusak di ≤768 px non-touch: CSS mobile dan WebGL aktif bersamaan (trofi raksasa, foto jadi strip kecil). Uji di viewport portrait (390×844) dan desktop sempit, bukan hanya desktop lebar.
- Preload berat: R19 memuat ±10,2 MB sebelum layar terbuka, 23 foto 1920 px tanpa mipmap (shimmer, ±190 MB VRAM), 23 program shader yang identik. Pakai 7–12 foto 1600 px ≤ 180 KB, `loading="lazy"` untuk kartu > 2 slot dari depan; di Rich, satu material/shader dipakai ulang dan mipmap aktif.
- Safari belum dites (catatan R19): urutan kedalaman di `preserve-3d` dan `<video>` di konteks 3D. Kalau objek tembus atau hilang, fallback z-index: kartu |x| < 0,5 di atas objek, sisanya di bawah.
- Video turntable yang berputar balik di tengah clip terlihat seperti rewind saat loop. Cek sebelum `media_prep.sh loop`.
