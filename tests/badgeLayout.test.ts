import { describe, it, expect } from 'vitest';
import { REACH, layoutBadges, type Slot } from '../src/render/layers/badgeLayout';

type Point = [number, number];

const sizes = (slots: Slot[]) => slots.map((s) => s.size);
const slid = (slots: Slot[], anchors: Point[]) =>
  slots.map((s, i) => Math.hypot(s.x - anchors[i][0], s.y - anchors[i][1]));

/** Sixteen anchors on a patch of 130 by 110 pixels, like Europe in 1500. */
const crowd: Point[] = Array.from({ length: 16 }, (_, i) => [
  400 + ((i * 47) % 130), 200 + ((i * 71) % 110),
]);

describe('layoutBadges', () => {
  it('leaves badges with room exactly where they belong', () => {
    const anchors: Point[] = [[100, 100], [200, 100], [100, 300]];
    const slots = layoutBadges(anchors);
    expect(sizes(slots)).toEqual(['full', 'full', 'full']);
    expect(slid(slots, anchors)).toEqual([0, 0, 0]);
  });

  it('slides the lesser of two aside rather than shrinking it', () => {
    const slots = layoutBadges([[100, 100], [122, 100]]);
    expect(sizes(slots)).toEqual(['full', 'full']);
    expect(slots[0]).toMatchObject({ x: 100, y: 100 });
    expect(slots[1].x).toBeGreaterThan(122);
  });

  it.each([1, 0.76])('never overlaps pictures or lets a badge stray, at scale %f', (shrink) => {
    const slots = layoutBadges(crowd, shrink);
    slots.forEach((a, i) => {
      expect(slid(slots, crowd)[i]).toBeLessThanOrEqual(REACH[a.size] * shrink + 1e-6);
      for (const b of slots.slice(i + 1)) {
        if (a.size === 'dot' || b.size === 'dot') continue;
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.8 * (a.r + b.r));
      }
    });
  });

  it('keeps most pictures in a crowd', () => {
    const pictures = layoutBadges(crowd).filter((s) => s.size !== 'dot');
    expect(pictures.length).toBeGreaterThanOrEqual(12);
  });

  it('copes with badges on exactly the same spot', () => {
    const slots = layoutBadges(Array.from({ length: 5 }, () => [100, 100] as Point));
    expect(slots[0]).toMatchObject({ x: 100, y: 100, size: 'full' });
    for (const s of slots) expect(Number.isFinite(s.x) && Number.isFinite(s.y)).toBe(true);
  });

  /** Otherwise great powers would twitch each time a small neighbour came or went. */
  it('never moves a badge because of a lesser one', () => {
    const all = layoutBadges(crowd);
    for (const n of [1, 5, 11]) expect(layoutBadges(crowd.slice(0, n))).toEqual(all.slice(0, n));
  });
});
