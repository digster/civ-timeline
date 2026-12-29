import { describe, it, expect } from 'vitest';
import { MapProjection } from '../src/geo/projection';
import { allCivilizations } from '../data/index';

describe('projectRings', () => {
  /** It is a shortcut round d3, so it has to land on the same pixels. */
  it('agrees with the projection for every authored vertex, at any camera', () => {
    const projection = new MapProjection();
    for (const camera of [{ scale: 1, x: 0, y: 0 }, { scale: 5.5, x: -800, y: 420 }]) {
      projection.update({ width: 1440, height: 804 }, camera);
      for (const { territory, holdings = [] } of allCivilizations) {
        for (const { rings } of [...territory, ...holdings.flatMap((h) => h.territory)]) {
          projection.projectRings(rings).forEach((points, r) => rings[r].forEach((lonLat, i) => {
            const [x, y] = projection.project(lonLat)!;
            if (Math.abs(points[2 * i] - x) > 0.01 || Math.abs(points[2 * i + 1] - y) > 0.01) {
              expect([points[2 * i], points[2 * i + 1]]).toEqual([x, y]);
            }
          }));
        }
      }
    }
  });
});
