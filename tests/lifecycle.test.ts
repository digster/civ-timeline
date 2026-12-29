/**
 * How long a civilization stays drawable, which is NOT the same as how long it
 * lived: see src/core/lifecycle.ts.
 */
import { describe, it, expect } from 'vitest';
import { deriveLifecycle, AFTERLIFE } from '../src/core/lifecycle';
import { anchorAt, lifecycleAlpha } from '../src/geo/territory';
import { ActiveIndex } from '../src/data/loader';
import type { CivEvent } from '../src/data/schema';
import { makeCiv, mapped, TIMELINE } from './fixtures';

const event = (over: Partial<CivEvent>): CivEvent => ({
  id: 'e', year: 0, type: 'collapse', visualDuration: 60, actors: ['test'], label: 'x', ...over,
});

describe('deriveLifecycle', () => {
  it('ends with the event that finished the civilization', () => {
    const fall = event({ id: 'fall', type: 'conquest', actors: ['victor', 'test'], year: 0 });
    const life = deriveLifecycle(makeCiv({ end: 0 }), [fall], TIMELINE);
    expect(life.exit).toMatchObject({ eventId: 'fall', cause: 'conquest', from: 0, to: 60 });
    expect(life.visibleTo).toBe(60);
  });

  it('caps how long a fallen civilization lingers on the map', () => {
    const slow = event({ visualDuration: 300, year: 0 });
    expect(deriveLifecycle(makeCiv({ end: 0 }), [slow], TIMELINE).visibleTo).toBe(AFTERLIFE);
  });

  it('ignores a defeat the civilization survived', () => {
    const setback = event({ year: -900 });
    expect(deriveLifecycle(makeCiv({ start: -1000, end: 0 }), [setback], TIMELINE).exit).toBeNull();
  });

  it('ignores events where the civilization is the victor', () => {
    const win = event({ type: 'conquest', actors: ['test', 'loser'], year: 0 });
    expect(deriveLifecycle(makeCiv({ end: 0 }), [win], TIMELINE).exit).toBeNull();
  });

  it('marks civilizations that reach the edges of the timeline as open-ended', () => {
    const life = deriveLifecycle(makeCiv({ start: TIMELINE.start, end: TIMELINE.end }), [], TIMELINE);
    expect(life).toMatchObject({ fadeIn: 0, fadeOut: 0, exit: null });
  });

  /** Else a country founded in 1960 would still be fading in today. */
  it('fades in the same time on screen, so in fewer years where playback is slower', () => {
    const ancient = deriveLifecycle(makeCiv({ start: -3000, end: -2000 }), [], TIMELINE);
    const modern = deriveLifecycle(makeCiv({ start: 1960, end: 2025 }), [], TIMELINE);
    expect(ancient.fadeIn).toBeGreaterThan(50);
    expect(modern.fadeIn).toBeLessThan(15);
  });
});

describe('lifecycleAlpha with derived lifecycles', () => {
  /** REGRESSION: living peoples faded to nothing as the timeline reached today. */
  it('keeps a living civilization fully visible at the end of the timeline', () => {
    const living = mapped(makeCiv({ start: 1300, end: TIMELINE.end }));
    expect(lifecycleAlpha(living, TIMELINE.end)).toBe(1);
    expect(lifecycleAlpha(living, TIMELINE.end - 40)).toBe(1);
  });

  it('shows civilizations older than the timeline from its first frame', () => {
    const ancient = mapped(makeCiv({ start: TIMELINE.start, end: 0 }));
    expect(lifecycleAlpha(ancient, TIMELINE.start)).toBe(1);
  });

  /** REGRESSION: the loser was already gone when its conquest began to play. */
  it('holds a conquered civilization at full strength until the blow lands', () => {
    const c = mapped(makeCiv({ end: 0 }), [event({ type: 'conquest', actors: ['v', 'test'], year: 0 })]);
    expect(lifecycleAlpha(c, -10)).toBe(1);
    expect(lifecycleAlpha(c, 0)).toBe(1);
    expect(lifecycleAlpha(c, 20)).toBeGreaterThan(0.9);
    expect(lifecycleAlpha(c, 60)).toBeCloseTo(0, 6);
    expect(lifecycleAlpha(c, 61)).toBe(0);
  });

  it('fades a collapsing civilization steadily through its event', () => {
    const c = mapped(makeCiv({ end: 0 }), [event({ year: 0 })]);
    expect(lifecycleAlpha(c, 30)).toBeCloseTo(0.5, 6);
    expect(lifecycleAlpha(c, 45)).toBeLessThan(lifecycleAlpha(c, 15));
  });
});

describe('anchorAt', () => {
  it('stays at the last known position after a civilization is gone', () => {
    const c = mapped(makeCiv({ end: 0 }));
    expect(anchorAt(c, 500)).toEqual(anchorAt(c, 0));
  });
});

describe('ActiveIndex', () => {
  const c = mapped(makeCiv({ start: -1000, end: 0 }), [event({ year: 0 })]);

  it('lists the living by true dates and the visible by display dates', () => {
    const living = new ActiveIndex([c]);
    const visible = new ActiveIndex([c], (x) => [x.lifecycle.visibleFrom, x.lifecycle.visibleTo]);
    expect(living.at(30)).toEqual([]);
    expect(visible.at(30)).toEqual([c]);
    expect(visible.at(61)).toEqual([]);
  });
});
