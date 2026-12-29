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
import type { MappedCivilization } from '../../core/lifecycle';
import type { MapProjection } from '../../geo/projection';
import type { SceneItem } from '../../geo/scene';

/** Half-extents of a caption's exclusion zone, in screen pixels. */
const LABEL_W = 62;
const LABEL_H = 20;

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

  private create(civ: MappedCivilization): Badge {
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

  /** Position badges for the civilizations in the scene. */
  update(scene: readonly SceneItem[], projection: MapProjection, focusId: string | null): void {
    const seen = new Set<string>();

    // The scene is ordered largest first, so when labels collide in a crowded
    // region (medieval Europe, the Mesoamerican highlands) the minor polity
    // loses its caption rather than the major one.
    const placed: Array<{ x: number; y: number }> = [];

    for (const { civ, alpha, anchor } of scene) {
      if (alpha <= 0.06) continue;
      const screen = projection.project(anchor);
      if (!screen) continue;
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
