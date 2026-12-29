/**
 * Piecewise-linear mapping between historical years and timeline pixels.
 *
 * WHY NOT LINEAR: the dataset spans 3500 BCE - 2025 CE, but coverage is wildly
 * uneven. A linear axis gives the sparse Bronze Age the same 45% of the track
 * as it gives the crowded last millennium, so early civilizations flash past in
 * a few pixels while the modern era is an unreadable pile-up.
 *
 * Instead the axis is split into segments, each allocated a fixed *fraction of
 * the track* regardless of how many years it contains. Ancient eras get room to
 * breathe; dense eras get room to separate. The mapping stays monotonic and
 * exactly invertible, so dragging the scrubber is still frame-accurate.
 */
import type { Era } from '../data/schema';

export interface TimeSegment {
  /** Inclusive start year (negative = BCE). */
  start: number;
  /** Exclusive end year, except for the final segment where it is inclusive. */
  end: number;
  /** Share of total track width, 0-1. Shares across all segments must sum to 1. */
  weight: number;
}

/** Default segmentation: four roughly equal bands of track. */
export const DEFAULT_SEGMENTS: readonly TimeSegment[] = [
  { start: -3500, end: -1000, weight: 0.25 },
  { start: -1000, end: 500, weight: 0.25 },
  { start: 500, end: 1500, weight: 0.25 },
  { start: 1500, end: 2025, weight: 0.25 },
] as const;

/** How long an uninterrupted pass takes at normal speed: a minute per segment. */
export const SECONDS_PER_PASS = 240;

export class TimeScale {
  readonly segments: readonly TimeSegment[];
  readonly start: number;
  readonly end: number;
  /** Cumulative normalised offset at the start of each segment. */
  private readonly offsets: number[];

  constructor(segments: readonly TimeSegment[] = DEFAULT_SEGMENTS) {
    if (segments.length === 0) throw new Error('TimeScale needs at least one segment');

    const totalWeight = segments.reduce((sum, s) => sum + s.weight, 0);
    if (Math.abs(totalWeight - 1) > 1e-9) {
      throw new Error(`Segment weights must sum to 1, got ${totalWeight}`);
    }
    for (const s of segments) {
      if (s.end <= s.start) throw new Error(`Segment ${s.start}..${s.end} is not ascending`);
    }
    for (let i = 1; i < segments.length; i++) {
      if (segments[i].start !== segments[i - 1].end) {
        throw new Error(`Segments must be contiguous: gap at ${segments[i - 1].end}`);
      }
    }

    this.segments = segments;
    this.start = segments[0].start;
    this.end = segments[segments.length - 1].end;

    this.offsets = [];
    let acc = 0;
    for (const s of segments) {
      this.offsets.push(acc);
      acc += s.weight;
    }
  }

  /** Clamp a year into the timeline bounds. */
  clamp(year: number): number {
    return Math.min(this.end, Math.max(this.start, year));
  }

  /** Year -> normalised track position in [0, 1]. */
  toFraction(year: number): number {
    const y = this.clamp(year);
    for (let i = 0; i < this.segments.length; i++) {
      const s = this.segments[i];
      // Final segment owns its upper bound so year === end maps to exactly 1.
      const isLast = i === this.segments.length - 1;
      if (y < s.end || (isLast && y <= s.end)) {
        const within = (y - s.start) / (s.end - s.start);
        return this.offsets[i] + within * s.weight;
      }
    }
    return 1;
  }

  /** Normalised track position in [0, 1] -> year. Inverse of `toFraction`. */
  fromFraction(fraction: number): number {
    const f = Math.min(1, Math.max(0, fraction));
    for (let i = 0; i < this.segments.length; i++) {
      const s = this.segments[i];
      const segStart = this.offsets[i];
      const segEnd = segStart + s.weight;
      const isLast = i === this.segments.length - 1;
      if (f < segEnd || (isLast && f <= segEnd)) {
        const within = (f - segStart) / s.weight;
        return s.start + within * (s.end - s.start);
      }
    }
    return this.end;
  }

  /** Year -> pixel offset along a track of the given width. */
  toPixel(year: number, width: number): number {
    return this.toFraction(year) * width;
  }

  /** Pixel offset along a track -> year. */
  fromPixel(px: number, width: number): number {
    return width <= 0 ? this.start : this.fromFraction(px / width);
  }
}

/** How many years pass in `seconds` of normal playback from `year`, or before it if negative. */
export function yearsOnScreen(scale: TimeScale, year: number, seconds: number): number {
  return scale.fromFraction(scale.toFraction(year) + seconds / SECONDS_PER_PASS) - year;
}

/** The era containing `year`. The last era also owns the final year. */
export function eraAt(eras: readonly Era[], year: number): Era | undefined {
  return eras.find((e) => year >= e.start && year < e.end)
    ?? eras.find((e) => year === e.end);
}

/**
 * Format a year for display: -1200 -> "1200 BCE", 1492 -> "1492 CE".
 * Years take no thousands separator, and there is no year zero.
 */
export function formatYear(year: number): string {
  const y = Math.round(year);
  return y < 0 ? `${-y} BCE` : `${Math.max(1, y)} CE`;
}

/** Compact form for dense axis ticks: -1200 -> "1200BC", 1492 -> "1492". */
export function formatYearShort(year: number): string {
  const y = Math.round(year);
  return y < 0 ? `${Math.abs(y)}BC` : `${y}`;
}
