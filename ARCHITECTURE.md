# Architecture

An animated world map of recorded civilizations, 3500 BCE – 2025 CE. Static
site, no backend, deployed to GitHub Pages.

## The big picture

```
data/            authored TypeScript (the content)
  |  scripts/build-data.ts   +  scripts/build-emblems.ts
  v
public/          baked artifacts (civilizations.json, emblems, photos, basemap)
  |  fetch() at runtime
  v
src/             the application
```

Content is **authored in TypeScript, baked into JSON**. Authoring in TS means
the type checker catches mistakes across 241 civilizations before they ship;
baking to JSON means the browser parses one static file with no build-time
coupling. The same validator (`src/data/loader.ts`) runs in both places, so a
content error fails the build rather than the page.

## Runtime data flow

```
load     dataset -> validate -> deriveLifecycle()     when each civ is DRAWN
                                  |
Clock (rAF)  --year-->  render()  v
                          |-- visibleIndex.at(year)     who is on the map
                          |-- buildScene()              shapes, anchor, size; largest first
                          |-- EventIndex.activeAt(year) which events animate now
                          |-- buildOverrides()          events -> per-civ visual state
                          |-- livingIndex.at(year)      who is alive -> legend
                          v
                    canvas layers + DOM overlay
```

`render()` is driven by the Clock's subscription, **not** its own animation
frame loop. While paused nothing redraws, which matters because most viewers
spend most of their time parked on a year reading.

The scene is built once per frame and shared by the territory layer, the badges
and the pointer, so what you click is exactly what is drawn.

### Living, and on the map, are different things

An event plays forward from its true year, and the civilization it destroys often
ends in that very year. Drawing strictly by lifespan therefore removes the subject
before the first frame of its own downfall. `src/core/lifecycle.ts` derives a
display window at load: a civilization finished off by an event stays at full
strength until it, then fades with it (at most `AFTERLIFE` years past its end).
Reaching either edge of the timeline is not a beginning or an end, so nothing
fades there. Fades are set in seconds of playback, not years, or a country founded
in 1960 would still be appearing today. The map uses `visibleIndex`; the legend uses `livingIndex` and so
only ever lists the living.

## Layers, and why they are split

| Layer | Tech | Redraws |
|---|---|---|
| Basemap | canvas, cached bitmap | only when the camera moves |
| Territories | canvas, clipped to a cached land mask | every frame |
| Event FX | canvas | every frame |
| Emblems, labels, panels | **DOM** | only on change |

Canvas handles dozens of filled polygons per frame. DOM handles the badges,
because text layout and hover are free there and painful on canvas, and there are
never more than about 90 at once. Badges are for the pointer only: the legend offers
the same civilizations as real buttons, so they stay out of the tab order.

`src/render/layers/badgeLayout.ts` decides how big each badge is and where it goes.
It works from the largest state to the smallest and gives each the biggest size that
fits within a few pixels of its anchor. Two rules keep the map calm. A badge never
moves because of a lesser one, or great powers would twitch as small neighbours come
and go. And the layout ignores the focus, or a badge could slide out from under the
pointer that is focusing it.

Every frame counts on a slow phone. Territory outlines are projected directly
(`MapProjection.projectRings()`, several times faster than d3's path code) and cached
while a land is at rest; badges and the legend touch the DOM only for what changed.

Small camera steps (drag, pinch, wheel) set the camera at once. Buttons, keys, double
taps and region headings go through `src/geo/flight.ts`, which animates the way there
and adds up steps that come in mid-flight. Any drag or pinch cancels a flight.

Painting the 50m coastline takes tens of milliseconds, too long for every frame
of a pan. Pan and zoom only scale and shift the finished picture, so
`src/geo/cameraRaster.ts` moves the last bitmap while a gesture is in progress and
repaints it sharp once the camera has rested for 140 ms. The land mask that trims
territories to the coast works the same way.

## Three decisions that drive everything

### 1. Territories are keyframed and interpolated

Territory is authored as sparse keyframes; the renderer must produce a shape for
every frame in between. `src/geo/territory.ts` uses two tiers:

- **Vertex lerp** when consecutive keyframes have matching ring and vertex
  counts — a true morph, where the frontier visibly creeps outward.
- **Cross-dissolve** otherwise — robust across topology changes (an empire
  fragmenting into successor states).

`data/geometry.ts`'s `blob()` always emits exactly `VERTICES` (28) points, so
tier 1 is the default path rather than a lucky accident. A unit test enforces
the constant vertex count.

Lands apart from the heartland are **holdings**, not extra rings. Each has its own
dates and keyframes and fades in and out on its own, so an empire can win India
and lose America without its whole outline cross-dissolving. The badge and the
ends of event arrows always sit on the heartland.

### 2. Event duration is a presentation value, not history

The timeline spans 5,525 years in 4 minutes, so a year lasts 24 to 114 ms. A
battle rendered at its true duration would be a few invisible frames. Events are
therefore authored with `seconds`, their time on screen at normal speed, and the
bake step converts that into `visualDuration` in years for that point on the axis.
The event chip always shows the **true** year, so nothing false is asserted.

### 3. The timeline axis is piecewise, not linear

A linear axis gives the sparse Bronze Age the same 45% of the track as the
crowded last millennium. `src/core/timescale.ts` splits the axis into four
segments, each allocated a fixed *fraction of the track* regardless of how many
years it contains. The mapping stays monotonic and exactly invertible, so
scrubbing remains frame-accurate.

Playback follows the same axis: `trackPace()` in `src/core/clock.ts` moves the
handle at a constant speed, a minute per segment. Advancing by years instead would
spend 100 seconds on the Bronze Age and 21 on everything since 1500.

## Gotchas that have already bitten

These are load-bearing; removing the guards will silently break the map.

- **d3-geo wants CLOCKWISE exterior rings** — the opposite of the GeoJSON spec
  (RFC 7946). On a sphere both sides of a closed ring are finite areas, so
  winding order is the only thing distinguishing "this patch" from "the whole
  world except this patch". Counter-clockwise rings fill the entire globe.
  Guarded by a `geoArea < 2π` test in `tests/dataset.test.ts`.
- **The canvas current path is not saved by `ctx.save()`** — a helper calling
  `beginPath()` destroys its caller's path. Everything therefore draws through
  explicit `Path2D` objects via `MapProjection.toPath2D()`
  (`src/geo/path2d.ts`).
- **`0` is a valid `requestAnimationFrame` timestamp** — using it as a "no
  previous frame" sentinel traps the clock in its warm-up branch. `Clock` uses
  `null`.
- **`isPointInPath` mixes units** — it transforms the path by the context's matrix
  but not the point, so on a DPR-scaled canvas nothing is ever hit. Picking is
  done on the globe with `geoContains` instead (`src/geo/picking.ts`). Guarded by
  browser tests at pixel ratios 1 and 2.
- **The second ring of a GeoJSON Polygon is a hole** — separate lands must be
  separate polygons. Always go through `toGeometry()`.
- **A blit does not erase** — the globe leaves the canvas corners transparent, so
  the basemap must be cleared before redrawing or old coastlines show through.
- **A lon/lat blob cannot wrap the antimeridian** — it gets clamped flat against
  the map edge. Guarded by a test; Russia legitimately touches 180°.
- **Screen lines go the wrong way round the world** when a journey is shorter
  across the date line. Event lines go through `buildRoute()` (`src/geo/route.ts`).
- **Frame delta must be clamped** (0.1 s) or returning to a backgrounded tab
  teleports centuries forward in one frame.

## Developer workflows

```bash
npm install
npm run data:all     # regenerate public/ (committed, so not needed after cloning)
npm run dev          # http://localhost:5173, served from / via BASE_PATH=/
npm test             # vitest: logic + dataset integrity
npm run test:e2e     # playwright: real browser, canvas pixel sampling, phone size
npm run build        # typecheck + production bundle into dist/
```

`BASE_PATH` matters: production builds to `/civ-timeline/` for Pages project
sites, while dev and preview serve from `/`. Mismatching it is the classic cause
of 404s on every asset after deploy.

### Changing content

```bash
# edit data/civilizations/<region>.ts or data/events.ts
npm run data:build   # re-bakes and re-validates
npm test             # dataset tests catch chronology and geometry errors
```

CI fails if `public/` does not match what the sources bake to, so commit both.

The validator rejects events that would draw nothing: an actor who is not alive in
that year, a war, conquest or journey with only one end, or an animation that runs
past the end of the timeline. Each would be invisible among 115 events, so they are
authoring errors rather than silent no-ops.

Territories are clipped to the coastline, so outlines may spill generously into
the sea; what matters is not spilling onto someone else's shore. Set
`maritime: true` for cultures whose territory *is* the sea. For lands overseas use
`holding(name, start, end, ...steps)`. Radii in `blob()` and `holding()` are
distances (one unit is ~111 km), not degrees of longitude, and a positive `rotate`
turns counter-clockwise.

Land that changes hands goes in `data/lands.ts`. A colony and the country that
follows it both spread the same entry, and since the ragged edge is seeded from the
outline's final position, their borders match exactly.

When a colony later splits into several countries, enter it as several holdings, one
per successor. French Equatorial Africa is five.

States that arose after 1776 live in `data/civilizations/modern-states.ts`, whatever
their region. Which ones is decided by the rule at the top of that file, not by
taste: to add one, change the rule.

Whether the "Major only" filter keeps an entry is decided in `data/major.ts`, never on
the entry itself, and baked in as `major: true`. `tests/major.test.ts` measures every
outline: a new empire of 3 million km² fails the test until it is listed, or excused
with a reason. The filter works on the cast of a frame before the scene is built, so
drawing, labels, picking and the list all follow from one line in `render()`. Events
stay if any actor is major, which also keeps every event that ends a major civilization;
without it, that civilization would linger past its last year unexplained.

For earlier periods, `tests/dataset.test.ts` lists heartlands that must never go dark
for more than 120 years. A gap there usually means a missing state, or a missing
province of one that exists: Rome once lacked Egypt, and the Mongols lacked Persia.
If a badge would sit on top of a more deserving neighbour, give the entry a `seat`.

### Colours

Nobody picks colours, and adding a civilization may shift others in its region.
`scripts/colors.ts` works out who is ever on the map with whom and who borders whom,
then assigns shades so that neighbours clearly differ, also with deuteranopia, while
each region keeps its own hue. `tests/colors.test.ts` holds it to that.

### Refreshing imagery

```bash
npm run media:find   # search Commons, filter to public domain -> media.proposed.json
npx tsx scripts/pin-media.ts   # curate -> media.pinned.json
npm run media:fetch  # download pinned files, crop to circular WebP
npm run data:build   # bake credits into the dataset
```

The find step is an **authoring aid only**. A valid public-domain licence says
nothing about whether the picture shows the right thing: real observed results
included a Madrid beer factory for al-Andalus and Italian prisoners of war for
Kanem-Bornu. `scripts/pin-media.ts` records rejections with their reasons, and never
touches what is already pinned; delete an entry to choose again.

## Key files

| File | Why it matters |
|---|---|
| `src/data/schema.ts` | The contract between authoring, build and runtime |
| `src/data/loader.ts` | Validation — semantic, not just structural |
| `src/core/lifecycle.ts` | When a civilization is drawn, versus when it lived |
| `src/geo/territory.ts` | Keyframe interpolation, holdings and opacity |
| `src/geo/scene.ts` | The per-frame picture shared by drawing, badges and picking |
| `src/geo/cameraRaster.ts` | Why panning is fast |
| `src/ui/mapControls.ts` | Pan, pinch, wheel, hover and tap in one place |
| `src/core/timescale.ts` | Piecewise year↔pixel mapping |
| `src/core/eventState.ts` | Event timing envelope and per-civ overrides |
| `src/geo/path2d.ts` | Why territories never use the implicit canvas path |
| `scripts/bake.ts` | Sources to dataset; shared by the build and the tests |
| `scripts/colors.ts` | Colours chosen by who shares the map |
| `data/civilizations/modern-states.ts` | The rule for which modern countries appear |
| `data/lands.ts` | Outlines shared by a colony and its successor |
| `data/geometry.ts` | `blob()` — constant vertex count, clockwise winding |
| `scripts/pin-media.ts` | The curation record for every image decision |
