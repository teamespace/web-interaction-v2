# Changelog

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
