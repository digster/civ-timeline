# Prompts

## 2026-08-25 — Initial project request

- i want to learn about all the recorded civilizations of the world till now through html animation.
- it should be shown with a world map background, a timeline at the bottom, along with a play/pause button and a draggable seek mark on the timeline.
- the areas occupied by the civilizations should be clearly shown on the map, if there are multiple civilizations at the same time, all of them should be shown.
- the civilizations attacking each other, capturing, converting, relocating, declining through time etc should be shown by animations accordingly.
- use representative images to show the civilizations.
- the civilization and timeline data should be baked into some data format and our animation page should parse it.
- on playing, the animation should start from the start of our timeline to the end and we can use our controls as well.
- also, we will be hosting this site as static GitHub pages, so make sure it does not require a server to run.

Clarifications given:
- Dataset scope: ~80 civilizations, broad coverage.
- Imagery: public-domain Wikimedia Commons photos where possible, falling back to original SVG emblems.
- Setup: Vite + TypeScript + Vitest.
- Style: dark cartographic.

## 2026-08-25 — Implement the plan

Implemented in full: scaffold, basemap, dataset (110 civilizations / 73 events),
territory morphing, event choreography, timeline UI, media pipeline, tests,
docs, and the GitHub Pages workflow.

## 2026-12-29 — Improvement analysis

- do an in-depth analysis for any improvements.

## 2026-12-29 — Implement the analysis findings

- work on everything one after the other.

## 2026-12-29 — Finish the open items

- work on the things in still open. (The thin map after 1900, and similar colours on civilizations that share the map.)

## 2026-12-29 — Judge the remaining blanks

- see if there is anything worth solving for from the still blank section. (Countries below the threshold, Germany 1806–1871, emblems instead of photos.)

## 2026-12-29 — Work on what is left

- work on the things from what's left. (Norway, Finland, Peru and Chile blank today; the medieval Balkans; Europe a cluster of dots around 1500, above all on a phone; the 50-row list on a short screen; playback on a low-end phone.)

## 2026-12-29 — Filter for major civilizations

- Also add a filter to not show the non major civilizations.
