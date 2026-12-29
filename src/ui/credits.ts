/** About panel: image provenance, data sources, and an honest note on accuracy. */
import type { Dataset } from '../data/schema';
import { escapeHtml } from './inspector';

export function renderCredits(el: HTMLElement, dataset: Dataset): void {
  const withPhotos = dataset.civilizations.filter((c) => c.media.credit);

  el.innerHTML = `
    <h2>Atlas of Civilizations</h2>
    <p>${dataset.civilizations.length} civilizations and states and ${dataset.events.length} events,
       from ${Math.abs(dataset.timeline.start)} BCE to ${dataset.timeline.end} CE.</p>

    <h3>On accuracy</h3>
    <p>Territory outlines are <strong>stylised approximations</strong>, not survey data.
       Ancient and medieval polities had frontiers and zones of control rather than
       precise borders, so crisp outlines would imply a certainty the record does not
       support. Read them as “roughly here, roughly this big”.</p>
    <p>Event animations are stretched over decades so they are visible at playback
       speed. The date shown on each chip is the true historical one.</p>

    <h3>Who is shown today</h3>
    <p>Today’s map shows every country with at least 50 million people or 1% of the
       world’s land, by World Bank figures, plus states shown without a break since
       before 1800, both Koreas, and living peoples such as the Māori. Smaller
       countries are left out for legibility, not importance.
       Outlines show who governed a place, not who claims it.</p>

    <h3>Basemap</h3>
    <p>Coastlines from <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>
       (public domain), via <a href="https://github.com/topojson/world-atlas" target="_blank" rel="noopener noreferrer">world-atlas</a>.
       Modern national borders are deliberately omitted — they would be an anachronism
       across most of this timeline.</p>

    <h3>Imagery</h3>
    ${withPhotos.length === 0
      ? `<p>All civilizations currently use original SVG emblems drawn for this project.</p>`
      : `<p>${withPhotos.length} public-domain photographs from Wikimedia Commons; the
          remaining ${dataset.civilizations.length - withPhotos.length} use original SVG
          emblems drawn for this project.</p>
         <ul>${withPhotos.map((c) => `
           <li>${escapeHtml(c.name)}: <a href="${escapeHtml(c.media.credit!.sourceUrl)}"
             target="_blank" rel="noopener noreferrer">${escapeHtml(c.media.credit!.title.replace(/^File:/, ''))}</a>
             — ${escapeHtml(c.media.credit!.licenseName)}</li>`).join('')}</ul>`}

    <h3>Keyboard</h3>
    <p><kbd>Space</kbd> play/pause · <kbd>←</kbd>/<kbd>→</kbd> ±10 years
       (<kbd>Shift</kbd> ±100) · <kbd>Home</kbd>/<kbd>End</kbd> jump to ends</p>
  `;
}
