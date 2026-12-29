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

/** The most years a fallen civilization may linger on the map past its end. */
export const AFTERLIFE = 60;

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
  /** False when the civilization is already established as the timeline opens. */
  fadesIn: boolean;
  /** True when the civilization still exists at the end of the timeline. */
  ongoing: boolean;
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

  return {
    visibleFrom: civ.start,
    visibleTo: exit ? exit.to : civ.end,
    fadesIn: civ.start > timeline.start,
    ongoing: !exit && civ.end >= timeline.end,
    exit,
  };
}
