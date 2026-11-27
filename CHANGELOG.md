# Changelog

## 0.2.0 — 2026-11-27

From the round-2 test (six themed sections, https://test-motion.pages.dev/wiv2-round-2/) and the feedback of its six builders.

- **Scroll drives every pattern.** All 12 patterns are pinned and scroll is the single source of truth; drag, cursor, taps and keys move the scroll through `kit.js` `scrollDriver` (`seek`, `seekStep`, `nudge`, and new uneven `stops` with `seekStop`/`nextStop`/`prevStop`).
- **HUD is optional and must mean something.** Three forms: full `.hud--steps` (title, named steps, value with a unit), a one-line `.hud--readout`, or no HUD when a caption names the state. A bare progress line fails `check.mjs`. Step names never get cut on phones; `hud__steps--many` above 7 steps.
- **Fonts re-curated.** `library/type.json`: 66 pairings scored by `character` (1–3), 17 new display faces (Bodoni Moda, Imbue, Hedvig, Krona One, Shrikhand, Bagel Fat One, Dela Gothic…), axis ranges for 48 faces. AI-default faces (Instrument Serif, Fraunces, Syne, Geist, Manrope, DM Serif Display…) are never dealt and `check.mjs` fails them as a headline. `type.mjs`: `--seed`, per-project `--history`, `--axes` (automatic at creativity 5), text/mono at 400/500, neutral fallbacks.
- **Grounds and palettes.** 64 dealt palettes (`library/palettes.json`, from rasya-taste-v4, MIT), `scripts/palette.mjs` (`deal`, `css`, `list`, `dim`, `--zones`), `references/grounds.md`: muddy grounds (OKLCH L 0.45–0.85, C < 0.03) never dealt, greige/brown only with `--earthy`; matching a photo/video studio background, per-product tints blended in OKLCH, zones from a single-field palette. `--ink-dim` computed to read ≥ 5:1.
- **Starter.** `fitStage()` sizes the stage to what is left of 100svh (phones and stacked layouts), `.page-nav` slot for a back link, ground classes on `.sticky`, compact tablet `panel` and `chapters`, reduced-motion and touch hint text (`data-hint-reduced`, `data-hint-touch`). The starter display face is a placeholder that fails the check until a pairing is dealt.
- **`check.mjs`.** Contrast resolved through `.ground-lit` for every visible text; pinned frame overflow; fixed elements covering the copy; a pre-scroll screenshot (hint visible); 1240×800 added to the default sizes; aborted media requests no longer errors; serves a folder itself.
- **Patterns.** object-shelf (bounding-box sizing, base-origin rock, contact shadow, `settle`), pick-and-inspect (Lite: hotspots on one photo + close-ups into a panel), orbit-gallery (2.5D ring of 8 around a top-down object, works without video), cursor-gaze-video (`data-src` loading without aborted requests, 360° turntables with uneven stops, cursor range in degrees), depth-fly-through (hold-and-creep per chapter, scroll length per layout rules, no beige default), brush-and-wiggle (provided 16:9 photos, region wipe, scrub moves the scroll).
- **Assets.** Diff every edit against its master (`media_prep.sh diff`), `bbox` for cutout sizing, blue-screen key with despill for green/mint products, `preload="auto"` for loops, cutouts 400–600 px ≤ 120 KB, resizing with ffmpeg libwebp.
- README: examples section linking the live round-1 and round-2 demos.

## 0.1.0 — 2026-11-27

First version.

- 12 patterns from 10 curated references (R01 Bowld, R02 Bloom Burr, R03 The Varnish ×3, R04 Breeder, R05 Dental Enamel, R07 Agrumea Farm, R12 Palmo, R18 Pediatric Wiggle, R19 The Immortals, R20 Superplay), organised by what the interaction explains.
- Creativity dial 1–5 (`references/creativity.md`).
- Layout system: story contract, explain layer (eyebrow, headline, explainer, hint, HUD), 12/8/4-column grid, spacing and type scale, six layout templates.
- Asset routes: OpenArt MCP, Google Flow via Claude in Chrome, API keys (`gen_image.py` for OpenAI/Gemini, `gen_video.py` for Gemini/fal), `media_prep.sh` for web-ready media.
- Starter with `kit.js` (reveals, hint, HUD) and the shared motion runtime.
- `scripts/check.mjs`: automated layout and runtime audit with screenshots, using the installed Google Chrome.
- Typography: 44 dealt pairings (`library/type.json`, from rasya-taste-v4 + 5 expressive), `scripts/type.mjs`, `references/typography.md`; `check.mjs` fails generic faces (Inter, Roboto, Poppins, system-ui…) and faces that did not load.
- Asset policy: subjects are always generated (or the client's, or realistic Three.js per `references/three-realism.md`), never drawn in SVG; `check.mjs` fails placeholders left in a stage. `pick-and-inspect`, `brush-and-wiggle` and `transform-reveal-3d` default to realistic assets.
