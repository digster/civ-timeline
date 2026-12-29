/**
 * Live list of the civilizations currently on the map.
 *
 * Doubles as navigation: clicking an entry pins that civilization, which dims
 * every other territory. Like the label layer, rows are pooled and reused —
 * the list changes on almost every frame during playback.
 */
import type { Civilization } from '../data/schema';

export interface LegendCallbacks {
  onHover: (civId: string | null) => void;
  onSelect: (civId: string) => void;
}

export class Legend {
  private root: HTMLElement;
  private rows = new Map<string, HTMLButtonElement>();
  private callbacks: LegendCallbacks;
  private lastKey = '';
  private focusId: string | null = null;

  constructor(root: HTMLElement, callbacks: LegendCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
  }

  update(civs: Civilization[], focusId: string | null): void {
    // Rebuilding order only when the membership actually changes keeps this
    // off the per-frame critical path; scroll position survives too.
    const key = civs.map((c) => c.id).join('|');
    const changed = key !== this.lastKey;
    this.lastKey = key;

    if (changed) {
      const seen = new Set<string>();
      for (const civ of civs) {
        seen.add(civ.id);
        let row = this.rows.get(civ.id);
        if (!row) {
          row = this.createRow(civ);
          this.rows.set(civ.id, row);
        }
        row.style.display = '';
        // Re-append to enforce chronological ordering as the set changes.
        this.root.appendChild(row);
      }
      for (const [id, row] of this.rows) {
        if (!seen.has(id)) row.style.display = 'none';
      }
    }

    if (focusId !== this.focusId) {
      if (this.focusId) this.rows.get(this.focusId)?.setAttribute('aria-pressed', 'false');
      if (focusId) this.rows.get(focusId)?.setAttribute('aria-pressed', 'true');
      this.focusId = focusId;
    }
  }

  private createRow(civ: Civilization): HTMLButtonElement {
    const row = document.createElement('button');
    row.className = 'legend__item';
    row.type = 'button';
    row.setAttribute('aria-pressed', String(civ.id === this.focusId));
    row.title = civ.name;

    const swatch = document.createElement('span');
    swatch.className = 'legend__swatch';
    swatch.style.background = civ.color;

    const name = document.createElement('span');
    name.className = 'legend__name';
    name.textContent = civ.name;

    row.append(swatch, name);
    row.addEventListener('pointerenter', () => this.callbacks.onHover(civ.id));
    row.addEventListener('pointerleave', () => this.callbacks.onHover(null));
    row.addEventListener('click', () => this.callbacks.onSelect(civ.id));
    return row;
  }
}
