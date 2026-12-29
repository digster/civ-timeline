/**
 * Emblem + name badges for the civilizations currently on the map.
 *
 * DOM, not canvas: text layout, ellipsis and hover targets are all free here and
 * all painful on canvas, and there are never more than about 75 badges at once.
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
import { RADII, layoutBadges, type Slot } from './badgeLayout';

/** Caption metrics, in pixels: an estimate, to avoid measuring text each frame. */
const CAPTION = { charWidth: 5.7, maxWidth: 130, gap: 3, height: 12 };

/** Below this width the stylesheet draws emblems smaller. */
const COMPACT_WIDTH = 860;
const COMPACT_SCALE = 0.76;
/** Half the width of a fingertip, in pixels. */
const FINGER = 20;

interface Placed extends Slot {
  civ: MappedCivilization;
  badge: Badge;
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

/**
 * Put a badge at a point on the stage, leaving alone whatever is already right.
 *
 * `shift` is how far the layout slid it from there. It goes in a property of its
 * own, `translate`, because the stylesheet eases that one: badges glide aside for
 * a newcomer, while following the map itself without any lag.
 */
function place(
  { el, shown }: Badge, [x, y]: readonly [number, number],
  shift: readonly [number, number], opacity: number,
): void {
  if (!(Math.abs(x - shown.x) < STILL && Math.abs(y - shown.y) < STILL)) {
    // translate3d keeps the badge on the compositor rather than triggering
    // layout for every one of them every frame.
    el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    shown.x = x;
    shown.y = y;
  }
  if (Math.abs(shift[0] - shown.dx) >= STILL || Math.abs(shift[1] - shown.dy) >= STILL) {
    el.style.translate = `${shift[0].toFixed(1)}px ${shift[1].toFixed(1)}px`;
    [shown.dx, shown.dy] = shift;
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
  shown: {
    x: number; y: number; dx: number; dy: number;
    opacity: number; look: string; visible: boolean;
  };
}

export class LabelLayer {
  private overlay: HTMLElement;
  private pool = new Map<string, Badge>();
  private callbacks: LabelCallbacks;
  private baseUrl: string;
  /** The badges as last laid out, whether or not one of them has the focus. */
  private slots: Slot[] = [];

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

    // Fingers do not hover: they touch, and mean to press.
    el.addEventListener('pointerenter', (ev) => {
      if (ev.pointerType !== 'touch') this.callbacks.onHover(civ.id);
    });
    el.addEventListener('pointerleave', () => this.callbacks.onHover(null));
    el.addEventListener('click', () => this.callbacks.onSelect(civ.id));

    this.overlay.appendChild(el);
    return {
      el, img, name,
      shown: { x: NaN, y: NaN, dx: 0, dy: 0, opacity: NaN, look: '', visible: true },
    };
  }

  /** Position badges for the civilizations in the scene. */
  update(scene: readonly SceneItem[], projection: MapProjection, focusId: string | null): void {
    const seen = new Set<string>();

    const { width } = projection.currentViewport;
    const shrink = width <= COMPACT_WIDTH ? COMPACT_SCALE : 1;

    const shown: { item: SceneItem; at: [number, number] }[] = [];
    for (const item of scene) {
      if (item.alpha <= 0.06) continue;
      const at = projection.project(item.anchor);
      if (at) shown.push({ item, at });
    }

    // The scene is ordered largest first, so in a crowded region (medieval
    // Europe, the Mesoamerican highlands) it is the minor polity that shrinks,
    // down to a dot that opens up again on zooming in.
    const slots = layoutBadges(shown.map(({ at }) => at), shrink);
    this.slots = slots;

    const placed = shown.map(({ item: { civ, alpha }, at }, i): Placed => {
      seen.add(civ.id);
      let badge = this.pool.get(civ.id);
      if (!badge) {
        badge = this.create(civ);
        this.pool.set(civ.id, badge);
      }
      const slot = slots[i];
      const dimmed = focusId && focusId !== civ.id ? 0.35 : 1;
      const opacity = Math.round(Math.min(1, alpha * 1.4) * dimmed * 100) / 100;
      place(badge, at, [slot.x - at[0], slot.y - at[1]], opacity);

      // The focused civilization always shows in full, but in the slot it had. If
      // it moved, or the others made way, it could slip out from under the
      // pointer that is focusing it.
      return civ.id === focusId
        ? { civ, badge, ...slot, size: 'full', r: RADII.full * shrink }
        : { civ, badge, ...slot };
    });

    // Captions come second, once every emblem has its place, so that none is
    // written underneath a neighbour.
    const captions: Box[] = [];
    for (const p of placed) {
      const focused = p.civ.id === focusId;
      const box = captionBox(p);
      const clear = (p.size === 'full' || p.size === 'small')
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

  /**
   * Whether a finger at a point on the stage could mean any of several badges,
   * so that choosing one would be a guess.
   */
  isCrowded([x, y]: readonly [number, number]): boolean {
    const distance = (s: Slot) => Math.hypot(s.x - x, s.y - y);
    const under = this.slots.filter((s) => distance(s) < FINGER);
    if (under.length < 2) return false;
    // Squarely on a picture big enough to aim at is not a guess.
    const nearest = under.reduce((a, b) => (distance(b) < distance(a) ? b : a));
    const aimed = (nearest.size === 'full' || nearest.size === 'small')
      && distance(nearest) < nearest.r;
    return !aimed;
  }

  destroy(): void {
    for (const badge of this.pool.values()) badge.el.remove();
    this.pool.clear();
  }
}
