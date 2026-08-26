/**
 * Chips announcing the events currently animating.
 *
 * Capped at three at once: during dense centuries a dozen events can overlap,
 * and stacking them all would bury the map. The most recently begun win, since
 * those are the ones the viewer is watching animate.
 */
import type { ActiveEvent } from '../core/eventState';
import type { EventType } from '../data/schema';
import { formatYear } from '../core/timescale';
import { escapeHtml } from './inspector';

const ICONS: Record<EventType, string> = {
  founding: '✦',
  war: '⚔',
  conquest: '⚑',
  migration: '➜',
  conversion: '◎',
  collapse: '☄',
};

const MAX_CHIPS = 3;

export class EventBanner {
  private root: HTMLElement;
  private lastKey = '';

  constructor(root: HTMLElement) {
    this.root = root;
  }

  update(active: ActiveEvent[]): void {
    const top = [...active]
      .sort((a, b) => b.event.year - a.event.year)
      .slice(0, MAX_CHIPS);

    // Only touch the DOM when the visible set changes, so the entry animation
    // is not restarted on every single frame.
    const key = top.map((a) => a.event.id).join('|');
    if (key === this.lastKey) return;
    this.lastKey = key;

    this.root.innerHTML = top.map((a) => `
      <div class="event-chip">
        <span class="event-chip__icon" aria-hidden="true">${ICONS[a.event.type]}</span>
        <span class="event-chip__label">${escapeHtml(a.event.label)}</span>
        <span class="event-chip__year">${formatYear(a.event.year)}</span>
      </div>
    `).join('');
  }
}
