import { describe, it, expect } from 'vitest';
import { EventIndex, buildOverrides, envelope, tremble } from '../src/core/eventState';
import { SECONDS_PER_PASS, TimeScale, eraAt } from '../src/core/timescale';
import { prepare, validateDataset } from '../src/data/loader';
import { anchorAt, shapesAt } from '../src/geo/territory';
import type { CivEvent } from '../src/data/schema';
import { bakeDataset } from '../scripts/bake';
import { makeCiv, mapped } from './fixtures';

const event = (over: Partial<CivEvent> = {}): CivEvent => ({
  id: 'e', year: 0, type: 'war', visualDuration: 100, actors: ['a', 'b'], label: 'x', ...over,
});

describe('envelope', () => {
  it('rises, holds and falls, and is silent outside its span', () => {
    expect(envelope(0)).toBe(0);
    expect(envelope(0.5)).toBe(1);
    expect(envelope(1)).toBe(0);
    expect(envelope(0.1)).toBeGreaterThan(0);
    expect(envelope(0.9)).toBeLessThan(1);
  });
});

describe('EventIndex', () => {
  const index = new EventIndex([event({ id: 'late', year: 50 }), event({ id: 'early' })]);

  it('announces an event from its true year onward', () => {
    expect(index.activeAt(0).map((a) => a.event.id)).toEqual(['early']);
    expect(index.activeAt(60).map((a) => a.event.id)).toEqual(['early', 'late']);
    expect(index.activeAt(100).map((a) => a.event.id)).toEqual(['late']);
  });
});

describe('buildOverrides', () => {
  const at = (e: CivEvent, year: number) => new EventIndex([e]).activeAt(year);

  it('lets a surviving loser recover its own colour instead of snapping back', () => {
    const e = event({ type: 'conquest', actors: ['victor', 'test'], year: -900 });
    const loser = mapped(makeCiv(), [e]);
    const victor = mapped(makeCiv({ id: 'victor', color: '#ff0000' }));
    const of = (id: string) => (id === 'victor' ? victor : loser);
    const mix = (y: number) => buildOverrides(at(e, y), of, y).get('test')?.colorMix?.t ?? 0;
    expect(mix(-850)).toBeGreaterThan(0.5);
    expect(mix(-801)).toBeLessThan(0.05);
  });

  it('leaves the land in the victor’s colour when the conquest was final', () => {
    const e = event({ type: 'conquest', actors: ['victor', 'test'], year: 0, visualDuration: 60 });
    const loser = mapped(makeCiv(), [e]);
    const victor = mapped(makeCiv({ id: 'victor', color: '#ff0000' }));
    const o = buildOverrides(at(e, 40), (id) => (id === 'victor' ? victor : loser), 40).get('test');
    expect(o?.colorMix).toEqual({ color: '#ff0000', t: 1 });
  });

  it('recovers from a collapse the civilization survived', () => {
    const e = event({ type: 'collapse', actors: ['test'], year: -900 });
    const c = mapped(makeCiv(), [e]);
    const scale = (y: number) => buildOverrides(at(e, y), () => c, y).get('test')?.alphaScale ?? 1;
    expect(scale(-850)).toBeLessThan(0.6);
    expect(scale(-801)).toBeGreaterThan(0.95);
  });
});

/**
 * REGRESSION: the war tremor was seeded from the event's year, so it jumped at
 * random while fading in and then froze solid for the main part of the war.
 */
describe('tremble', () => {
  /** Years that pass per 60fps frame in 1812, at normal speed. */
  const FRAME = 8.75 / 60;

  it('moves smoothly from frame to frame, and keeps moving throughout', () => {
    for (let y = 1812; y < 1840; y += FRAME) {
      const [ax, ay] = tremble(y, 1);
      const [bx, by] = tremble(y + FRAME, 1);
      const step = Math.hypot(bx - ax, by - ay);
      expect(step).toBeLessThan(1.5);
      expect(step).toBeGreaterThan(0.01);
    }
  });

  it('scales with how intense the war is', () => {
    expect(tremble(1812.3, 0)).toEqual([0, 0]);
    const e = event({ type: 'war', actors: ['test', 'b'], year: -900 });
    const shake = buildOverrides(new EventIndex([e]).activeAt(-850), () => undefined, -850).get('test')?.shake;
    expect(shake).toBe(1);
  });
});

/**
 * REGRESSION: 28 of the 73 events never drew anything, including 18 of 19
 * conquests. Their subject's lifespan ended in the very year the animation
 * began, so by the first frame there was no territory and no position to draw at.
 */
describe('the authored events', () => {
  const data = prepare(validateDataset(JSON.parse(JSON.stringify(bakeDataset()))));
  const { dataset, byId } = data;

  it.each(dataset.events.map((e) => [e.id, e] as const))('%s has somewhere to draw for its whole run', (_id, e) => {
    const from = e.from ?? anchorAt(byId.get(e.actors[0])!, e.year + e.visualDuration * 0.9);
    expect(from.every(Number.isFinite)).toBe(true);
    if (['war', 'conquest', 'migration'].includes(e.type)) {
      const to = e.to ?? anchorAt(byId.get(e.actors[1])!, e.year + e.visualDuration * 0.9);
      expect(to.every(Number.isFinite)).toBe(true);
    }
    expect(e.year + e.visualDuration, 'plays out before the timeline ends').toBeLessThanOrEqual(dataset.timeline.end);
  });

  it('keeps the subject of every conquest and collapse on the map while it falls', () => {
    for (const e of dataset.events) {
      if (e.type !== 'conquest' && e.type !== 'collapse') continue;
      const subject = byId.get(e.type === 'conquest' ? e.actors[1] : e.actors[0])!;
      const early = shapesAt(subject, e.year + e.visualDuration * 0.1);
      expect(early[0]?.alpha ?? 0, e.id).toBeGreaterThan(0.6);
    }
  });

  it('leaves living civilizations on the map in the final year', () => {
    const last = data.visibleIndex.at(dataset.timeline.end);
    expect(last.map((c) => c.id)).toEqual(expect.arrayContaining(['russia', 'aboriginal-australia', 'maori']));
    for (const c of last) expect(shapesAt(c, dataset.timeline.end)[0].alpha, c.id).toBe(1);
  });

  /** So a battle in 1500 BCE reads as clearly as one in 1900 CE. */
  it('gives every event a similar time on screen, whatever its century', () => {
    const scale = new TimeScale();
    for (const e of dataset.events) {
      const track = scale.toFraction(e.year + e.visualDuration) - scale.toFraction(e.year);
      const seconds = track * SECONDS_PER_PASS;
      expect(seconds, e.id).toBeGreaterThan(2.8);
      expect(seconds, e.id).toBeLessThan(7.5);
    }
  });

  it('names an era for every year, including the last', () => {
    expect(eraAt(dataset.eras, dataset.timeline.end)?.label).toBe('Modern');
    expect(eraAt(dataset.eras, dataset.timeline.start)?.label).toBe('Bronze Age');
    expect(eraAt(dataset.eras, 500)?.label).toBe('Post-Classical');
  });
});

describe('validateDataset', () => {
  const bad = (patch: (d: any) => void) => {
    const d = JSON.parse(JSON.stringify(bakeDataset()));
    patch(d);
    return () => validateDataset(d);
  };

  it('rejects an event whose animation would be cut off by the end of the timeline', () => {
    const run = bad((d) => { d.events.at(-1).year = 1990; d.events.at(-1).visualDuration = 60; });
    expect(run).toThrow(/runs past the end/);
  });

  it('rejects a journey with no destination', () => {
    const run = bad((d) => { delete d.events.find((e: CivEvent) => e.type === 'migration').to; });
    expect(run).toThrow(/destination/);
  });
});
