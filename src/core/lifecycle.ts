/**
 * How long each civilization is DRAWN, as opposed to how long it lived.
 *
 * The two differ because event animations play forward from their true year (see
 * core/eventState.ts). The Aztec Empire ends in 1521, the very year its conquest
 * starts animating. Taking the lifespan literally removes the subject from the
 * map before the first frame of its own downfall, which is how most conquests
 * and collapses once came to draw nothing at all.
 *
 * So a civilization finished off by an event gets an `exit`: it stays at full
 * strength until the event, then fades over the event's animation. The legend
 * and the inspector keep reporting the true dates.
 *
 * The other special case is the edge of the timeline. Reaching 2025 is not an
 * ending, and existing in 3500 BCE is not a beginning, so neither one fades.
 *
 * Everything here is derived once at load; nothing is authored or baked.
 */
import type { CivEvent, Civilization, Dataset } from '../data/schema';
import { TimeScale, yearsOnScreen } from './timescale';

/** The most years a fallen civilization may linger on the map past its end. */
export const AFTERLIFE = 60;

/**
 * Seconds of playback a civilization takes to appear and to fade away. Not
 * years: sixty of those are a blink in the Bronze Age and most of a lifetime for
 * a country founded in 1960.
 */
const FADE_IN_SECONDS = 1.5;
const FADE_OUT_SECONDS = 2;

const scale = new TimeScale();

/** The event that finished a civilization, and the years over which it fades. */
export interface Exit {
  eventId: string;
  cause: 'conquest' | 'collapse';
  from: number;
  to: number;
}

export interface Lifecycle {
  /** First and last year anything is drawn. */
  visibleFrom: number;
  visibleTo: number;
  /** Years to appear; 0 if it is already established as the timeline opens. */
  fadeIn: number;
  /** Years to fade before its end; 0 if it is still here as the timeline closes. */
  fadeOut: number;
  exit: Exit | null;
}

/** A civilization with its derived lifecycle, as used everywhere at runtime. */
export interface MappedCivilization extends Civilization {
  lifecycle: Lifecycle;
}

/** The civilization an event brings low, if it is that kind of event. */
function subjectOf(event: CivEvent): string | undefined {
  if (event.type === 'conquest') return event.actors[1];
  if (event.type === 'collapse') return event.actors[0];
  return undefined;
}

export function deriveLifecycle(
  civ: Civilization, events: readonly CivEvent[], timeline: Dataset['timeline'],
): Lifecycle {
  // An event is an ending only if the civilization does not outlive its
  // animation. Sumer survives Akkad by four centuries, so that one is a setback.
  let exit: Exit | null = null;
  for (const e of events) {
    if (subjectOf(e) !== civ.id) continue;
    const plays = e.year + e.visualDuration;
    if (e.year > civ.end || plays < civ.end) continue;
    if (exit && exit.from >= e.year) continue;
    exit = {
      eventId: e.id,
      cause: e.type as Exit['cause'],
      from: e.year,
      to: Math.min(plays, civ.end + AFTERLIFE),
    };
  }

  // Something that lasted only a moment must not still be appearing when it is
  // already leaving, so neither fade takes more than half its life.
  const half = (civ.end - civ.start) / 2;
  return {
    visibleFrom: civ.start,
    visibleTo: exit ? exit.to : civ.end,
    fadeIn: civ.start <= timeline.start
      ? 0
      : Math.min(half, yearsOnScreen(scale, civ.start, FADE_IN_SECONDS)),
    fadeOut: civ.end >= timeline.end
      ? 0
      : Math.min(half, -yearsOnScreen(scale, civ.end, -FADE_OUT_SECONDS)),
    exit,
  };
}
