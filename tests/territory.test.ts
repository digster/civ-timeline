import { describe, it, expect } from 'vitest';
import {
  bracket, isMorphable, lerpRings, shapesAt, lifecycleAlpha, centroid, smoothstep,
} from '../src/geo/territory';
import type { Civilization, Keyframe } from '../src/data/schema';

const square = (s: number): Keyframe['rings'] => [[[-s, -s], [s, -s], [s, s], [-s, s]]];

function civ(over: Partial<Civilization> = {}): Civilization {
  return {
    id: 'test', name: 'Test', region: 'europe',
    start: -1000, end: 0, color: '#fff',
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

describe('bracket', () => {
  const frames: Keyframe[] = [
    { year: -1000, rings: square(1) },
    { year: -500, rings: square(2) },
    { year: 0, rings: square(3) },
  ];

  it('clamps before the first keyframe', () => {
    expect(bracket(frames, -9999)).toEqual({ a: 0, b: 0, t: 0 });
  });

  it('clamps after the last keyframe', () => {
    expect(bracket(frames, 9999)).toEqual({ a: 2, b: 2, t: 0 });
  });

  it('returns a degenerate pair exactly on the first/last keyframe', () => {
    expect(bracket(frames, -1000)).toEqual({ a: 0, b: 0, t: 0 });
    expect(bracket(frames, 0)).toEqual({ a: 2, b: 2, t: 0 });
  });

  it('brackets a year between keyframes with the right t', () => {
    expect(bracket(frames, -750)).toEqual({ a: 0, b: 1, t: 0.5 });
    expect(bracket(frames, -250)).toEqual({ a: 1, b: 2, t: 0.5 });
  });

  it('lands t=0 exactly on an interior keyframe', () => {
    expect(bracket(frames, -500)).toEqual({ a: 1, b: 2, t: 0 });
  });

  it('throws on an empty keyframe list', () => {
    expect(() => bracket([], 0)).toThrow(/no keyframes/);
  });
});

describe('isMorphable', () => {
  it('accepts structurally identical keyframes', () => {
    expect(isMorphable({ year: 0, rings: square(1) }, { year: 1, rings: square(2) })).toBe(true);
  });

  it('rejects differing ring counts', () => {
    const two = { year: 1, rings: [...square(1), ...square(2)] };
    expect(isMorphable({ year: 0, rings: square(1) }, two)).toBe(false);
  });

  it('rejects differing vertex counts within a ring', () => {
    const tri = { year: 1, rings: [[[0, 0], [1, 0], [0, 1]]] as Keyframe['rings'] };
    expect(isMorphable({ year: 0, rings: square(1) }, tri)).toBe(false);
  });
});

describe('lerpRings', () => {
  it('returns the start shape at t=0 and the end shape at t=1', () => {
    expect(lerpRings(square(1), square(3), 0)).toEqual(square(1));
    expect(lerpRings(square(1), square(3), 1)).toEqual(square(3));
  });

  it('interpolates point-for-point at the midpoint', () => {
    expect(lerpRings(square(1), square(3), 0.5)).toEqual(square(2));
  });
});

describe('lifecycleAlpha', () => {
  it('is zero outside the lifespan', () => {
    const c = civ();
    expect(lifecycleAlpha(c, -1001)).toBe(0);
    expect(lifecycleAlpha(c, 1)).toBe(0);
  });

  it('is fully opaque in the middle of a long life', () => {
    expect(lifecycleAlpha(civ(), -500)).toBeCloseTo(1, 6);
  });

  it('fades in from a visible floor at birth, and out to nothing at death', () => {
    const c = civ();
    // Visible immediately on its first year, so the map is never blank.
    expect(lifecycleAlpha(c, -1000)).toBeGreaterThan(0.1);
    expect(lifecycleAlpha(c, -1000)).toBeLessThan(0.3);
    // Then rises.
    expect(lifecycleAlpha(c, -970)).toBeGreaterThan(lifecycleAlpha(c, -1000));
    expect(lifecycleAlpha(c, -970)).toBeLessThan(1);
    // But death still reaches zero -- the floor applies only to the rising edge.
    expect(lifecycleAlpha(c, 0)).toBeCloseTo(0, 6);
  });

  it('never exceeds 1 for a civilization shorter than the fade windows', () => {
    // Rashidun-scale polity: 30 years, shorter than BIRTH_FADE + DEATH_FADE.
    const brief = civ({
      start: 632, end: 661,
      territory: [{ year: 632, rings: square(1) }],
    });
    for (let y = 632; y <= 661; y++) {
      const a = lifecycleAlpha(brief, y);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThanOrEqual(1);
    }
    // It should still become clearly visible at its peak.
    expect(lifecycleAlpha(brief, 646)).toBeGreaterThan(0.5);
  });
});

describe('shapesAt', () => {
  it('returns nothing outside the lifespan', () => {
    expect(shapesAt(civ(), -2000)).toEqual([]);
  });

  it('returns a single morphed shape when keyframes match structurally', () => {
    const shapes = shapesAt(civ(), -750);
    expect(shapes).toHaveLength(1);
    expect(shapes[0].scale).toBe(1);
  });

  it('cross-dissolves two shapes when topology changes', () => {
    // An empire fragmenting: one ring becomes two.
    const c = civ({
      territory: [
        { year: -1000, rings: square(3) },
        { year: 0, rings: [...square(1), [[5, 5], [6, 5], [6, 6], [5, 6]]] },
      ],
    });
    const shapes = shapesAt(c, -500);
    expect(shapes).toHaveLength(2);
    // Alphas of the pair sum to the civilization's lifecycle alpha.
    const total = shapes[0].alpha + shapes[1].alpha;
    expect(total).toBeCloseTo(lifecycleAlpha(c, -500), 6);
  });
});

describe('centroid', () => {
  it('finds the centre of a symmetric ring', () => {
    expect(centroid(square(4))).toEqual([0, 0]);
  });

  it('returns the origin for an empty ring set', () => {
    expect(centroid([])).toEqual([0, 0]);
  });
});

describe('smoothstep', () => {
  it('clamps and eases', () => {
    expect(smoothstep(-1)).toBe(0);
    expect(smoothstep(2)).toBe(1);
    expect(smoothstep(0.5)).toBeCloseTo(0.5, 6);
  });
});
