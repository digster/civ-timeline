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
the type checker catches mistakes across 110 civilizations before they ship;
baking to JSON means the browser parses one static file with no build-time
coupling. The same validator (`src/data/loader.ts`) runs in both places, so a
content error fails the build rather than the page.

## Runtime data flow

```
Clock (rAF)  --year-->  render()
                          |-- ActiveIndex.at(year)      which civs exist now
                          |-- EventIndex.activeAt(year) which events animate now
                          |-- buildOverrides()          events -> per-civ visual state
                          |-- shapesAt(civ, year)       keyframes -> drawable rings
                          v
                    canvas layers + DOM overlay
```

`render()` is driven by the Clock's subscription, **not** its own animation
frame loop. While paused nothing redraws, which matters because most viewers
spend most of their time parked on a year reading.

## Layers, and why they are split

| Layer | Tech | Redraws |
|---|---|---|
| Basemap | canvas, cached offscreen bitmap | only when the camera moves |
| Territories | canvas | every frame |
| Event FX | canvas | every frame |
| Emblems, labels, panels | **DOM** | only on change |

Canvas handles dozens of filled polygons per frame. DOM handles the badges,
because text layout, ellipsis, hover hit-testing and screen-reader access are
free there and painful on canvas — and only ~10–25 badges exist at once.

The basemap is ~10k coastline vertices; re-running `geoPath` over it at 60fps
would dominate the frame budget for a picture that only changes when you zoom.
So it renders once into an offscreen canvas keyed by viewport+camera and is
blitted thereafter (`src/geo/basemap.ts`).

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

### 2. Event duration is a presentation value, not history

The timeline spans 5,525 years in ~3.7 minutes of playback: one year is ~43 ms.
A battle rendered at its true duration would be a single invisible frame. So
every event carries `visualDuration` (typically 30–300 timeline-years) purely so
it can be seen. The inspector and event chip always show the **true** year, so
nothing false is asserted. See `src/core/eventState.ts`.

### 3. The timeline axis is piecewise, not linear

A linear axis gives the sparse Bronze Age the same 45% of the track as the
crowded last millennium. `src/core/timescale.ts` splits the axis into four
segments, each allocated a fixed *fraction of the track* regardless of how many
years it contains. The mapping stays monotonic and exactly invertible, so
scrubbing remains frame-accurate.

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
- **A lon/lat blob cannot wrap the antimeridian** — it gets clamped flat against
  the map edge. Guarded by a test; Russia legitimately touches 180°.
- **Frame delta must be clamped** (0.1 s) or returning to a backgrounded tab
  teleports centuries forward in one frame.

## Developer workflows

```bash
npm install
npm run data:all     # basemap + emblems + dataset  (run once after clone)
npm run dev          # http://localhost:5173, served from / via BASE_PATH=/
npm test             # vitest: logic + dataset integrity
npm run test:e2e     # playwright: real browser, canvas pixel sampling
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

The validator rejects events whose actors are not alive in that year. This is
deliberate: such an event renders as *nothing at all*, which is invisible among
73 events, so it is treated as an authoring error rather than a silent no-op.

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
Kanem-Bornu. `scripts/pin-media.ts` records every rejection with its reason.

## Key files

| File | Why it matters |
|---|---|
| `src/data/schema.ts` | The contract between authoring, build and runtime |
| `src/data/loader.ts` | Validation — semantic, not just structural |
| `src/geo/territory.ts` | Keyframe interpolation and lifecycle opacity |
| `src/core/timescale.ts` | Piecewise year↔pixel mapping |
| `src/core/eventState.ts` | Event timing envelope and per-civ overrides |
| `src/geo/path2d.ts` | Why nothing uses the implicit canvas path |
| `data/geometry.ts` | `blob()` — constant vertex count, clockwise winding |
| `scripts/pin-media.ts` | The curation record for every image decision |
