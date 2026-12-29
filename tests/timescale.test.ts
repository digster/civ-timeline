import { describe, it, expect } from 'vitest';
import { TimeScale, DEFAULT_SEGMENTS, formatYear } from '../src/core/timescale';

describe('TimeScale', () => {
  const ts = new TimeScale();

  it('maps the timeline bounds to 0 and 1', () => {
    expect(ts.toFraction(-3500)).toBe(0);
    expect(ts.toFraction(2025)).toBe(1);
  });

  it('clamps years outside the timeline', () => {
    expect(ts.toFraction(-99999)).toBe(0);
    expect(ts.toFraction(99999)).toBe(1);
    expect(ts.clamp(-99999)).toBe(-3500);
    expect(ts.clamp(99999)).toBe(2025);
  });

  it('places segment boundaries at their cumulative weights', () => {
    // Four equal-weight segments -> boundaries at exactly 0.25 / 0.5 / 0.75.
    expect(ts.toFraction(-1000)).toBeCloseTo(0.25, 10);
    expect(ts.toFraction(500)).toBeCloseTo(0.5, 10);
    expect(ts.toFraction(1500)).toBeCloseTo(0.75, 10);
  });

  it('round-trips year -> fraction -> year', () => {
    for (const year of [-3500, -3000, -1200, -1000, -500, 0, 500, 1000, 1500, 1800, 2025]) {
      expect(ts.fromFraction(ts.toFraction(year))).toBeCloseTo(year, 6);
    }
  });

  it('round-trips through pixels for a realistic track width', () => {
    const width = 1200;
    for (const year of [-3499, -2000, -1, 1, 476, 1492, 2024]) {
      expect(ts.fromPixel(ts.toPixel(year, width), width)).toBeCloseTo(year, 6);
    }
  });

  it('is monotonically increasing', () => {
    let prev = -Infinity;
    for (let y = -3500; y <= 2025; y += 25) {
      const f = ts.toFraction(y);
      expect(f).toBeGreaterThanOrEqual(prev);
      prev = f;
    }
  });

  it('gives the sparse Bronze Age the same track share as the dense modern era', () => {
    // 2500 years of antiquity and 525 years of modernity both get 25%.
    const ancient = ts.toFraction(-1000) - ts.toFraction(-3500);
    const modern = ts.toFraction(2025) - ts.toFraction(1500);
    expect(ancient).toBeCloseTo(modern, 10);
  });

  it('handles a zero-width track without dividing by zero', () => {
    expect(ts.fromPixel(0, 0)).toBe(-3500);
  });

  it('rejects malformed segment definitions', () => {
    expect(() => new TimeScale([])).toThrow(/at least one segment/);
    expect(() => new TimeScale([{ start: 0, end: 100, weight: 0.5 }])).toThrow(/sum to 1/);
    expect(() => new TimeScale([{ start: 100, end: 0, weight: 1 }])).toThrow(/ascending/);
    expect(() => new TimeScale([
      { start: 0, end: 100, weight: 0.5 },
      { start: 200, end: 300, weight: 0.5 },
    ])).toThrow(/contiguous/);
  });

  it('default segments are contiguous and sum to 1', () => {
    const total = DEFAULT_SEGMENTS.reduce((s, x) => s + x.weight, 0);
    expect(total).toBeCloseTo(1, 10);
  });
});

describe('formatYear', () => {
  it('labels BCE and CE correctly', () => {
    expect(formatYear(-1200)).toBe('1200 BCE');
    expect(formatYear(1492)).toBe('1492 CE');
    expect(formatYear(-3500.7)).toBe('3501 BCE');
  });

  it('has no year zero', () => {
    expect(formatYear(-0.4)).toBe('1 CE');
    expect(formatYear(0)).toBe('1 CE');
    expect(formatYear(-1)).toBe('1 BCE');
  });
});
