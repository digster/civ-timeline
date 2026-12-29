/**
 * Emblem + name badges for the civilizations currently on the map.
 *
 * DOM, not canvas: text layout, ellipsis and hover targets are all free here and
 * all painful on canvas, and there are only ever ~10-25 badges alive at once.
 *
 * Badges are for the pointer only. The legend lists the same civilizations as
 * real buttons, so putting these in the tab order as well would make keyboard
 * users walk through every civilization twice.
 *
 * Badges are POOLED and reused across frames — creating and destroying dozens
 * of DOM nodes every frame would thrash layout. Each badge is keyed by
 * civilization id and only moved (via transform) once it exists.
 */
import type { MappedCivilization } from '../../core/lifecycle';
import type { MapProjection } from '../../geo/projection';
import type { SceneItem } from '../../geo/scene';

/** Caption metrics, in pixels: an estimate, to avoid measuring text each frame. */
const CAPTION = { charWidth: 5.7, maxWidth: 130, gap: 3, height: 12 };

/** Emblem radii in pixels; keep in step with .civ-badge__img in main.css. */
const RADII = { full: 17, small: 12, dot: 5 };
/** Below this width the stylesheet draws emblems smaller. */
const COMPACT_WIDTH = 860;
const COMPACT_SCALE = 0.76;
/** How close emblems may crowd, as a share of touching. */
const TOLERANCE = 0.8;

/** How much of a badge there is room for. */
type BadgeSize = keyof typeof RADII;

interface Placed {
  civ: MappedCivilization;
  badge: Badge;
  x: number;
  y: number;
  /** Emblem radius. */
  r: number;
  size: BadgeSize;
}

interface Box { left: number; right: number; top: number; bottom: number }

/** Where a badge's caption goes: centred under its emblem. */
function captionBox({ civ, x, y, r }: Placed): Box {
  const half = Math.min(CAPTION.maxWidth, civ.name.length * CAPTION.charWidth) / 2;
  const top = y + r + CAPTION.gap;
  return { left: x - half, right: x + half, top, bottom: top + CAPTION.height };
}

const boxesTouch = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

const emblemTouches = ({ x, y, r }: Placed, box: Box) => {
  const nearestX = Math.max(box.left, Math.min(x, box.right));
  const nearestY = Math.max(box.top, Math.min(y, box.bottom));
  return Math.hypot(x - nearestX, y - nearestY) < r;
};

/** Movement too small to see, in pixels. */
const STILL = 0.25;

/** Put a badge at a point on the stage, leaving alone whatever is already right. */
function place({ el, shown }: Badge, [x, y]: [number, number], opacity: number): void {
  if (!(Math.abs(x - shown.x) < STILL && Math.abs(y - shown.y) < STILL)) {
    // translate3d keeps the badge on the compositor rather than triggering
    // layout for every one of them every frame.
    el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    shown.x = x;
    shown.y = y;
  }
  if (opacity !== shown.opacity) {
    el.style.opacity = String(opacity);
    shown.opacity = opacity;
  }
  if (!shown.visible) {
    el.style.display = '';
    shown.visible = true;
  }
}

export interface LabelCallbacks {
  onHover: (civId: string | null) => void;
  onSelect: (civId: string) => void;
}

interface Badge {
  el: HTMLElement;
  img: HTMLImageElement;
  name: HTMLElement;
  /** What the element shows now, so that only real changes touch the DOM. */
  shown: { x: number; y: number; opacity: number; look: string; visible: boolean };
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

    this.overlay.appendChild(el);
    return { el, img, name, shown: { x: NaN, y: NaN, opacity: NaN, look: '', visible: true } };
  }

  /** Position badges for the civilizations in the scene. */
  update(scene: readonly SceneItem[], projection: MapProjection, focusId: string | null): void {
    const seen = new Set<string>();

    const placed: Placed[] = [];
    const { width } = projection.currentViewport;
    const shrink = width <= COMPACT_WIDTH ? COMPACT_SCALE : 1;

    /** The largest emblem that fits at a point beside those already placed. */
    const roomAt = (x: number, y: number): BadgeSize => {
      const fits = (size: BadgeSize) => placed.every((p) =>
        Math.hypot(p.x - x, p.y - y) >= (p.r + RADII[size] * shrink) * TOLERANCE);
      return fits('full') ? 'full' : fits('small') ? 'small' : 'dot';
    };

    // The scene is ordered largest first, so in a crowded region (medieval
    // Europe, the Mesoamerican highlands) it is the minor polity that shrinks,
    // down to a dot that opens up again on zooming in.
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

      const dimmed = focusId && focusId !== civ.id ? 0.35 : 1;
      place(badge, screen, Math.round(Math.min(1, alpha * 1.4) * dimmed * 100) / 100);

      const [x, y] = screen;
      // The focused civilization always shows in full.
      const size = civ.id === focusId ? 'full' : roomAt(x, y);
      placed.push({ civ, badge, x, y, r: RADII[size] * shrink, size });
    }

    // Captions come second, once every emblem has its place, so that none is
    // written underneath a neighbour.
    const captions: Box[] = [];
    for (const p of placed) {
      const focused = p.civ.id === focusId;
      const box = captionBox(p);
      const clear = p.size !== 'dot'
        && box.left >= 0 && box.right <= width
        && captions.every((other) => !boxesTouch(box, other))
        && placed.every((other) => other === p || !emblemTouches(other, box));
      if (clear) captions.push(box);

      const look = [
        'civ-badge', `civ-badge--${p.size}`,
        focused ? 'civ-badge--focused' : '', clear || focused ? '' : 'civ-badge--unnamed',
      ].join(' ');
      if (look !== p.badge.shown.look) {
        p.badge.el.className = look;
        p.badge.shown.look = look;
      }
    }

    // Hide (do not destroy) badges that left the map, so they can be reused.
    for (const [id, badge] of this.pool) {
      if (!seen.has(id) && badge.shown.visible) {
        badge.el.style.display = 'none';
        badge.shown.visible = false;
      }
    }
  }

  destroy(): void {
    for (const badge of this.pool.values()) badge.el.remove();
    this.pool.clear();
  }
}
