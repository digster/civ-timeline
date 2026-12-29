import { describe, it, expect } from 'vitest';
import { between } from '../src/geo/flight';
import { MAX_ZOOM, MapProjection, clampCamera, fitCamera, zoomAt } from '../src/geo/projection';
import type { LonLat } from '../src/data/schema';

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

describe('fitCamera', () => {
  const at = (camera: { scale: number; x: number; y: number }, places: LonLat[]) => {
    const projection = new MapProjection();
    projection.update(viewport, camera);
    return places.map((p) => projection.project(p)!);
  };
  const world = { scale: 1, x: 0, y: 0 };
  const europe: LonLat[] = [[-8, 53], [-4, 40], [12, 42], [38, 56], [15, 60]];

  it('brings a group of places into the part of the view that is free', () => {
    const camera = fitCamera(world, viewport, at(world, europe), 210);
    expect(camera.scale).toBeGreaterThan(3);
    for (const [x, y] of at(camera, europe)) {
      expect(x).toBeGreaterThan(210);
      expect(x).toBeLessThan(viewport.width);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(viewport.height);
    }
  });

  it('gives the same answer wherever the camera is now', () => {
    const elsewhere = { scale: 3, x: 500, y: -200 };
    const a = fitCamera(world, viewport, at(world, europe));
    const b = fitCamera(elsewhere, viewport, at(elsewhere, europe));
    for (const key of ['scale', 'x', 'y'] as const) expect(b[key]).toBeCloseTo(a[key], 6);
  });

  it('frames the larger side of a region that lies on both edges of the map', () => {
    const oceania: LonLat[] = [[-150, -17], [134, -25], [144, -6], [174, -41]];
    const camera = fitCamera(world, viewport, at(world, oceania));
    expect(camera.scale).toBeGreaterThan(1.5);
    const [polynesia, australia] = at(camera, oceania);
    expect(polynesia[0]).toBeLessThan(0);
    expect(australia[0]).toBeGreaterThan(0);
  });

  it('does not dive all the way in on a single place, or on none', () => {
    expect(fitCamera(world, viewport, at(world, [[12, 42]])).scale).toBeLessThan(MAX_ZOOM);
    expect(fitCamera(world, viewport, [])).toEqual(world);
  });
});

describe('between', () => {
  const from = { scale: 1.5, x: -90, y: 40 };

  it('starts and ends where it should', () => {
    const to = { scale: 6, x: 800, y: -300 };
    expect(between(from, to, 0)).toEqual(from);
    const end = between(from, to, 1);
    for (const key of ['scale', 'x', 'y'] as const) expect(end[key]).toBeCloseTo(to[key], 9);
  });

  it('holds the place being zoomed into still all the way', () => {
    const point: [number, number] = [1000, 200];
    const to = zoomAt(from, viewport, point, 3);
    const projection = new MapProjection();
    projection.update(viewport, from);
    const place = projection.invert(point)!;
    for (const t of [0.25, 0.5, 0.75]) {
      projection.update(viewport, between(from, to, t));
      const [x, y] = projection.project(place)!;
      expect(x).toBeCloseTo(point[0], 3);
      expect(y).toBeCloseTo(point[1], 3);
    }
  });

  it('pans evenly when the zoom stays the same', () => {
    expect(between(from, { ...from, x: 110 }, 0.5)).toEqual({ ...from, x: 10 });
  });
});
