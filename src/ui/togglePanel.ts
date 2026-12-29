/** A panel opened and closed by a button, with the button's state kept in step. */
export interface TogglePanel {
  /** Close the panel. Returns whether it was open. */
  close(): boolean;
}

export function togglePanel(button: HTMLElement, panel: HTMLElement, openClass: string): TogglePanel {
  const set = (open: boolean) => {
    panel.classList.toggle(openClass, open);
    button.setAttribute('aria-expanded', String(open));
  };
  const isOpen = () => panel.classList.contains(openClass);
  button.addEventListener('click', () => set(!isOpen()));

  return {
    close() {
      const wasOpen = isOpen();
      if (wasOpen) set(false);
      return wasOpen;
    },
  };
}
