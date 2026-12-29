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

/** How near the pointer must be to an event mark to mean that event, in pixels. */
const MARK_REACH_X = 5;
const MARK_REACH_Y = 8;
/** How far a press must travel to become a drag, in pixels. */
const DRAG_SLOP = 4;

/** Approximate widths of the small print, for deciding what there is room for. */
const ERA_CHAR_PX = 7;
const TICK_GAP_PX = 40;

/** The tick years that fit without touching. The two ends always do. */
function visibleTicks(scale: TimeScale, width: number): number[] {
  const last = TICK_YEARS[TICK_YEARS.length - 1];
  const shown: number[] = [];
  // End ticks are aligned inwards, which takes half a label more room.
  let clearFrom = 0;
  for (const year of TICK_YEARS) {
    const x = scale.toPixel(year, width);
    const isEnd = year === last;
    if (!isEnd && (x < clearFrom || x > width - TICK_GAP_PX * 1.5)) continue;
    shown.push(year);
    clearFrom = x + TICK_GAP_PX * (shown.length === 1 ? 1.5 : 1);
  }
  return shown;
}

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
  /** Where the press began; null once it has moved far enough to be a drag. */
  private pressedAt: number | null = null;
  private readonly tooltip = document.createElement('div');

  constructor(options: TimelineOptions) {
    this.o = options;
    this.tooltip.className = 'timeline__tooltip';
    this.tooltip.setAttribute('aria-hidden', 'true');
    this.tooltip.hidden = true;
    this.o.root.appendChild(this.tooltip);
    this.buildStatic();
    this.bind();
    this.update(this.o.clock.year);
  }

  /** Era bands, tick labels and event dots — laid out once, then only resized. */
  private buildStatic(): void {
    const { root, scale, eras, events, erasEl, ticksEl, eventsEl } = this.o;
    const width = root.clientWidth;

    erasEl.innerHTML = '';
    for (const era of eras) {
      const el = document.createElement('div');
      el.className = 'timeline__era';
      const left = scale.toFraction(era.start) * 100;
      const right = scale.toFraction(era.end) * 100;
      el.style.left = `${left}%`;
      el.style.width = `${right - left}%`;
      // Half a name is worse than none; the tooltip still has it.
      const room = ((right - left) / 100) * width;
      el.textContent = room > era.label.length * ERA_CHAR_PX + 12 ? era.label : '';
      el.title = `${era.label}: ${formatYear(era.start)} – ${formatYear(era.end)}`;
      erasEl.appendChild(el);
    }

    ticksEl.innerHTML = '';
    for (const year of visibleTicks(scale, width)) {
      const el = document.createElement('div');
      el.className = 'timeline__tick';
      const at = scale.toFraction(year) * 100;
      el.style.left = `${at}%`;
      // Centred on its year, except at the ends, where it would stick out.
      el.style.transform = `translateX(${at === 0 ? 0 : at === 100 ? -100 : -50}%)`;
      el.textContent = formatYearShort(year);
      ticksEl.appendChild(el);
    }

    eventsEl.innerHTML = '';
    for (const event of events) {
      const el = document.createElement('div');
      el.className = 'timeline__event';
      el.style.left = `${scale.toFraction(event.year) * 100}%`;
      el.dataset.year = String(event.year);
      eventsEl.appendChild(el);
    }
  }

  private bind(): void {
    const { root, scrubber, clock, scale } = this.o;

    // Clicking anywhere on the track jumps there.
    root.addEventListener('pointerdown', (ev) => {
      if (ev.target === scrubber || ev.button !== 0) return;
      this.beginDrag(ev);
      // An event mark goes to its exact year, which a pixel of track is too
      // coarse to express.
      const mark = this.eventsUnder(ev);
      if (mark.length > 0) clock.seek(mark[0].year);
      else this.seekToPointer(ev);
    });

    root.addEventListener('pointermove', (ev) => this.showTooltip(this.dragging ? [] : this.eventsUnder(ev)));
    root.addEventListener('pointerleave', () => this.showTooltip([]));

    scrubber.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      if (ev.button !== 0) return;
      this.beginDrag(ev);
    });

    window.addEventListener('pointermove', (ev) => {
      if (!this.dragging) return;
      ev.preventDefault();
      // Ignore the tremor of a click, which would nudge it off an event's year.
      if (this.pressedAt !== null && Math.abs(ev.clientX - this.pressedAt) < DRAG_SLOP) return;
      this.pressedAt = null;
      this.seekToPointer(ev);
    });

    window.addEventListener('pointerup', () => this.endDrag());
    window.addEventListener('pointercancel', () => this.endDrag());

    // Keyboard: a decade per arrow press, a century with shift, jump to ends.
    scrubber.addEventListener('keydown', (ev) => {
      if (ev.altKey || ev.ctrlKey || ev.metaKey) return; // browser shortcuts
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
    this.pressedAt = ev.clientX;
    this.showTooltip([]);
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

  /**
   * The events whose mark is nearest the pointer. Marks can be a few pixels
   * apart, or share a year outright, so this measures rather than relying on
   * which element happens to be on top.
   */
  private eventsUnder(ev: PointerEvent): CivEvent[] {
    const { root, scale, events } = this.o;
    const rect = root.getBoundingClientRect();
    // Only along the row of marks, so the rest of the track seeks freely.
    if (Math.abs(ev.clientY - (rect.top + rect.height / 2)) > MARK_REACH_Y) return [];

    let best = MARK_REACH_X;
    let year: number | null = null;
    for (const e of events) {
      const distance = Math.abs(rect.left + scale.toPixel(e.year, rect.width) - ev.clientX);
      if (distance < best) [best, year] = [distance, e.year];
    }
    return events.filter((e) => e.year === year);
  }

  private showTooltip(events: CivEvent[]): void {
    const { eventsEl, scale } = this.o;
    const year = events[0]?.year;
    for (const mark of eventsEl.children as HTMLCollectionOf<HTMLElement>) {
      mark.classList.toggle('timeline__event--active', mark.dataset.year === String(year));
    }
    this.tooltip.hidden = year === undefined;
    if (year === undefined) return;

    this.tooltip.textContent = `${formatYear(year)} — ${events.map((e) => e.label).join('; ')}`;
    // Slide the box along with the mark so it never leaves either end.
    const at = scale.toFraction(year) * 100;
    this.tooltip.style.left = `${at}%`;
    this.tooltip.style.transform = `translateX(-${at}%)`;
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

  /** Mark a different set of events on the track. */
  setEvents(events: CivEvent[]): void {
    this.o.events = events;
    this.showTooltip([]);
    this.refresh();
  }

  /** Re-lay-out the static marks; call after a container resize. */
  refresh(): void {
    this.buildStatic();
    this.update(this.o.clock.year);
  }
}
