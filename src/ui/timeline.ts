/**
 * The timeline track: era bands, year ticks, event marks and a draggable scrubber.
 *
 * ACCESSIBILITY: the scrubber is a real `role="slider"` with arrow-key support,
 * not a bare div. Scrubbing five thousand years of history is the primary
 * interaction here, so it has to work without a pointer.
 *
 * Pointer handling uses Pointer Events with capture, so a drag that leaves the
 * track (very easy on a 42px-tall element) keeps controlling the scrubber
 * instead of silently dropping.
 */
import { TimeScale, formatYear, formatYearShort } from '../core/timescale';
import type { Clock } from '../core/clock';
import type { Era, CivEvent } from '../data/schema';

/** Year labels to print under the track. Chosen for recognisability, not evenness. */
const TICK_YEARS = [-3500, -3000, -2500, -2000, -1500, -1000, -500, 1, 500, 1000, 1500, 1800, 2025];

export interface TimelineOptions {
  root: HTMLElement;
  scrubber: HTMLElement;
  progress: HTMLElement;
  erasEl: HTMLElement;
  ticksEl: HTMLElement;
  eventsEl: HTMLElement;
  scale: TimeScale;
  clock: Clock;
  eras: Era[];
  events: CivEvent[];
}

export class Timeline {
  private o: TimelineOptions;
  private dragging = false;
  private wasPlaying = false;

  constructor(options: TimelineOptions) {
    this.o = options;
    this.buildStatic();
    this.bind();
    this.update(this.o.clock.year);
  }

  /** Era bands, tick labels and event dots — laid out once, then only resized. */
  private buildStatic(): void {
    const { scale, eras, events, erasEl, ticksEl, eventsEl } = this.o;

    erasEl.innerHTML = '';
    for (const era of eras) {
      const el = document.createElement('div');
      el.className = 'timeline__era';
      const left = scale.toFraction(era.start) * 100;
      const right = scale.toFraction(era.end) * 100;
      el.style.left = `${left}%`;
      el.style.width = `${right - left}%`;
      el.textContent = era.label;
      el.title = `${era.label}: ${formatYear(era.start)} – ${formatYear(era.end)}`;
      erasEl.appendChild(el);
    }

    ticksEl.innerHTML = '';
    for (const year of TICK_YEARS) {
      const el = document.createElement('div');
      el.className = 'timeline__tick';
      el.style.left = `${scale.toFraction(year) * 100}%`;
      el.textContent = formatYearShort(year);
      ticksEl.appendChild(el);
    }

    eventsEl.innerHTML = '';
    for (const event of events) {
      const el = document.createElement('div');
      el.className = 'timeline__event';
      el.style.left = `${scale.toFraction(event.year) * 100}%`;
      el.title = `${formatYear(event.year)} — ${event.label}`;
      eventsEl.appendChild(el);
    }
  }

  private bind(): void {
    const { root, scrubber, clock, scale } = this.o;

    // Clicking anywhere on the track jumps there.
    root.addEventListener('pointerdown', (ev) => {
      if (ev.target === scrubber) return;
      this.beginDrag(ev);
      this.seekToPointer(ev);
    });

    scrubber.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      this.beginDrag(ev);
    });

    window.addEventListener('pointermove', (ev) => {
      if (!this.dragging) return;
      ev.preventDefault();
      this.seekToPointer(ev);
    });

    window.addEventListener('pointerup', () => this.endDrag());
    window.addEventListener('pointercancel', () => this.endDrag());

    // Keyboard: a decade per arrow press, a century with shift, jump to ends.
    scrubber.addEventListener('keydown', (ev) => {
      const big = ev.shiftKey ? 100 : 10;
      switch (ev.key) {
        case 'ArrowLeft': case 'ArrowDown': clock.step(-big); break;
        case 'ArrowRight': case 'ArrowUp': clock.step(big); break;
        case 'PageDown': clock.step(-500); break;
        case 'PageUp': clock.step(500); break;
        case 'Home': clock.seek(scale.start); break;
        case 'End': clock.seek(scale.end); break;
        default: return;
      }
      ev.preventDefault();
    });

    clock.subscribe((year) => this.update(year));
  }

  private beginDrag(ev: PointerEvent): void {
    this.dragging = true;
    // Pause during a drag so the clock does not fight the pointer, then resume.
    this.wasPlaying = this.o.clock.playing;
    if (this.wasPlaying) this.o.clock.pause();
    this.o.scrubber.setPointerCapture?.(ev.pointerId);
  }

  private endDrag(): void {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.wasPlaying) this.o.clock.play();
    this.wasPlaying = false;
  }

  private seekToPointer(ev: PointerEvent): void {
    const rect = this.o.root.getBoundingClientRect();
    const x = Math.min(rect.width, Math.max(0, ev.clientX - rect.left));
    this.o.clock.seek(this.o.scale.fromPixel(x, rect.width));
  }

  /** Reposition the scrubber and progress fill for a year. */
  update(year: number): void {
    const fraction = this.o.scale.toFraction(year);
    const pct = `${fraction * 100}%`;
    this.o.scrubber.style.left = pct;
    this.o.progress.style.width = pct;

    const rounded = Math.round(year);
    this.o.scrubber.setAttribute('aria-valuenow', String(rounded));
    this.o.scrubber.setAttribute('aria-valuetext', formatYear(rounded));
  }

  /** Re-lay-out the static marks; call after a container resize. */
  refresh(): void {
    this.buildStatic();
    this.update(this.o.clock.year);
  }
}
