/**
 * Emblem + name badges for the civilizations currently on the map.
 *
 * DOM, not canvas: text layout, ellipsis, hover targets and screen-reader
 * access are all free here and all painful on canvas, and there are only ever
 * ~10-25 badges alive at once.
 *
 * Badges are POOLED and reused across frames — creating and destroying dozens
 * of DOM nodes every frame would thrash layout. Each badge is keyed by
 * civilization id and only moved (via transform) once it exists.
 */
import type { Civilization } from '../../data/schema';
import type { MapProjection } from '../../geo/projection';
import { anchorAt, lifecycleAlpha, shapesAt } from '../../geo/territory';

/** Half-extents of a caption's exclusion zone, in screen pixels. */
const LABEL_W = 62;
const LABEL_H = 20;

/** Rough lon/lat extent of a civilization, used to rank label priority. */
function extentOf(civ: Civilization, year: number): number {
  let best = 0;
  for (const shape of shapesAt(civ, year)) {
    for (const ring of shape.rings) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [lon, lat] of ring) {
        if (lon < minX) minX = lon;
        if (lon > maxX) maxX = lon;
        if (lat < minY) minY = lat;
        if (lat > maxY) maxY = lat;
      }
      best = Math.max(best, (maxX - minX) * (maxY - minY));
    }
  }
  return best;
}

export interface LabelCallbacks {
  onHover: (civId: string | null) => void;
  onSelect: (civId: string) => void;
}

interface Badge {
  el: HTMLElement;
  img: HTMLImageElement;
  name: HTMLElement;
}

export class LabelLayer {
  private overlay: HTMLElement;
  private pool = new Map<string, Badge>();
  private callbacks: LabelCallbacks;
  private baseUrl: string;

  constructor(overlay: HTMLElement, baseUrl: string, callbacks: LabelCallbacks) {
    this.overlay = overlay;
    this.baseUrl = baseUrl;
    this.callbacks = callbacks;
  }

  private create(civ: Civilization): Badge {
    const el = document.createElement('div');
    el.className = 'civ-badge';
    el.style.color = civ.color;
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', civ.name);

    const img = document.createElement('img');
    img.className = 'civ-badge__img';
    img.alt = '';
    img.decoding = 'async';
    img.loading = 'lazy';
    img.src = `${this.baseUrl}${civ.media.src}`;
    // A missing or failed image must not leave a broken-image glyph on the map.
    img.addEventListener('error', () => { img.style.visibility = 'hidden'; }, { once: true });

    const name = document.createElement('div');
    name.className = 'civ-badge__name';
    name.textContent = civ.name;

    el.append(img, name);

    el.addEventListener('pointerenter', () => this.callbacks.onHover(civ.id));
    el.addEventListener('pointerleave', () => this.callbacks.onHover(null));
    el.addEventListener('click', () => this.callbacks.onSelect(civ.id));
    el.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        this.callbacks.onSelect(civ.id);
      }
    });

    this.overlay.appendChild(el);
    return { el, img, name };
  }

  /** Position badges for the civilizations alive at `year`. */
  update(civs: Civilization[], year: number, projection: MapProjection, focusId: string | null): void {
    const seen = new Set<string>();

    // Place larger territories first so that when labels collide in a crowded
    // region (medieval Europe, the Mesoamerican highlands) the minor polity
    // loses its caption rather than the major one.
    const placed: Array<{ x: number; y: number }> = [];
    const candidates = civs
      .map((civ) => {
        const anchor = anchorAt(civ, year);
        if (!anchor) return null;
        const screen = projection.project(anchor);
        if (!screen) return null;
        const alpha = lifecycleAlpha(civ, year);
        if (alpha <= 0.06) return null;
        return { civ, screen, alpha, extent: extentOf(civ, year) };
      })
      .filter((c): c is NonNullable<typeof c> => c !== null)
      .sort((a, b) => b.extent - a.extent);

    for (const { civ, screen, alpha } of candidates) {
      seen.add(civ.id);
      let badge = this.pool.get(civ.id);
      if (!badge) {
        badge = this.create(civ);
        this.pool.set(civ.id, badge);
      }

      // translate3d keeps the badge on the compositor rather than triggering
      // layout for every one of them every frame.
      badge.el.style.transform =
        `translate3d(${screen[0]}px, ${screen[1]}px, 0) translate(-50%, -50%)`;

      const dimmed = focusId && focusId !== civ.id ? 0.35 : 1;
      badge.el.style.opacity = String(Math.min(1, alpha * 1.4) * dimmed);
      badge.el.style.display = '';

      // Drop the caption (never the emblem) when it would collide with one
      // already placed, unless this is the focused civilization.
      const crowded = placed.some(
        (p) => Math.abs(p.x - screen[0]) < LABEL_W && Math.abs(p.y - screen[1]) < LABEL_H,
      );
      const showName = !crowded || civ.id === focusId;
      badge.name.style.display = showName ? '' : 'none';
      badge.el.classList.toggle('civ-badge--small', crowded && civ.id !== focusId);
      if (showName) placed.push({ x: screen[0], y: screen[1] });
    }

    // Hide (do not destroy) badges that left the map, so they can be reused.
    for (const [id, badge] of this.pool) {
      if (!seen.has(id)) badge.el.style.display = 'none';
    }
  }

  destroy(): void {
    for (const badge of this.pool.values()) badge.el.remove();
    this.pool.clear();
  }
}
