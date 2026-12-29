/**
 * Pan, zoom, hover and tap on the map, for mouse, trackpad, pen and touch.
 *
 * Every pointer that is down is tracked, so one finger pans and two pinch
 * without the two gestures being separate modes: a pinch is just a pan of the
 * midpoint plus a zoom about it. Knows nothing about civilizations; it reports
 * camera moves and points, and the caller decides what they mean.
 */
import type { Camera } from '../core/store';
import { zoomAt, type Viewport } from '../geo/projection';

type Point = [number, number];

export interface MapControlsOptions {
  root: HTMLElement;
  viewport: () => Viewport;
  camera: () => Camera;
  onCamera: (camera: Camera) => void;
  /** Pointer resting over the map (never during a drag), or null on leaving. */
  onHover: (point: Point | null) => void;
  /** A press and release without dragging. */
  onTap: (point: Point) => void;
  /** A second tap on the same spot, soon after the first. */
  onDoubleTap: (point: Point) => void;
  /**
   * A finger tap anywhere, badges included. Return true to have it go no further:
   * fingers are blunt, and may have come down on several things at once.
   */
  onFinger: (point: Point) => boolean;
}

/** How far a press may wander, in pixels, and still count as a tap. */
const TAP_SLOP = 4;
/** How soon, and how near, a second tap must follow to make a double tap. */
const DOUBLE_TAP = { ms: 300, distance: 24 };

export function attachMapControls(o: MapControlsOptions): void {
  const { root } = o;
  const down = new Map<number, Point>();
  let start: Point = [0, 0];
  let dragged = false;
  /** Whether the current tap is dealt with, so that no click should follow. */
  let consumed = false;
  let lastTap: { at: Point; time: number } | null = null;

  const local = (ev: MouseEvent): Point => {
    const rect = root.getBoundingClientRect();
    return [ev.clientX - rect.left, ev.clientY - rect.top];
  };
  /** Badges sit on the map but handle their own hover and clicks. */
  const onBadge = (ev: Event) => (ev.target as Element).closest('.civ-badge') !== null;

  root.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
    const p = local(ev);
    if (down.size === 0) {
      start = p;
      dragged = false;
      consumed = false;
    }
    down.set(ev.pointerId, p);
    // Capture keeps a drag alive outside the map. It also redirects the click,
    // so a press on a badge goes without.
    if (!onBadge(ev)) root.setPointerCapture(ev.pointerId);
  });

  root.addEventListener('pointermove', (ev) => {
    const now = local(ev);
    const before = down.get(ev.pointerId);
    if (!before) {
      if (!onBadge(ev)) o.onHover(now);
      return;
    }

    if (Math.hypot(now[0] - start[0], now[1] - start[1]) > TAP_SLOP) dragged = true;
    if (down.size > 1) dragged = true;
    if (!dragged) return;

    const other = [...down].find(([id]) => id !== ev.pointerId)?.[1];
    down.set(ev.pointerId, now);
    let camera = o.camera();
    let shift: Point = [now[0] - before[0], now[1] - before[1]];
    if (other) {
      const spread = (p: Point) => Math.max(1, Math.hypot(p[0] - other[0], p[1] - other[1]));
      const middle: Point = [(before[0] + other[0]) / 2, (before[1] + other[1]) / 2];
      camera = zoomAt(camera, o.viewport(), middle, spread(now) / spread(before));
      shift = [shift[0] / 2, shift[1] / 2];
    }
    o.onCamera({ ...camera, x: camera.x + shift[0], y: camera.y + shift[1] });
  });

  const release = (ev: PointerEvent) => {
    if (!down.delete(ev.pointerId)) return;
    if (ev.type === 'pointerup' && down.size === 0 && !dragged) tap(ev);
  };
  const tap = (ev: PointerEvent) => {
    const at = local(ev);
    const again = lastTap !== null
      && ev.timeStamp - lastTap.time < DOUBLE_TAP.ms
      && Math.hypot(at[0] - lastTap.at[0], at[1] - lastTap.at[1]) < DOUBLE_TAP.distance;
    consumed = again || (ev.pointerType === 'touch' && o.onFinger(at));
    lastTap = consumed ? null : { at, time: ev.timeStamp };
    if (again) o.onDoubleTap(at);
    else if (!consumed && !onBadge(ev)) o.onTap(at);
  };
  root.addEventListener('pointerup', release);
  root.addEventListener('pointercancel', release);

  // A drag that happens to start and end on one badge is not a click on it.
  root.addEventListener('click', (ev) => {
    if (dragged || consumed) ev.stopPropagation();
  }, { capture: true });

  root.addEventListener('pointerleave', () => o.onHover(null));

  root.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    // Mice may report lines or pages instead of pixels. Trackpad pinches arrive
    // as ctrl+wheel with far smaller steps.
    const unit = ev.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
      : ev.deltaMode === WheelEvent.DOM_DELTA_PAGE ? o.viewport().height
        : 1;
    const factor = Math.exp(-ev.deltaY * unit * (ev.ctrlKey ? 0.01 : 0.0016));
    o.onCamera(zoomAt(o.camera(), o.viewport(), local(ev), factor));
  }, { passive: false });
}
