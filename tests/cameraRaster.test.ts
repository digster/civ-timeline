import { describe, it, expect } from 'vitest';
import { cameraDelta } from '../src/geo/cameraRaster';
import { MapProjection } from '../src/geo/projection';
import type { Camera } from '../src/core/store';

const viewport = { width: 1440, height: 804 };

/** Where a place lands on screen for a camera, according to the projection. */
function screen(camera: Camera): [number, number] {
  const p = new MapProjection();
  p.update(viewport, camera);
  return p.project([77.2, 28.6])!;
}

describe('cameraDelta', () => {
  it.each<[string, Camera, Camera]>([
    ['zooming in', { scale: 1, x: 0, y: 0 }, { scale: 3, x: -120, y: 80 }],
    ['panning', { scale: 4, x: 200, y: -90 }, { scale: 4, x: -310, y: 45 }],
    ['zooming out', { scale: 6, x: 900, y: 400 }, { scale: 1, x: 0, y: 0 }],
  ])('moves a finished bitmap to match the projection when %s', (_name, from, to) => {
    const { k, x, y } = cameraDelta(from, to, viewport);
    const [ax, ay] = screen(from);
    const [bx, by] = screen(to);
    expect(ax * k + x).toBeCloseTo(bx, 6);
    expect(ay * k + y).toBeCloseTo(by, 6);
  });
});
