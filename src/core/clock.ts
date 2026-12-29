/**
 * Playback clock driving the animation.
 *
 * Owns the current year as a *float* (not an integer) — sub-year precision is
 * what keeps territory morphing and event animations smooth rather than
 * stepping. Advances on requestAnimationFrame, scaled by real elapsed time so
 * playback speed is independent of frame rate and a dropped frame does not slow
 * history down.
 */

import type { TimeScale } from './timescale';

export type ClockListener = (year: number) => void;

/** The year reached after playing on from `year` for some seconds. */
export type Pace = (year: number, seconds: number) => number;

/** The same number of years every second. */
export const linearPace = (yearsPerSecond: number): Pace =>
  (year, seconds) => year + seconds * yearsPerSecond;

/**
 * The same distance along the TRACK every second. The axis gives sparse eras
 * fewer pixels per year than crowded ones, and this makes playback follow suit:
 * it hurries through quiet millennia and takes its time where a lot happens.
 */
export const trackPace = (scale: TimeScale, secondsPerPass: number): Pace =>
  (year, seconds) => scale.fromFraction(scale.toFraction(year) + seconds / secondsPerPass);

export interface ClockOptions {
  start: number;
  end: number;
  pace: Pace;
}

export class Clock {
  readonly start: number;
  readonly end: number;

  private readonly pace: Pace;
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
    this.pace = opts.pace;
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

    const next = this.pace(this._year, dtSeconds * this._speed);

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
