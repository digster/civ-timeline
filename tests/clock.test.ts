import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Clock, advanceYear } from '../src/core/clock';

describe('advanceYear', () => {
  it('advances proportionally to elapsed time and speed', () => {
    expect(advanceYear(0, 1, 25, 1, -3500, 2025).year).toBe(25);
    expect(advanceYear(0, 1, 25, 2, -3500, 2025).year).toBe(50);
    expect(advanceYear(0, 0.5, 25, 1, -3500, 2025).year).toBeCloseTo(12.5, 6);
  });

  it('flags the end of the timeline and clamps to it', () => {
    const r = advanceYear(2020, 1, 25, 1, -3500, 2025);
    expect(r.year).toBe(2025);
    expect(r.ended).toBe(true);
  });

  it('clamps below the start', () => {
    expect(advanceYear(-3490, 1, 25, -1, -3500, 2025).year).toBe(-3500);
  });
});

describe('Clock', () => {
  let now = 0;
  let queued: FrameRequestCallback[] = [];

  beforeEach(() => {
    now = 0;
    queued = [];
    // Deterministic rAF: frames only advance when we explicitly pump them.
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      queued.push(cb);
      return queued.length;
    });
    vi.stubGlobal('cancelAnimationFrame', () => { queued = []; });
  });

  afterEach(() => vi.unstubAllGlobals());

  /** Run one frame `ms` after the previous one. */
  function pump(ms: number) {
    now += ms;
    const batch = queued;
    queued = [];
    for (const cb of batch) cb(now);
  }

  it('starts paused at the timeline start', () => {
    const c = new Clock({ start: -3500, end: 2025 });
    expect(c.year).toBe(-3500);
    expect(c.playing).toBe(false);
  });

  it('advances while playing and stops when paused', () => {
    const c = new Clock({ start: 0, end: 1000, yearsPerSecond: 100 });
    c.play();
    pump(0);      // first frame only establishes the time origin
    pump(100);    // 0.1s -> 10 years
    expect(c.year).toBeCloseTo(10, 4);

    c.pause();
    const parked = c.year;
    pump(100);
    expect(c.year).toBe(parked);
  });

  it('scales advance by speed', () => {
    const c = new Clock({ start: 0, end: 10000, yearsPerSecond: 100 });
    c.speed = 4;
    c.play();
    pump(0);
    pump(100);
    expect(c.year).toBeCloseTo(40, 4);
  });

  it('clamps a huge frame delta so a backgrounded tab cannot skip centuries', () => {
    const c = new Clock({ start: 0, end: 100000, yearsPerSecond: 100 });
    c.play();
    pump(0);
    pump(60_000); // 60s away from the tab
    // dt is clamped to 0.1s -> at most 10 years, not 6000.
    expect(c.year).toBeLessThanOrEqual(10.001);
  });

  it('stops exactly at the end of the timeline', () => {
    const c = new Clock({ start: 0, end: 50, yearsPerSecond: 100 });
    c.play();
    pump(0);
    // dt is clamped to 0.1s per frame (10 years here), so step several frames.
    for (let i = 0; i < 10; i++) pump(100);
    expect(c.year).toBe(50);
    expect(c.playing).toBe(false);
  });

  it('replays from the start when play is pressed at the end', () => {
    const c = new Clock({ start: 0, end: 50, yearsPerSecond: 100 });
    c.seek(50);
    c.play();
    expect(c.year).toBe(0);
    expect(c.playing).toBe(true);
  });

  it('clamps seek to the timeline bounds', () => {
    const c = new Clock({ start: -3500, end: 2025 });
    c.seek(99999);
    expect(c.year).toBe(2025);
    c.seek(-99999);
    expect(c.year).toBe(-3500);
  });

  it('rejects a zero or negative speed', () => {
    const c = new Clock({ start: 0, end: 100 });
    c.speed = 0;
    expect(c.speed).toBeGreaterThan(0);
    c.speed = -5;
    expect(c.speed).toBeGreaterThan(0);
  });

  it('notifies subscribers on seek and stops after unsubscribe', () => {
    const c = new Clock({ start: 0, end: 100 });
    const seen: number[] = [];
    const off = c.subscribe((y) => seen.push(y));
    c.seek(10);
    c.seek(20);
    expect(seen).toEqual([10, 20]);
    off();
    c.seek(30);
    expect(seen).toEqual([10, 20]);
  });

  it('does not emit when seeking to the year it is already on', () => {
    const c = new Clock({ start: 0, end: 100 });
    c.seek(10);
    const spy = vi.fn();
    c.subscribe(spy);
    c.seek(10);
    expect(spy).not.toHaveBeenCalled();
  });

  it('reports progress across the timeline', () => {
    const c = new Clock({ start: 0, end: 100 });
    c.seek(25);
    expect(c.progress).toBeCloseTo(0.25, 6);
  });
});
