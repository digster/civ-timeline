import { describe, it, expect } from 'vitest';
import { civilizationAt } from '../src/geo/picking';
import { MapProjection } from '../src/geo/projection';
import { buildScene } from '../src/geo/scene';
import type { Ring } from '../src/data/schema';
import { makeCiv, mapped } from './fixtures';

/** A square of half-width `s` degrees around a point, wound for d3-geo. */
const box = (lon: number, lat: number, s: number): Ring =>
  [[lon - s, lat - s], [lon - s, lat + s], [lon + s, lat + s], [lon + s, lat - s]];

const land = (id: string, ...rings: Ring[]) =>
  mapped(makeCiv({ id, territory: [{ year: -1000, rings }] }));

const projection = new MapProjection();
projection.update({ width: 1440, height: 800 }, { scale: 1, x: 0, y: 0 });
const pick = (civs: ReturnType<typeof land>[], lon: number, lat: number, year = -500) =>
  civilizationAt(projection, buildScene(civs, year), projection.project([lon, lat])!)?.id ?? null;

describe('civilizationAt', () => {
  it('finds the territory under a screen point', () => {
    const civs = [land('west', box(-60, 0, 10)), land('east', box(60, 0, 10))];
    expect(pick(civs, 60, 0)).toBe('east');
    expect(pick(civs, -55, 5)).toBe('west');
    expect(pick(civs, 0, 0)).toBeNull();
  });

  it('prefers the smaller territory where two overlap, in either order', () => {
    const empire = land('empire', box(0, 40, 30));
    const city = land('city', box(5, 40, 2));
    expect(pick([empire, city], 5, 40)).toBe('city');
    expect(pick([city, empire], 5, 40)).toBe('city');
    expect(pick([city, empire], 20, 40)).toBe('empire');
  });

  it('follows the camera', () => {
    const zoomed = new MapProjection();
    zoomed.update({ width: 1440, height: 800 }, { scale: 4, x: 300, y: -200 });
    const civs = [land('east', box(60, 0, 10))];
    expect(civilizationAt(zoomed, buildScene(civs, -500), zoomed.project([60, 0])!)?.id).toBe('east');
  });

  it('returns nothing for a point off the globe', () => {
    expect(civilizationAt(projection, buildScene([land('polar', box(170, 80, 9))], -500), [2, 2])).toBeNull();
  });

  it('ignores civilizations that are not on the map', () => {
    expect(pick([land('gone', box(0, 0, 10))], 0, 0, 500)).toBeNull();
  });
});
