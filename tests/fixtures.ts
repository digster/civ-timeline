/** Shared builders for tests that need a civilization without real content. */
import { deriveLifecycle, type MappedCivilization } from '../src/core/lifecycle';
import type { CivEvent, Civilization, Keyframe } from '../src/data/schema';

export const TIMELINE = { start: -3500, end: 2025 };

/** An axis-aligned square ring set of half-width `s`, centred on the origin. */
export const square = (s: number): Keyframe['rings'] => [[[-s, -s], [s, -s], [s, s], [-s, s]]];

export function makeCiv(over: Partial<Civilization> = {}): Civilization {
  return {
    id: 'test', name: 'Test', region: 'europe',
    start: -1000, end: 0, color: '#ffffff',
    media: { kind: 'emblem', src: 'x.svg' },
    summary: 'x',
    territory: [
      { year: -1000, rings: square(1) },
      { year: -500, rings: square(3) },
      { year: 0, rings: square(2) },
    ],
    ...over,
  };
}

/** Attach the derived lifecycle, as the loader does. */
export function mapped(civ: Civilization, events: CivEvent[] = []): MappedCivilization {
  return { ...civ, lifecycle: deriveLifecycle(civ, events, TIMELINE) };
}
