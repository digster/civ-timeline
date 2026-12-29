import { describe, it, expect } from 'vitest';
import { buildRoute, type Point } from '../src/geo/route';
import { MapProjection } from '../src/geo/projection';

const projection = new MapProjection();
projection.update({ width: 1440, height: 804 }, { scale: 1, x: 0, y: 0 });

const length = (line: Point[]) =>
  line.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);

describe('buildRoute', () => {
  const lisbon: [number, number] = [-9.1, 38.7];
  const goa: [number, number] = [73.8, 15.5];

  it('runs from one place to the other', () => {
    const route = buildRoute(projection, lisbon, goa, 0.3)!;
    const [a, b] = [projection.project(lisbon)!, projection.project(goa)!];
    expect(route.at(0)).toEqual([expect.closeTo(a[0], 6), expect.closeTo(a[1], 6)]);
    expect(route.at(1)).toEqual([expect.closeTo(b[0], 6), expect.closeTo(b[1], 6)]);
    expect(route.lines(1)).toHaveLength(1);
  });

  it('draws only the part travelled so far', () => {
    const route = buildRoute(projection, lisbon, goa, 0.16)!;
    const half = route.lines(0.5)[0];
    expect(half.at(-1)).toEqual(route.at(0.5));
    expect(length(half)).toBeLessThan(length(route.lines(1)[0]));
  });

  /** REGRESSION: Tahiti to New Zealand was drawn the long way round the world. */
  it('takes the short way across the date line, leaving one edge and entering the other', () => {
    const tahiti: [number, number] = [-150, -17];
    const newZealand: [number, number] = [175, -40];
    const route = buildRoute(projection, tahiti, newZealand, 0.3)!;

    const lines = route.lines(1);
    expect(lines).toHaveLength(2);
    expect(lines.reduce((sum, l) => sum + length(l), 0)).toBeLessThan(400);
    for (let t = 0; t <= 1; t += 0.05) {
      const [x] = route.at(t);
      expect(x < 300 || x > 1140, `x=${x.toFixed(0)} at t=${t.toFixed(2)}`).toBe(true);
    }
  });
});
