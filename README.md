# Atlas of Civilizations

An animated world map of every major recorded civilization, from Sumer in
3500 BCE to the modern age. Press play and watch empires rise, collide, convert,
migrate and collapse across five and a half thousand years.

**241 civilizations and states · 115 events · 11 world regions · no backend required**

![The world in 1540 CE, as Spain conquers the Aztec and Inca empires](docs/atlas-1540.webp)

## What it does

- **World map background** with territories drawn for every civilization alive
  at the current moment — overlapping powers are all shown at once, and empires
  include the lands they held overseas.
- **Timeline** with a draggable seek handle, play/pause, speed control from
  0.25× to 8×, era bands, and event marks that name their event and jump to it.
- **Animated history**: wars strike between capitals, conquests bleed the
  victor's colour across the loser's land, migrations trail across oceans,
  religious conversions radiate outward, and collapsing empires shatter.
- **Representative imagery**: a public-domain artifact photograph for each
  civilization where a suitable one exists, and an original SVG emblem where it
  does not.
- **Click anything** — a territory, a badge, a legend row — for dates, region
  and a short summary.
- **Readable in a crowd**: emblems shrink and slide aside for one another, and a
  region's heading in the list zooms to it.
- **Major only**: a switch at the top of the list leaves out lesser states, along with
  events in which no major civilization took part.
- **Works on phones**, with pinch zoom, and from the keyboard.

## Quick start

```bash
npm install
```

```bash
npm run dev
```

The baked data, basemap and images are committed in `public/`, so nothing else
is needed. To regenerate all of it, including the Natural Earth basemap, which is
downloaded:

```bash
npm run data:all
```

## Controls

| Input | Action |
|---|---|
| `Space` | Play / pause (or press the focused button) |
| `←` `→` | Step ±10 years (`Shift` for ±100) |
| `Home` / `End` | Jump to 3500 BCE / 2025 CE |
| `Esc` | Close the open panel, then clear the selection |
| Scroll wheel, pinch, double tap | Zoom towards the pointer |
| `+` `-`, or the buttons | Zoom about the selection, or else the middle |
| `0` | Zoom out to the whole world |
| Click a region's heading in the list | Zoom to that region, and back |
| Tap a crowd of emblems with a finger | Zoom in on it |
| Drag the map | Pan, once zoomed in |
| Click a territory | Show its details |
| Click an event mark | Jump to that year |

The timeline handle is a real focusable slider, and the list of civilizations is
made of real buttons, so everything can be reached from the keyboard.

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
interpolation, event timing, picking and dataset integrity. Browser tests
(Playwright) drive a real Chromium instance, including at high pixel density and
at phone size, and verify the canvas actually paints by sampling pixels — image
snapshots would be flaky against an animated, anti-aliased map.

Both run on every pull request (`.github/workflows/ci.yml`), along with a check
that the committed data matches its sources.

## Deploying to GitHub Pages

Push to `main`. The workflow in `.github/workflows/deploy.yml` waits for the same
checks that run on pull requests, then builds and publishes `dist/`.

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
big". Overseas holdings follow the same rule: they show which lands an empire held
and when, not where its borders ran.

Event animations are likewise stretched so they can be seen: a year of playback
lasts a few frames, so a battle at its true duration would flash past. A
civilization brought down by an event stays on the map while that event plays, for
at most 60 years. **The dates shown for every event and civilization are the true
historical ones.**

Today's map shows every country with **at least 50 million people or 0.2% of the
world's land**, about 260,000 km² (World Bank figures). Together they hold about 88%
of its land and of its people. Added to them are states the map has shown without a
break since before 1800, such as Denmark and Portugal, both Koreas, and living peoples
such as the Māori. There are some two hundred countries, too many to tell apart at
this scale; below 0.2% a country would vanish beneath its own badge. A rule seemed
fairer than a choice. Outlines show who governed a place, not who claims it.

The **Major only** filter keeps 121 of the 241. A civilization counts as major on any
one of three grounds: at its height it held some 3 million km², about as much as India
today; it is on the map now with at least 1% of the world's people or 2% of its land;
or it mattered far beyond its size. The first two are measured. The third is a
judgement, so `data/major.ts` gives a reason for each name on it. Change that file to
draw the line elsewhere.

For earlier history the aim is that no great heartland goes dark for long: a test
fails if places such as Rome, Delhi or the Yellow River are left without a state for
more than about a century.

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
and `ResizeObserver`. Honours `prefers-reduced-motion`, on the map as well as in
the interface.
