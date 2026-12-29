/**
 * Live list of the civilizations currently on the map, by region.
 *
 * Doubles as navigation: clicking an entry pins that civilization, which dims
 * every other territory, and clicking a region's heading zooms to it. Headings
 * stick to the top while their region scrolls by, so a list of seventy on a
 * short screen still says where you are.
 *
 * Rows are pooled, and a change of cast touches only those who came or went.
 * Rebuilding the list would drop the keyboard focus and the scroll position every
 * few seconds of playback.
 */
import { REGIONS, REGION_LABELS, type Civilization, type Region } from '../data/schema';

export interface LegendCallbacks {
  onHover: (civId: string | null) => void;
  onSelect: (civId: string) => void;
  onRegion: (region: Region) => void;
  onMajorOnly: (majorOnly: boolean) => void;
}

interface Section { el: HTMLElement; heading: HTMLElement; count: HTMLElement }

export class Legend {
  private sections = new Map<Region, Section>();
  private rows = new Map<string, HTMLButtonElement>();
  private callbacks: LegendCallbacks;
  private listed: readonly Civilization[] = [];
  private focusId: string | null = null;

  constructor(root: HTMLElement, callbacks: LegendCallbacks) {
    this.callbacks = callbacks;
    root.append(this.createFilter());
    for (const region of REGIONS) {
      const section = this.createSection(region);
      this.sections.set(region, section);
      root.append(section.el);
    }

    // Fade the bottom edge while there is more below. Observing a marker at the
    // end costs nothing per frame, unlike asking for scroll heights.
    const end = document.createElement('div');
    end.className = 'legend__end';
    root.append(end);
    new IntersectionObserver((entries) => {
      // Several changes may arrive together, oldest first.
      root.classList.toggle('legend--more', !entries[entries.length - 1].isIntersecting);
    }, { root }).observe(end);
  }

  /** `civs` must be ordered by region, as the dataset is. */
  update(civs: readonly Civilization[], focusId: string | null): void {
    if (civs.length !== this.listed.length || civs.some((c, i) => c !== this.listed[i])) {
      this.list(civs);
    }
    if (focusId !== this.focusId) {
      if (this.focusId) this.rows.get(this.focusId)?.setAttribute('aria-pressed', 'false');
      if (focusId) this.rows.get(focusId)?.setAttribute('aria-pressed', 'true');
      this.focusId = focusId;
    }
  }

  private list(civs: readonly Civilization[]): void {
    const present = new Set(civs.map((c) => c.id));
    for (const { id } of this.listed) {
      if (!present.has(id)) this.rows.get(id)?.remove();
    }

    for (const [region, { el, heading, count }] of this.sections) {
      const members = civs.filter((c) => c.region === region);
      el.hidden = members.length === 0;
      count.textContent = String(members.length);
      let previous: Element = heading;
      for (const civ of members) {
        let row = this.rows.get(civ.id);
        if (!row) {
          row = this.createRow(civ);
          this.rows.set(civ.id, row);
        }
        if (previous.nextElementSibling !== row) previous.after(row);
        previous = row;
      }
    }
    // Copied: the caller may reuse its array.
    this.listed = [...civs];
  }

  /** The switch that leaves out all but the major civilizations. */
  private createFilter(): HTMLElement {
    const label = document.createElement('label');
    label.className = 'legend__filter';
    label.title = 'Leave out lesser states. The About panel says what counts as major.';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = 'major-only';
    input.className = 'switch';
    input.setAttribute('role', 'switch');
    input.addEventListener('change', () => this.callbacks.onMajorOnly(input.checked));
    label.append('Major only', input);
    return label;
  }

  private createSection(region: Region): Section {
    const el = document.createElement('section');
    el.className = 'legend__region';
    el.setAttribute('aria-label', REGION_LABELS[region]);

    const heading = document.createElement('h2');
    heading.className = 'legend__heading';
    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'legend__zoom';
    zoom.title = `Zoom to ${REGION_LABELS[region]}`;
    const count = document.createElement('span');
    count.className = 'legend__count';
    zoom.append(REGION_LABELS[region], ' ', count);
    zoom.addEventListener('click', () => this.callbacks.onRegion(region));

    heading.append(zoom);
    el.append(heading);
    return { el, heading, count };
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
    // Not for fingers, which touch rows merely to scroll the list.
    row.addEventListener('pointerenter', (ev) => {
      if (ev.pointerType !== 'touch') this.callbacks.onHover(civ.id);
    });
    row.addEventListener('pointerleave', () => this.callbacks.onHover(null));
    row.addEventListener('click', () => this.callbacks.onSelect(civ.id));
    return row;
  }
}
