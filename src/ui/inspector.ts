/**
 * Detail card for the hovered or selected civilization.
 * Also the surface that reports each image's true provenance and licence.
 */
import type { Civilization } from '../data/schema';
import { REGION_LABELS } from '../data/schema';
import { formatYear } from '../core/timescale';

export class Inspector {
  private el: HTMLElement;
  private baseUrl: string;
  private currentId: string | null = null;

  constructor(el: HTMLElement, baseUrl: string) {
    this.el = el;
    this.baseUrl = baseUrl;
  }

  /**
   * `pinned` means chosen by a click rather than merely hovered. Only then does
   * the panel accept the pointer: it opens on top of the map, and if it caught
   * the hover that opened it, it would close itself and flicker.
   */
  show(civ: Civilization, pinned: boolean): void {
    this.el.classList.toggle('inspector--pinned', pinned);
    // Re-rendering identical markup every frame would blow away text selection
    // and thrash the DOM, so only rebuild when the subject actually changes.
    if (this.currentId === civ.id) return;
    this.currentId = civ.id;

    const credit = civ.media.credit;
    this.el.innerHTML = `
      <div class="inspector__head" style="color:${civ.color}">
        <img class="inspector__img" src="${this.baseUrl}${civ.media.src}" alt="" />
        <div>
          <h2 class="inspector__name">${escapeHtml(civ.name)}</h2>
          <div class="inspector__meta">${formatYear(civ.start)} – ${formatYear(civ.end)}</div>
          <div class="inspector__meta">${REGION_LABELS[civ.region]}</div>
        </div>
      </div>
      <p class="inspector__summary">${escapeHtml(civ.summary)}</p>
      ${credit ? `<div class="inspector__credit">
        Image: <a href="${escapeHtml(credit.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(stripFileNs(credit.title))}</a>
        — ${escapeHtml(credit.licenseName)}${credit.artist ? `, ${escapeHtml(credit.artist)}` : ''}
      </div>` : `<div class="inspector__credit">Emblem drawn for this project.</div>`}
    `;
    this.el.hidden = false;
  }

  hide(): void {
    this.el.hidden = true;
    this.currentId = null;
  }
}

function stripFileNs(title: string): string {
  return title.replace(/^File:/, '');
}

/** Escape untrusted-ish strings before interpolating into innerHTML. */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
