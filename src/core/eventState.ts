/**
 * Turns the event list into per-frame animation state.
 *
 * Kept free of canvas and DOM so the choreography rules are unit-testable.
 *
 * TIMING MODEL: an event begins at its true historical `year` and plays forward
 * over `visualDuration` timeline-years. That duration is a *presentation*
 * value — a year of playback lasts a few frames, so a battle would come and go
 * unseen — and is inflated purely for legibility. The true year is what the event
 * chip reports, so nothing false is asserted about the history.
 */
import type { CivEvent } from '../data/schema';
import { CONQUEST_HOLD, exitProgress, smoothstep } from '../geo/territory';
import type { MappedCivilization } from './lifecycle';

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

  /**
   * All events whose animation window contains `year`, from the true year itself
   * even though the marks are still fading in: the event chip must already be
   * showing when a viewer lands exactly on the date.
   */
  activeAt(year: number): ActiveEvent[] {
    const out: ActiveEvent[] = [];
    // Events can only be active if they started within maxDuration years back.
    const lowerBound = year - this.maxDuration;

    for (const event of this.sorted) {
      if (event.year > year) break;          // sorted: nothing later can be active
      if (event.year < lowerBound) continue; // started too long ago
      const t = (year - event.year) / event.visualDuration;
      if (t < 0 || t >= 1) continue;
      out.push({ event, t, intensity: envelope(t) });
    }
    return out;
  }

  get all(): readonly CivEvent[] { return this.sorted; }
}

/**
 * The events to keep when only major civilizations are shown: those in which at
 * least one took part. The other side may be hidden, but a great power's wars are
 * part of its story, and without the event that ended it, it would linger on the
 * map past its last year for no visible reason.
 */
export function eventsOfMajor(
  events: readonly CivEvent[], isMajor: (civId: string) => boolean,
): CivEvent[] {
  return events.filter((e) => e.actors.some(isMajor));
}

/** Per-civilization visual changes contributed by the active events. */
export interface CivOverride {
  /** Colour to blend the base fill toward (a conquest bleeding in). */
  colorMix?: { color: string; t: number };
  /** Extra opacity multiplier (a collapse fading out). */
  alphaScale?: number;
  /** How hard the frontier trembles, 0-1 (a war). */
  shake?: number;
  /** Strength of a diagonal hatch over the fill, 0-1 (a conversion). */
  hatch?: number;
}

/**
 * Screen offset of a trembling frontier. Driven by the year, so it moves with
 * playback and rests when paused. Two unrelated frequencies keep it from looking
 * like a circle, both slow enough to read as motion rather than flicker.
 */
export function tremble(year: number, amount: number): [number, number] {
  if (amount === 0) return [0, 0];
  return [Math.sin(year * 1.3) * 1.6 * amount, Math.cos(year * 0.9) * 1.6 * amount];
}

/**
 * Fold active events into per-civilization visual overrides for the territory
 * layer. Multiple events can touch one civilization in the same frame (a
 * civilization can be conquered while collapsing), so effects compose.
 */
export function buildOverrides(
  active: ActiveEvent[],
  civOf: (civId: string) => MappedCivilization | undefined,
  year: number,
  /** Leave out effects that move, for viewers who prefer less motion. */
  still = false,
): Map<string, CivOverride> {
  const map = new Map<string, CivOverride>();
  const get = (id: string): CivOverride => {
    let o = map.get(id);
    if (!o) { o = {}; map.set(id, o); }
    return o;
  };

  for (const { event, intensity } of active) {
    switch (event.type) {
      case 'conquest': {
        // The loser's land bleeds toward the victor's colour. It stays that way
        // if this was the end, and recovers if the loser survived, so the
        // colour never snaps back when the event finishes.
        const [victor, loser] = event.actors;
        const color = civOf(victor)?.color;
        const exit = civOf(loser)?.lifecycle.exit;
        if (!color) break;
        const t = exit?.eventId === event.id
          ? smoothstep(exitProgress(exit, year) / CONQUEST_HOLD)
          : intensity * 0.85;
        get(loser).colorMix = { color, t };
        break;
      }
      case 'war': {
        // Both sides' frontiers tremble, as hard as the fiercest war they are in.
        if (still) break;
        for (const id of event.actors) {
          const o = get(id);
          o.shake = Math.max(o.shake ?? 0, intensity);
        }
        break;
      }
      case 'collapse': {
        const [subject] = event.actors;
        // A final collapse already fades through the lifecycle; dimming it here
        // as well would hide it early. This is for the ones that recovered.
        if (civOf(subject)?.lifecycle.exit?.eventId === event.id) break;
        const o = get(subject);
        o.alphaScale = Math.min(o.alphaScale ?? 1, 1 - intensity * 0.6);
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
