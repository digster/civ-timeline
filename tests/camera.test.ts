import { describe, it, expect } from 'vitest';
import { MapProjection, clampCamera, zoomAt } from '../src/geo/projection';

const viewport = { width: 1440, height: 804 };

describe('zoomAt', () => {
  /** REGRESSION: zooming always grew from the centre, pushing the target away. */
  it.each([[1234, 235, 1.9], [700, 400, 3], [900, 500, 0.7]])(
    'keeps the place under the pointer (%i, %i) still at factor %f', (x, y, factor) => {
      const before = new MapProjection();
      const camera = { scale: 2.5, x: -300, y: 120 };
      before.update(viewport, camera);
      const place = before.invert([x, y])!;

      const after = new MapProjection();
      after.update(viewport, zoomAt(camera, viewport, [x, y], factor));
      const [ax, ay] = after.project(place)!;
      expect(ax).toBeCloseTo(x, 3);
      expect(ay).toBeCloseTo(y, 3);
    });

  it('stops at the zoom limits without sliding sideways', () => {
    const max = { scale: 8, x: 500, y: -200 };
    expect(zoomAt(max, viewport, [100, 100], 4)).toEqual(max);
  });
});

describe('clampCamera', () => {
  it('frames the whole world exactly when zoomed right out', () => {
    expect(clampCamera({ scale: 0.4, x: 90, y: -50 }, viewport)).toEqual({ scale: 1, x: 0, y: 0 });
  });
});
