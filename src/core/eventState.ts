/**
 * Turns the event list into per-frame animation state.
 *
 * Kept free of canvas and DOM so the choreography rules are unit-testable.
 *
 * TIMING MODEL: an event begins at its true historical `year` and plays forward
 * over `visualDuration` timeline-years. That duration is a *presentation*
 * value — at ~43ms per year of playback a battle would be a single invisible
 * frame — so it is inflated purely for legibility. The true year is what the
 * inspector reports, so nothing false is asserted about the history.
 */
import type { CivEvent } from '../data/schema';
import { smoothstep } from '../geo/territory';

export interface ActiveEvent {
  event: CivEvent;
  /** Progress through the animation, 0-1. */
  t: number;
  /** Envelope opacity: rises in, holds, falls out. */
  intensity: number;
}

/** Rise/fall fraction of the event duration spent fading in and out. */
const ATTACK = 0.22;
const RELEASE = 0.3;

/**
 * Envelope shape for an event: fade in over the first `ATTACK` of its span,
 * hold, then fade out over the final `RELEASE`.
 */
export function envelope(t: number): number {
  if (t <= 0 || t >= 1) return 0;
  if (t < ATTACK) return smoothstep(t / ATTACK);
  if (t > 1 - RELEASE) return smoothstep((1 - t) / RELEASE);
  return 1;
}

/**
 * Index events by year for cheap per-frame lookup.
 * Events are sorted once at load; each frame we walk only the slice whose
 * animation window covers the current year.
 */
export class EventIndex {
  private sorted: CivEvent[];
  private maxDuration: number;

  constructor(events: CivEvent[]) {
    this.sorted = [...events].sort((a, b) => a.year - b.year);
    this.maxDuration = events.reduce((m, e) => Math.max(m, e.visualDuration), 0);
  }

  /** All events whose animation window contains `year`. */
  activeAt(year: number): ActiveEvent[] {
    const out: ActiveEvent[] = [];
    // Events can only be active if they started within maxDuration years back.
    const lowerBound = year - this.maxDuration;

    for (const event of this.sorted) {
      if (event.year > year) break;          // sorted: nothing later can be active
      if (event.year < lowerBound) continue; // started too long ago
      const t = (year - event.year) / event.visualDuration;
      if (t < 0 || t >= 1) continue;
      const intensity = envelope(t);
      if (intensity <= 0) continue;
      out.push({ event, t, intensity });
    }
    return out;
  }

  get all(): readonly CivEvent[] { return this.sorted; }
}

export interface CivOverride {
  colorMix?: { color: string; t: number };
  alphaScale?: number;
  shake?: number;
  hatch?: number;
}

/**
 * Fold active events into per-civilization visual overrides for the territory
 * layer. Multiple events can touch one civilization in the same frame (a
 * civilization can be conquered while collapsing), so effects compose.
 */
export function buildOverrides(
  active: ActiveEvent[],
  colorOf: (civId: string) => string | undefined,
): Map<string, CivOverride> {
  const map = new Map<string, CivOverride>();
  const get = (id: string): CivOverride => {
    let o = map.get(id);
    if (!o) { o = {}; map.set(id, o); }
    return o;
  };

  for (const { event, t, intensity } of active) {
    switch (event.type) {
      case 'conquest': {
        // The loser's land bleeds toward the victor's colour.
        const [victor, loser] = event.actors;
        if (!victor || !loser) break;
        const color = colorOf(victor);
        if (color) get(loser).colorMix = { color, t: smoothstep(t) };
        break;
      }
      case 'war': {
        // Both sides' frontiers tremble; `shake` doubles as a phase seed.
        for (const id of event.actors) {
          const o = get(id);
          o.shake = (o.shake ?? 0) + intensity * (event.year + 1);
        }
        break;
      }
      case 'collapse': {
        const [subject] = event.actors;
        if (!subject) break;
        const o = get(subject);
        // Accelerating fade, so the end of an empire visibly gives way.
        o.alphaScale = Math.min(o.alphaScale ?? 1, 1 - smoothstep(t) * 0.75);
        break;
      }
      case 'conversion': {
        // Everyone downstream of the source gets hatched.
        for (const id of event.actors.slice(1)) {
          const o = get(id);
          o.hatch = Math.max(o.hatch ?? 0, intensity);
        }
        break;
      }
      // `founding` and `migration` draw their own marks but do not restyle land.
      default:
        break;
    }
  }
  return map;
}
