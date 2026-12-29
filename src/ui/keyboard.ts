/** Page-wide keyboard shortcuts. The timeline slider handles its own keys. */
import type { Clock } from '../core/clock';

/** Elements that use the arrow keys, Home and End themselves. */
const TAKES_ALL_KEYS = 'input:not([type="checkbox"]), select, textarea';
/** Elements that space already presses. */
const PRESSED_BY_SPACE = 'button, a, summary, input, [role="button"]';

export interface KeyboardActions {
  onEscape: () => void;
  /** Zoom one step in or out. */
  onZoom: (direction: 1 | -1) => void;
  /** Zoom out to the whole world. */
  onWorld: () => void;
}

export function attachKeyboard(clock: Clock, actions: KeyboardActions): void {
  window.addEventListener('keydown', (ev) => {
    // Something focused already used this key, or it belongs to the browser
    // (Alt+Left is Back).
    if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const target = ev.target instanceof Element ? ev.target : null;
    if (target?.closest(TAKES_ALL_KEYS)) return;

    const years = ev.shiftKey ? 100 : 10;
    switch (ev.key) {
      case ' ':
        if (target?.closest(PRESSED_BY_SPACE)) return;
        clock.toggle();
        break;
      case 'ArrowLeft': clock.step(-years); break;
      case 'ArrowRight': clock.step(years); break;
      case 'Home': clock.seek(clock.start); break;
      case 'End': clock.seek(clock.end); break;
      case '+': case '=': actions.onZoom(1); break;
      case '-': case '_': actions.onZoom(-1); break;
      case '0': actions.onWorld(); break;
      case 'Escape': actions.onEscape(); break;
      default: return;
    }
    ev.preventDefault();
  });
}
