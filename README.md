# Atlas of Civilizations

An animated world map of every major recorded civilization, from Sumer in
3500 BCE to the modern age. Press play and watch empires rise, collide, convert,
migrate and collapse across five and a half thousand years.

**110 civilizations · 73 events · 11 world regions · no backend required**

![Bronze Age through Modern](public/basemap/.gitkeep)

## What it does

- **World map background** with territories drawn for every civilization alive
  at the current moment — overlapping powers are all shown at once.
- **Timeline** with a draggable seek handle, play/pause, speed control from
  0.25× to 8×, era bands and event marks.
- **Animated history**: wars strike between capitals, conquests bleed the
  victor's colour across the loser's land, migrations trail across oceans,
  religious conversions radiate outward, and collapsing empires shatter.
- **Representative imagery**: a public-domain artifact photograph for each
  civilization where a suitable one exists, and an original SVG emblem where it
  does not.
- **Click anything** — a territory, a badge, a legend row — for dates, region
  and a short summary.

## Quick start

```bash
npm install
```

```bash
npm run data:all
```

```bash
npm run dev
```

`data:all` fetches the Natural Earth basemap, generates the emblems, and bakes
the dataset. It only needs to be run once after cloning (the outputs live in
`public/`).

## Controls

| Input | Action |
|---|---|
| `Space` | Play / pause |
| `←` `→` | Step ±10 years (`Shift` for ±100) |
| `Home` / `End` | Jump to 3500 BCE / 2025 CE |
| `Esc` | Clear selection |
| Drag the map | Pan |
| Scroll wheel | Zoom |
| Click a territory | Show its details |

The timeline handle is a real focusable slider, so the whole timeline is
navigable from the keyboard.

## How the data works

Civilizations and events are authored as TypeScript in `data/`, then **baked
into a single static JSON file** that the page fetches and parses at load.
Authoring in TypeScript means the compiler and test suite catch content errors —
a mis-dated event, an inverted polygon, an unresolvable reference — before they
ship. Nothing is computed on a server; the built site is plain files.

To change the content:

```bash
npm run data:build
```

Then `npm test`, which validates chronology, geometry and references.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full design, including the
keyframe morphing model and the d3-geo winding gotcha that will bite you if you
hand-author polygons.

## Testing

```bash
npm test
```

```bash
npm run test:e2e
```

Unit tests (Vitest) cover the time scale, playback clock, territory
interpolation and dataset integrity. Browser tests (Playwright) drive a real
Chromium instance and verify the canvas actually paints by sampling pixels —
image snapshots would be flaky against an animated, anti-aliased map.

## Deploying to GitHub Pages

Push to `main`. The workflow in `.github/workflows/deploy.yml` typechecks, runs
the tests, rebuilds the dataset from source, and publishes `dist/`.

Enable Pages with **Settings → Pages → Source: GitHub Actions**.

The build sets `BASE_PATH` to the repository name, because a Pages project site
is served from `/<repo>/`. If every asset 404s after deploying, that is the
setting to check. For a user site or custom domain at the domain root, set
`BASE_PATH=/`.

## A note on accuracy

Territory outlines are **stylised approximations, not survey data**. Ancient and
medieval polities had frontiers and zones of control rather than surveyed
borders, so drawing crisp accurate outlines would imply a precision the
historical record does not support. Read them as "roughly here, roughly this
big".

Event animations are likewise stretched across decades so they are visible at
playback speed — at full speed one year passes in about 43 milliseconds, so a
battle at its true duration would be a single invisible frame. **The date shown
on every event is the true historical one.**

Where a civilization's real extent cannot be drawn as a single shape — the
Polynesian triangle spans the antimeridian — it is centred on its core region
instead. This is called out in the in-app credits panel too.

## Credits and licensing

- **Basemap**: coastlines from [Natural Earth](https://www.naturalearthdata.com/)
  (public domain) via [world-atlas](https://github.com/topojson/world-atlas).
  Modern national borders are deliberately omitted — across most of this
  timeline they would be an anachronism.
- **Photographs**: public-domain files from Wikimedia Commons, each pinned by
  exact filename with its licence and author recorded in
  `data/media.pinned.json` and surfaced in the app's credits panel. Only `pd`
  and `cc-zero` licences are accepted; CC-BY and CC-BY-SA files are rejected.
- **Emblems**: original SVG artwork drawn for this project.
- **Code and data**: MIT, see [LICENSE](LICENSE).

## Browser support

Any modern evergreen browser. Uses ES2022, Canvas 2D, `Path2D`, Pointer Events
and `ResizeObserver`. Honours `prefers-reduced-motion`.
