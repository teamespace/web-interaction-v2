# web-interaction-v2

A skill for AI coding agents (Claude Code, Codex, Cursor) that builds an interactive landing page from ten curated reference sites:

- **Mode A: one section** (a hero, a product picker, a process story)
- **Mode B: a full landing page** with one rhythm and a consistent motion and layout language

Every build follows one layout system, so sections stay tidy and every interaction says clearly what it explains. Fonts are dealt from a curated pairing library (never Inter, Roboto, Poppins or the system look), and every subject on the page is a real asset: generated, supplied by the client, or a physically lit Three.js object, never an SVG drawing. A **creativity dial (1–5)** sets how far the result may move away from the reference. Images and video can be generated through the **OpenArt MCP**, **Google Flow driven by Claude in Chrome**, or **your own API keys** (OpenAI gpt-image, Gemini, fal).

> **Status: 0.2.0.** Instructions and pattern notes are in Indonesian (the team's working language); the agent reads them fine and pages it builds default to English.

## Install

Pick one. All of them install the same `skills/web-interaction-v2` folder.

```bash
npx skills add teamespace/web-interaction-v2
```

Uses the [`skills`](https://github.com/vercel-labs/skills) CLI and asks which agents to add it to. Add `-g` to install it for your user instead of the current project.

<details>
<summary>Claude Code plugin</summary>

```text
/plugin marketplace add teamespace/web-interaction-v2
/plugin install web-interaction-v2@web-interaction-v2
```

</details>

<details>
<summary>Claude app (desktop or claude.ai): upload the .skill file</summary>

Download `web-interaction-v2.skill` from the latest release (or build it with `./package.sh`), then add it under Settings → Capabilities → Skills.

</details>

<details>
<summary>From a clone (symlink, updates with git pull)</summary>

```bash
git clone https://github.com/teamespace/web-interaction-v2
cd web-interaction-v2
./install.sh               # Claude Code (~/.claude/skills)
./install.sh --codex       # Codex
./install.sh --all-agents  # both
./install.sh --project     # ./.claude/skills of the current folder
```

</details>

**Requirements:** Node 18+ and Google Chrome for the automated check (`scripts/check.mjs` installs `playwright-core` once into `~/.cache/web-interaction-v2`, about 10 MB, and drives your installed Chrome). `ffmpeg` for video assets. Python 3 for the API-key generators (standard library only).

## Use

Ask your agent, for example:

- *"Build one section like Breeder's hero for a sneaker brand: the shoe turns to follow the cursor. Creativity 2."*
- *"Make a full landing page for a coffee roaster: a scroll-driven brewing process and a product shelf you can drag. Creativity 4, assets through OpenArt."*
- *"/web-interaction-v2 mode=section pattern=pick-and-inspect brand='Atelier Watch' assets=api"*

The agent asks at most one round of questions (mode, what the interaction should explain, asset route, creativity), locks a short brief, generates and prepares assets, builds from the starter and the pattern file, runs the automated check and the quality gate, and reports what it could not verify.

### Parameters

| Parameter | Values | Default |
| --- | --- | --- |
| `mode` | `section`, `landing` | `section` |
| `creativity` | `1` Faithful · `2` Refined · `3` Adapted · `4` Remix · `5` Experimental | `3` |
| `pattern` | a pattern id or reference code (`R04`) | chosen from what the interaction should explain |
| `assets` | `openart`, `flow`, `api`, `own`, `three` (no generator: realistic Three.js) | asked, after detecting what is available; subject assets are always made |
| `stack` | `static`, `react`, `next`, `astro` | `static` |
| `out` | output folder | `./<slug>/` |

The dial never relaxes the layout system, the story contract or the quality gate: higher levels are bolder, not messier.

## Patterns

| What the interaction explains | Pattern | From |
| --- | --- | --- |
| Entering the brand's world | `film-scroll-opening` | The Varnish |
| A subject that reacts, or a product in 360° | `cursor-gaze-video` | Breeder |
| Product variants | `variant-spin-swap` | Bowld |
| The product range | `object-shelf` | Agrumea Farm |
| How it is made or used, step by step | `process-chapters` | Bloom Burr |
| Raw ingredient → finished product | `transform-reveal-3d` | Palmo |
| Parts and anatomy | `pick-and-inspect` | Dental Enamel |
| A care routine, before → after | `brush-and-wiggle` | Pediatric Wiggle (made more realistic) |
| Unveiling a hero piece | `curtain-unveil` | The Varnish |
| A catalogue, menu or lookbook | `page-turn-book` | The Varnish (adds drag/swipe) |
| A collection orbiting one hero object | `orbit-gallery` | The Immortals |
| A playful brand universe | `depth-fly-through` | Superplay |

Every pattern is scroll-driven: the section pins and scroll is the single source of truth, while drag, cursor, taps and arrow keys move the same timeline. Every HUD names what it measures (a title, named steps, a value with a unit).

## Examples

Test builds made with the skill (fictional brands, generated assets; the demo files are not part of this repo):

- [Round 2: six brands, six scroll-driven sections](https://test-motion.pages.dev/wiv2-round-2/): binoculars (cursor-gaze-video, creativity 1), skincare shelf (object-shelf, 2), e-bike parts (pick-and-inspect, 3), record label (orbit-gallery, 4), festival (depth-fly-through, 5), kids' dental (brush-and-wiggle, 3).
- [Round 1: one coffee roaster, five interactions](https://test-motion.pages.dev/lereng-roastery/) (creativity 1 to 5).

## What's inside

```
skills/web-interaction-v2/
├── SKILL.md                      # parameters, research lessons, 6-step workflow
├── patterns/                     # index.md + 12 patterns + _template.md
├── references/
│   ├── creativity.md             # the 1–5 dial and the knobs it moves
│   ├── layout-system.md          # story contract, explain layer, grid, 6 layout templates
│   ├── typography.md             # dealt font pairings, banned faces, weights and sizes
│   ├── grounds.md                # committed grounds (no muddy beige), light + grain, contrast, theme swaps
│   ├── three-realism.md          # PBR lighting, materials, contact shadows for real-looking 3D
│   ├── assets.md                 # asset types, prompt rules, route chooser
│   ├── assets-openart.md         # route A: OpenArt MCP
│   ├── assets-google-flow.md     # route B: Google Flow via Claude in Chrome
│   ├── assets-api.md             # route C: your own API keys
│   ├── full-landing.md           # mode B: story order, rhythm, code structure
│   └── quality-gate.md           # checklist + asset budget
├── library/type.json             # 44 font pairings (39 from rasya-taste-v4 + 5 expressive)
├── library/palettes.json         # 64 palettes from rasya-taste-v4, mapped to the skill tokens, muddy grounds flagged
├── assets/starter/               # index.html, style.css (tokens + layout system), motion-core.js, kit.js, main.js, pointer-kit.js, split.js
└── scripts/
    ├── check.mjs                 # automated layout, font, placeholder and runtime audit with screenshots
    ├── type.mjs                  # deals a font pairing and prints its <link> and :root tokens
    ├── palette.mjs               # deals a palette and prints its :root colour tokens + section theme swaps
    ├── color.mjs                 # OKLCH / contrast helpers for palette.mjs
    ├── lint_patterns.mjs         # contributors: validates every pattern file against the template
    ├── gen_image.py              # OpenAI / Gemini image generation (keys from env only)
    ├── gen_video.py              # Gemini / fal video generation (keys from env only)
    └── media_prep.sh             # all-intra scrub video, loops, image sequences, cutouts, WebP
```

## Principles

1. Pick the **lightest motion technique** that looks the same: CSS → Canvas 2D → video/sequence → Three.js → GLB. Light in technique, never in visuals: subjects are generated assets or realistic Three.js, never SVG drawings.
2. Fonts and palettes are dealt (`library/type.json`, `library/palettes.json`), never picked by taste and never generic. Grounds commit: deep colour, clean tinted off-white, near-black or a photo plate, never a muddy beige.
3. One engine: progress (scroll, pointer or time) → `range()` windows → easing → properties.
4. Time-based motion (`damp` with `dt`), hand-written springs, fling velocity from the last 100 ms.
5. Every section follows a lifecycle contract and stops when off screen.
6. Every interaction explains something: eyebrow, headline, explainer, hint and HUD in fixed places.
7. API keys are read from the environment only and never written to a file.

## Contributing

- New pattern: copy `patterns/_template.md`, fill every heading from a dissection note, add a row to `patterns/index.md`, then run `node skills/web-interaction-v2/scripts/lint_patterns.mjs` (headings, JS syntax, imports, index link).
- Bump the version in `.claude-plugin/marketplace.json`, `.codex-plugin/plugin.json` and `CHANGELOG.md`, then `./package.sh`.

## Notes

The font pairings marked `rasya-taste-v4` in `library/type.json` and the palettes in `library/palettes.json` come from rasya-taste-v4, a fork of Taste Skill 2.5.1 by Leonxlnx (MIT); see NOTICE.md.

References were dissected to learn techniques and numbers. No code from the reference sites is copied; every snippet is rewritten. Site names and work belong to their owners.

## License

[MIT](LICENSE)
