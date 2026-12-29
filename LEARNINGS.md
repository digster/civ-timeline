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

The search itself has traps too:

- **Results come back keyed by page id.** Sort by `index`, or the "first" result is
  the oldest upload. This caused many of the wrong subjects above.
- **A busy server says 200 OK** with an `error` in the body and no results. Unchecked,
  that reads as "no such picture" and quietly loses dozens.
- **When search is overloaded, browse instead.** `generator=categorymembers` and exact
  `titles=` lookups do not touch the search cluster and find better pictures.
- **Read where a title redirects.** "Portrait of Saladin" led to a page from a book on
  water clocks, and a Kenyan-looking Maasai shield was from Tanzania.

Also: **public-domain status attaches to the photograph, not the artifact.** A
modern photo of the Great Sphinx is the photographer's copyright even though the
subject is 4,500 years old. Always check the file, never reason from the subject's age.

## Validate content semantically, not just structurally

An event whose actor is not alive in that year renders as *nothing at all* — no
error, no crash, just a missing animation nobody notices among 73 events. The
loader therefore rejects it as an authoring error. This caught three genuine
historical mistakes on first run (Kush/Egypt, Qin/Zhou, Talikota).

**But check the whole animation, not its first instant.** The original rule only
looked at the event's own year, and passed while 28 of the 73 events drew nothing:
the loser of a conquest usually ends in that very year, so it was gone by the
second frame. The same blind spot hid living peoples fading out by 2025.

## `isPointInPath` transforms the path but not the point

On a canvas scaled for a high-density display, `ctx.isPointInPath(path, x, y)`
runs `path` through the current transform and compares it with raw device pixels.
With CSS-pixel coordinates nothing is ever hit at a ratio of 2, while everything
works at 1. Tests that only run at 1 cannot see it: use `deviceScaleFactor: 2`.

## A Polygon's second ring is a hole

Passing several territories as rings of one GeoJSON `Polygon` makes the later ones
holes in the first. Use one polygon per land (`toGeometry()`), and a nonzero fill
so overlapping parts merge instead of cancelling out.

## Pacing has to match the axis

The axis gives each segment a fixed share of the track. Playback in years per
second ignores that and races through crowded centuries. Anything measured in years
but meant for the eye (playback, event length) should be authored in seconds or
track and converted.

## Seed a tremor from time, never from a large constant

The war shake used `sin(intensity * year * 12)`. With years in the thousands the
phase leapt by hundreds of radians per frame while intensity changed, and stood
still when it did not.

## Vite `base` and dev server paths

`base: '/civ-timeline/'` makes the dev server serve under that subpath too,
which breaks tooling that expects `/`. `npm run dev` sets `BASE_PATH=/`;
production sets it to the repo name. Getting this wrong 404s every asset on
Pages while working perfectly in dev.

## Colours by index are colours by luck

Fanning hues out by position in a list looks distinct in the list and says nothing
about the map, where the ones that matter are neighbours in space and time. Tang
China and Japan came out 0.007 apart in OKLab, a third of what is noticeable. If
things must be told apart, optimise for the pairs that actually meet, and measure it.

## A build that is checked in must not depend on the last digit

CI compares the committed dataset with a fresh bake. Any search or sort in the bake
needs a margin on its comparisons, or a cosine that differs in its last digit between
a Mac and Linux can flip a tie and fail the check.

## Look for blanks by measuring, not by reading the list

A list of 146 civilizations looks complete. Asking instead "is anyone drawn at Delhi,
year by year?" showed it empty from 550 to 1225, and Rome from 1075 to 1875. When
judging coverage, sample the output at places that matter; the missing entries are by
definition not in the list you are reading.

## Tap like a finger when testing touch

Playwright's `touchscreen.tap()` lifts within a millisecond, before the app has drawn a
single frame. A real finger rests for 50 to 100 ms, so the app gets to react to the
touch before the tap. Tapping a crowd worked in most test runs and would have failed
for every real person: `pointerenter` fires for touch as well, the dot under the finger
took the focus and grew, and the tap then counted as squarely on it. Use `fingerTap()`
in `tests/e2e/app.spec.ts`, and ignore hover when `pointerType` is `touch`.

The lucky passes were the only warning. A test that fails one time in four is
reporting something; find out what before adding a longer wait.

## Wait for a frame before waiting for animations

The app draws on the next frame after input. `document.getAnimations()` asked straight
after a key press is empty, not because everything has settled but because nothing has
begun. `settled()` in the browser tests waits two frames first.

## An IntersectionObserver may deliver several entries for one element

`([entry]) => ...` reads the oldest. It works until the main thread is busy enough for
two changes to queue up, and then sticks on stale news. Read the last entry.
