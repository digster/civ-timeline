/**
 * Playback clock driving the animation.
 *
 * Owns the current year as a *float* (not an integer) — sub-year precision is
 * what keeps territory morphing and event animations smooth rather than
 * stepping. Advances on requestAnimationFrame, scaled by real elapsed time so
 * playback speed is independent of frame rate and a dropped frame does not slow
 * history down.
 */

export type ClockListener = (year: number) => void;

export interface ClockOptions {
  start: number;
  end: number;
  /** Timeline-years advanced per second of wall-clock at speed 1. */
  yearsPerSecond?: number;
}

export class Clock {
  readonly start: number;
  readonly end: number;
  /** Base rate in timeline-years per real second. */
  yearsPerSecond: number;

  private _year: number;
  private _playing = false;
  private _speed = 1;
  private rafId: number | null = null;
  // null (not 0) marks 'no previous frame': 0 is a legal rAF timestamp.
  private lastTimestamp: number | null = null;
  private listeners = new Set<ClockListener>();

  constructor(opts: ClockOptions) {
    this.start = opts.start;
    this.end = opts.end;
    // ~5525 years / 25 yps = ~3.7 minutes for a full pass.
    this.yearsPerSecond = opts.yearsPerSecond ?? 25;
    this._year = opts.start;
  }

  get year(): number { return this._year; }
  get playing(): boolean { return this._playing; }
  get speed(): number { return this._speed; }

  set speed(value: number) {
    // Guard against zero/negative, which would stall or reverse unexpectedly.
    this._speed = Math.max(0.05, value);
  }

  /** Progress through the timeline, 0-1. */
  get progress(): number {
    return (this._year - this.start) / (this.end - this.start);
  }

  subscribe(fn: ClockListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) fn(this._year);
  }

  /** Jump to a year, clamped to bounds. Does not change play state. */
  seek(year: number): void {
    const next = Math.min(this.end, Math.max(this.start, year));
    if (next === this._year) return;
    this._year = next;
    this.emit();
  }

  /** Move by a relative number of years. */
  step(delta: number): void {
    this.seek(this._year + delta);
  }

  play(): void {
    if (this._playing) return;
    // Restart from the beginning if we're parked at the end, so the play button
    // never appears to do nothing.
    if (this._year >= this.end) this._year = this.start;
    this._playing = true;
    this.lastTimestamp = null;
    this.rafId = requestAnimationFrame(this.tick);
    this.emit();
  }

  pause(): void {
    if (!this._playing) return;
    this._playing = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.emit();
  }

  toggle(): void {
    this._playing ? this.pause() : this.play();
  }

  private tick = (timestamp: number): void => {
    if (!this._playing) return;

    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
      this.rafId = requestAnimationFrame(this.tick);
      return;
    }

    // Clamp dt: returning to a backgrounded tab yields a huge delta that would
    // otherwise teleport centuries forward in a single frame.
    const dtSeconds = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
    this.lastTimestamp = timestamp;

    const next = this._year + dtSeconds * this.yearsPerSecond * this._speed;

    if (next >= this.end) {
      this._year = this.end;
      this._playing = false;
      this.rafId = null;
      this.emit();
      return;
    }

    this._year = next;
    this.emit();
    this.rafId = requestAnimationFrame(this.tick);
  };

  /** Release the rAF handle. Call on teardown. */
  destroy(): void {
    this.pause();
    this.listeners.clear();
  }
}

/**
 * Pure advance helper, extracted so playback maths is testable without a DOM
 * or a real animation frame loop.
 */
export function advanceYear(
  year: number, dtSeconds: number, yearsPerSecond: number, speed: number,
  start: number, end: number,
): { year: number; ended: boolean } {
  const next = year + dtSeconds * yearsPerSecond * speed;
  if (next >= end) return { year: end, ended: true };
  if (next < start) return { year: start, ended: false };
  return { year: next, ended: false };
}
