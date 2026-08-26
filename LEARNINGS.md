# Learnings

Non-obvious things about this codebase, learned the hard way. Read before
touching geometry or rendering.

## d3-geo wants CLOCKWISE exterior rings

The GeoJSON spec (RFC 7946) says exterior rings wind counter-clockwise. **d3-geo
wants the opposite.** On a sphere there is no "outside" to a closed ring — both
sides are finite areas — so winding order is the *only* thing distinguishing
"this patch" from "the entire world except this patch".

Symptom: every territory fills the whole globe. It looks like a rendering or
opacity bug; it is a data bug, and it hits every polygon uniformly.

Detect it with `geoArea(polygon)`: a correct small territory is near 0, an
inverted one is near 4π (12.566). Guarded by a test in `tests/dataset.test.ts`.

## The canvas current path survives `save()`/`restore()`

`ctx.save()`/`ctx.restore()` save the *drawing state* (fills, transforms, clip)
but **not the current path**. Any helper that calls `beginPath()` silently
destroys its caller's path, and the caller's next `fill()`/`stroke()` then
operates on whatever the helper left behind.

This produced hatch lines striped across the entire map. The fix was structural:
everything draws through explicit `Path2D` objects (`MapProjection.toPath2D()`),
so each call names the geometry it means to draw. Prefer that over the implicit
path for anything non-trivial.

## `0` is a legal `requestAnimationFrame` timestamp

Using `0` as a "no previous frame" sentinel means the clock never leaves its
warm-up branch. In a real browser rAF timestamps start at page load and are
almost never exactly 0, so this ships fine and only fails under fake timers or a
very early first frame. Use `null`.

## Clamp the frame delta

Returning to a backgrounded tab yields a delta of many seconds. Unclamped, that
teleports centuries forward in one frame. `Clock` caps `dt` at 0.1 s. A test
covers this; do not "simplify" it away.

## A hidden tab gets zero animation frames

`document.visibilityState === 'hidden'` means rAF does not fire at all. When
testing playback through a headless or backgrounded browser, the clock will
appear frozen even though it is fine — front the tab, or read state from
`#scrubber`'s `aria-valuenow`, which updates synchronously on the clock
subscription rather than during render.

## A lon/lat blob cannot wrap the antimeridian

Coordinates get clamped to ±180 rather than wrapping, so a territory spanning
the date line is squashed flat against the map edge. Polynesia is the natural
victim. Centre such cultures on their core region and note the stylisation.
Russia legitimately touches 180°, so the test allows up to 2 clamped vertices.

## Commons licence metadata is trustworthy; Commons *subjects* are not

`extmetadata.License` is reliable and machine-filterable. What the picture
actually shows is not. Real results that passed a strict public-domain filter:

- a **Lego** moai for Rapa Nui
- a **Madrid beer factory** for al-Andalus
- **Italian prisoners of war making brooms** for Kanem-Bornu
- a **US Congressional Research Service report** for the Ghana Empire
- a **Qing-era** landscape for the Song dynasty (matched the painter's surname)

Automated search proposes; a human pins. Scanned books (`.djvu`, `.pdf`,
"Volume N", Internet Archive ids) are a large enough failure class to reject
mechanically. See `scripts/pin-media.ts`, which records every rejection reason.

Also: **public-domain status attaches to the photograph, not the artifact.** A
modern photo of the Great Sphinx is the photographer's copyright even though the
subject is 4,500 years old. Always check the file, never reason from the subject's age.

## Validate content semantically, not just structurally

An event whose actor is not alive in that year renders as *nothing at all* — no
error, no crash, just a missing animation nobody notices among 73 events. The
loader therefore rejects it as an authoring error. This caught three genuine
historical mistakes on first run (Kush/Egypt, Qin/Zhou, Talikota).

## Vite `base` and dev server paths

`base: '/civ-timeline/'` makes the dev server serve under that subpath too,
which breaks tooling that expects `/`. `npm run dev` sets `BASE_PATH=/`;
production sets it to the repo name. Getting this wrong 404s every asset on
Pages while working perfectly in dev.
