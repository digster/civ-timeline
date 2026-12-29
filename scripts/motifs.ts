/**
 * Original SVG motifs for civilization emblems.
 *
 * These are deliberately simple geometric glyphs, drawn for this project — not
 * traced from any existing logo, coin or artwork — so they carry no licensing
 * encumbrance and stay legible at 24px on a dark map.
 *
 * Each motif is authored inside a 64x64 box and rendered in `currentColor`
 * against a tinted disc, so a single motif can serve several civilizations at
 * different hues without looking like a repeat.
 */
export type MotifName = keyof typeof MOTIFS;

export const MOTIFS = {
  /** Stepped ziggurat — Mesopotamia. */
  ziggurat: `<path d="M10 46h44v5H10z"/><path d="M16 37h32v8H16z"/><path d="M22 28h20v8H22z"/><path d="M28 19h8v8h-8z"/><path d="M31 12h2v6h-2z"/>`,
  /** Pyramid — Egypt, Nubia, Mesoamerica. */
  pyramid: `<path d="M32 12 55 50H9z"/><path d="M32 12 32 50" stroke-width="1.5" stroke="rgba(0,0,0,.35)" fill="none"/>`,
  /** Stepped temple-pyramid — Mesoamerica. */
  stepPyramid: `<path d="M8 50h48v4H8z"/><path d="M14 41h36v8H14z"/><path d="M20 32h24v8H20z"/><path d="M26 23h12v8H26z"/><path d="M29 16h6v6h-6z"/>`,
  /** Doric column — Greece, Rome. */
  column: `<path d="M18 14h28v5H18z"/><path d="M22 20h5v26h-5zM30 20h5v26h-5zM38 20h5v26h-5z"/><path d="M16 47h32v5H16z"/>`,
  /** Round arch — Rome, Byzantium. */
  arch: `<path d="M14 52V32a18 18 0 0 1 36 0v20h-8V32a10 10 0 0 0-20 0v20z"/><path d="M10 52h44v4H10z"/>`,
  /** Eagle / aquila — Rome, imperial powers. */
  eagle: `<path d="M32 14c3 0 5 2 5 5l10-3-6 8 12 4-14 3 6 9-11-5-2 12-2-12-11 5 6-9-14-3 12-4-6-8 10 3c0-3 2-5 5-5z"/>`,
  /** Winged sun disc — Persia, Egypt. */
  wingedSun: `<circle cx="32" cy="32" r="8"/><path d="M24 30 6 24l3 7-3 7 18-5zM40 30l18-6-3 7 3 7-18-5z"/>`,
  /** Crescent and star — Islamic states. */
  crescent: `<path d="M40 12a22 22 0 1 0 0 40 17 17 0 1 1 0-40z"/><path d="m47 26 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z"/>`,
  /** Eight-pointed star — Islamic geometry, Mesopotamia. */
  star8: `<path d="M32 8l5 14 14-5-5 14 14 5-14 5 5 14-14-5-5 14-5-14-14 5 5-14-14-5 14-5-5-14 14 5z"/>`,
  /** Dharma wheel — Maurya, Buddhist states. */
  wheel: `<circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="32" cy="32" r="4"/><g stroke="currentColor" stroke-width="2.5"><path d="M32 14v36M14 32h36M19 19l26 26M45 19 19 45"/></g>`,
  /** Lotus — South and Southeast Asia. */
  lotus: `<path d="M32 16c4 7 4 13 0 20-4-7-4-13 0-20z"/><path d="M32 40c-6-3-11-9-13-16 7 1 12 5 15 11zM32 40c6-3 11-9 13-16-7 1-12 5-15 11z"/><path d="M12 40c6 8 13 12 20 12s14-4 20-12c-7 2-13 3-20 3s-13-1-20-3z"/>`,
  /** Stupa — Buddhist South Asia. */
  stupa: `<path d="M12 50h40v4H12z"/><path d="M16 46a16 16 0 0 1 32 0z"/><path d="M28 24h8v6h-8z"/><path d="M31 12h2v11h-2z"/><path d="M26 16h12v2H26z"/>`,
  /** Pagoda — East Asia. */
  pagoda: `<path d="M32 10 48 20H16zM14 24h36l-5 6H19zM18 34h28l-4 6H22zM22 44h20l-3 6H25z"/>`,
  /** Torii gate — Japan. */
  torii: `<path d="M10 16h44v5H10z"/><path d="M14 24h36v4H14z"/><path d="M20 22h5v30h-5zM39 22h5v30h-5z"/>`,
  /** Coiled dragon — China. */
  dragon: `<path d="M50 20c-6-4-14-3-18 2-3 4-2 9 2 11 3 2 7 1 8-2 1-2 0-4-2-5-1-1-3 0-3 1 2 0 3 1 2 3-1 1-3 1-4 0-2-2-2-5 0-7 3-3 8-3 11 0 4 4 3 11-2 15-7 5-17 4-22-3-6-8-4-19 4-25" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
  /** Great Wall crenellation — China. */
  wall: `<path d="M8 30h6v-6h6v6h6v-6h6v6h6v-6h6v6h6v-6h6v6h2v22H6V30z"/>`,
  /** Bull's head — Minoan, Indus, Near East. */
  bull: `<path d="M32 24c8 0 14 6 14 13s-6 12-14 12-14-5-14-12 6-13 14-13z"/><path d="M18 26c-6-2-10-7-10-13 6 0 12 4 14 9zM46 26c6-2 10-7 10-13-6 0-12 4-14 9z"/><circle cx="26" cy="34" r="2.5" fill="rgba(0,0,0,.4)"/><circle cx="38" cy="34" r="2.5" fill="rgba(0,0,0,.4)"/>`,
  /** Horse and rider — steppe empires. */
  horse: `<path d="M14 44c0-8 5-14 12-14h10l6-8 4 3-3 7c4 2 7 6 7 12v6h-6v-6c0-5-4-8-8-8H26c-4 0-6 3-6 8v6h-6z"/><path d="M20 44h4v8h-4zM40 44h4v8h-4z"/>`,
  /** Recurve bow — steppe, archery cultures. */
  bow: `<path d="M20 10c14 6 22 20 22 22S34 48 20 54" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M20 10 20 54" stroke="currentColor" stroke-width="2"/><path d="M20 32h30" stroke="currentColor" stroke-width="2"/><path d="m50 32-6-4v8z"/>`,
  /** Longship — Norse, maritime cultures. */
  longship: `<path d="M8 36h48c-3 8-11 12-24 12S11 44 8 36z"/><path d="M10 36c-2-6 0-8 4-10M54 36c2-6 0-8-4-10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M31 12h2v22h-2z"/><path d="M33 14h14l-14 8z"/>`,
  /** Outrigger canoe — Polynesia. */
  canoe: `<path d="M6 38h44c-2 6-9 9-22 9S8 44 6 38z"/><path d="M28 14h2v22h-2z"/><path d="M30 16c8 2 12 7 12 12H30z"/><path d="M10 46h40v3H10z"/>`,
  /** Moai head — Rapa Nui. */
  moai: `<path d="M22 12h20c2 0 3 2 3 4v26c0 6-3 10-13 10s-13-4-13-10V16c0-2 1-4 3-4z"/><path d="M24 26h6v4h-6zM34 26h6v4h-6z" fill="rgba(0,0,0,.45)"/><path d="M28 38h8v3h-8z" fill="rgba(0,0,0,.35)"/>`,
  /** Boomerang — Aboriginal Australia. */
  boomerang: `<path d="M12 48C12 26 26 12 48 12l-2 9c-16 1-25 10-26 26z" /><circle cx="30" cy="30" r="3" fill="rgba(0,0,0,.35)"/>`,
  /** Koru spiral — Māori, Celtic. */
  spiral: `<path d="M32 52c-11 0-20-9-20-20s9-20 20-20 18 8 18 18-7 16-16 16-14-6-14-14 5-12 12-12 10 4 10 10-3 8-8 8-6-3-6-6 2-4 4-4" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>`,
  /** Cross — Christian states. */
  cross: `<path d="M27 10h10v44H27z"/><path d="M12 24h40v10H12z"/>`,
  /** Ankh — Egypt. */
  ankh: `<path d="M32 8c7 0 12 5 12 11s-5 10-12 15c-7-5-12-9-12-15S25 8 32 8zm0 6a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/><path d="M29 32h6v24h-6z"/><path d="M18 38h28v6H18z"/>`,
  /** Obelisk — Aksum, Egypt. */
  obelisk: `<path d="M28 10h8l2 6v34h-12V16z"/><path d="M22 50h20v5H22z"/><path d="M28 22h8v2h-8zM28 30h8v2h-8zM28 38h8v2h-8z" fill="rgba(0,0,0,.35)"/>`,
  /** Stone enclosure wall — Great Zimbabwe. */
  enclosure: `<path d="M32 10a24 24 0 0 1 0 48 24 24 0 0 1 0-48zm0 7a17 17 0 1 0 0 34 17 17 0 0 0 0-34z" /><path d="M8 30h48v3H8zM8 38h48v3H8z" fill="rgba(0,0,0,.3)"/>`,
  /** Gold weight / trade scales — Sahelian empires. */
  scales: `<path d="M31 10h2v40h-2z"/><path d="M18 50h28v4H18z"/><path d="M12 22h40v3H12z"/><path d="M6 26a10 10 0 0 0 20 0zM38 26a10 10 0 0 0 20 0z"/>`,
  /** Elephant — South and Southeast Asia. */
  elephant: `<path d="M18 26c0-8 7-13 16-13s16 5 16 14v13h-8v-8h-4v8H18z"/><path d="M18 30c-6 0-10 5-10 11s4 11 8 11c2 0 3-2 2-4-2-3-3-5-3-8 0-4 2-6 5-7z"/><circle cx="38" cy="24" r="2.5" fill="rgba(0,0,0,.4)"/>`,
  /** Lion — Persia, Britain, Ethiopia. */
  lion: `<circle cx="32" cy="30" r="14"/><path d="M32 10 36 18l8-4-2 9 9 1-6 7 6 7-9 1 2 9-8-4-4 8-4-8-8 4 2-9-9-1 6-7-6-7 9-1-2-9 8 4z" opacity=".55"/><circle cx="27" cy="28" r="2" fill="rgba(0,0,0,.5)"/><circle cx="37" cy="28" r="2" fill="rgba(0,0,0,.5)"/>`,
  /** Condor / thunderbird — Andes, North America. */
  condor: `<path d="M32 22c3 0 5 2 5 5v4h-10v-4c0-3 2-5 5-5z"/><path d="M27 28 4 22l4 8-4 8 23-4zM37 28l23-6-4 8 4 8-23-4z"/><path d="M29 40h6l-3 12z"/>`,
  /** Jaguar mask — Mesoamerica. */
  jaguar: `<path d="M32 12c11 0 19 8 19 19 0 12-8 21-19 21s-19-9-19-21c0-11 8-19 19-19z"/><path d="M13 22 8 10l12 4zM51 22 56 10l-12 4z"/><circle cx="25" cy="30" r="3" fill="rgba(0,0,0,.5)"/><circle cx="39" cy="30" r="3" fill="rgba(0,0,0,.5)"/><path d="M26 42h12l-6 6z" fill="rgba(0,0,0,.4)"/>`,
  /** Sun disc — many cultures. */
  sun: `<circle cx="32" cy="32" r="12"/><g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13 13l6 6M45 45l6 6M51 13l-6 6M19 45l-6 6"/></g>`,
  /** Terraced field / agriculture — Andes, agrarian states. */
  terrace: `<path d="M8 46h48v6H8z"/><path d="M13 38h38v6H13z"/><path d="M18 30h28v6H18z"/><path d="M23 22h18v6H23z"/><path d="M28 14h8v6h-8z"/>`,
  /** Trade ship — maritime republics and colonial empires. */
  ship: `<path d="M6 40h52c-4 9-13 13-26 13S10 49 6 40z"/><path d="M31 8h2v30h-2z"/><path d="M33 10h13l-13 9zM33 22h11l-11 8z"/><path d="M18 24h11v14H18z" opacity=".5"/>`,
  /** Fortified tower — medieval Europe. */
  castle: `<path d="M12 24h6v-6h6v6h8v-6h6v6h8v-6h6v6h4v28H8V24z"/><path d="M28 38h8v14h-8z" fill="rgba(0,0,0,.4)"/>`,
  /** Crown — monarchies. */
  crown: `<path d="M10 24 20 36 32 16l12 20 10-12v22H10z"/><path d="M10 48h44v6H10z"/>`,
  /** Cuneiform tablet — writing cultures. */
  tablet: `<rect x="14" y="10" width="36" height="44" rx="4"/><g fill="rgba(0,0,0,.45)"><path d="M20 20h10v3H20zM34 20h10v3H34zM20 28h24v3H20zM20 36h16v3H20zM20 44h20v3H20z"/></g>`,
  /** Amphora / trade jar — Mediterranean. */
  amphora: `<path d="M26 10h12v6c6 4 10 11 10 19 0 11-7 19-16 19s-16-8-16-19c0-8 4-15 10-19z"/><path d="M18 24c-5 0-8 3-8 7s3 6 6 6M46 24c5 0 8 3 8 7s-3 6-6 6" fill="none" stroke="currentColor" stroke-width="3"/>`,
  /** Anchor / harbour — maritime trade states. */
  anchor: `<circle cx="32" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M29 22h6v32h-6z"/><path d="M18 28h28v5H18z"/><path d="M10 38c0 10 10 16 22 16s22-6 22-16h-6c0 7-7 10-16 10s-16-3-16-10z"/>`,
  /** Seven-branched lampstand — ancient Israel. */
  menorah: `<g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M32 16v36M24 18a8 8 0 0 0 16 0M17 18a15 15 0 0 0 30 0M10 18a22 22 0 0 0 44 0M22 54h20"/></g><g><circle cx="10" cy="12" r="2.6"/><circle cx="17" cy="12" r="2.6"/><circle cx="24" cy="12" r="2.6"/><circle cx="32" cy="10" r="2.6"/><circle cx="40" cy="12" r="2.6"/><circle cx="47" cy="12" r="2.6"/><circle cx="54" cy="12" r="2.6"/></g>`,

  // ---------- For the modern states ----------
  /** Five-pointed star — republics of the twentieth century. */
  star: `<path d="M32.0 10.0 37.4 25.6 53.9 25.9 40.7 35.8 45.5 51.6 32.0 42.2 18.5 51.6 23.3 35.8 10.1 25.9 26.6 25.6z"/>`,
  /** Raised torch — the United States. */
  torch: `<path d="M27 30h10l-3 24h-4z"/><path d="M22 25h20v5H22z"/><path d="M32 6c7 6 9 10 6 17H26c-4-6 1-9 2-12 1 2 2 3 3 3 1-2 2-5 1-8z"/>`,
  /** Maple leaf — Canada. */
  mapleLeaf: `<path d="M32 8l5 9 6-3-2 11 6-5 2 4 7-1-3 7 4 3-13 9 1 5-12-2v11h-2V45l-12 2 1-5-13-9 4-3-3-7 7 1 2-4 6 5-2-11 6 3z"/>`,
  /** Columnar cactus — Mexico. */
  cactus: `<path d="M27 54V15a5 5 0 0 1 10 0v39z"/><path d="M12 24a4 4 0 0 1 8 0v8h8v8h-9c-5 0-7-3-7-7zM52 18a4 4 0 0 0-8 0v10h-8v8h9c5 0 7-3 7-7z"/><path d="M16 54h32v3H16z"/>`,
  /** Cogwheel — industrial Germany. */
  gear: `<rect x="28" y="8" width="8" height="11" rx="1.5" transform="rotate(0 32 32)"/><rect x="28" y="8" width="8" height="11" rx="1.5" transform="rotate(45 32 32)"/><rect x="28" y="8" width="8" height="11" rx="1.5" transform="rotate(90 32 32)"/><rect x="28" y="8" width="8" height="11" rx="1.5" transform="rotate(135 32 32)"/><rect x="28" y="8" width="8" height="11" rx="1.5" transform="rotate(180 32 32)"/><rect x="28" y="8" width="8" height="11" rx="1.5" transform="rotate(225 32 32)"/><rect x="28" y="8" width="8" height="11" rx="1.5" transform="rotate(270 32 32)"/><rect x="28" y="8" width="8" height="11" rx="1.5" transform="rotate(315 32 32)"/><path d="M32 15a17 17 0 1 1 0 34 17 17 0 0 1 0-34zm0 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" fill-rule="evenodd"/>`,
  /** Date palm — Arabia. */
  palm: `<path d="M30 28h4l3 27H27z"/><path d="M32 28C26 16 15 14 8 21c9-1 14 2 17 7-8-1-14 3-15 11 6-6 13-8 22-9zM32 28c6-12 17-14 24-7-9-1-14 2-17 7 8-1 14 3 15 11-6-6-13-8-22-9z"/><path d="M32 28c-3-8-2-14 2-19 3 6 2 13-1 19z"/>`,
  /** Snow-capped peaks — highland countries. */
  mountain: `<path d="M4 50 24 18l9 14 6-8 21 26z"/><path d="M24 18l-7 11 5-2 3 4 3-3 3 1z" fill="rgba(255,255,255,.75)"/>`,
  /** War shield and spears — Kenya. */
  shield: `<path d="M12 8l40 48M52 8 12 56" stroke="currentColor" stroke-width="3"/><path d="M32 8c9 6 13 15 13 24s-4 18-13 24c-9-6-13-15-13-24S23 14 32 8z"/><path d="M32 16c4 4 6 10 6 16s-2 12-6 16c-4-4-6-10-6-16s2-12 6-16z" fill="rgba(0,0,0,.4)"/>`,
  /** Royal drum — the Great Lakes kingdoms. */
  drum: `<path d="M12 16h40l-9 36H21z"/><path d="M12 16h40v5H12z" fill="rgba(255,255,255,.45)"/><path d="M15 23l8 27M24 23l4 27M40 23l-4 27M49 23l-8 27" stroke="rgba(0,0,0,.4)" stroke-width="2"/>`,
  /** Broad-crowned tree — the rainforest. */
  tree: `<path d="M29 34h6l2 20H27z"/><path d="M32 8c7 0 11 4 12 9 6 0 10 4 10 9s-4 10-11 10H21c-7 0-11-5-11-10s4-9 10-9c1-5 5-9 12-9z"/>`,
  /** Cut diamond — South Africa. */
  gem: `<path d="M18 14h28l12 13-26 28L6 27z"/><path d="M6 27h52M18 14l6 13 8 28 8-28 6-13M24 27l8-13 8 13" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="2"/>`,
  /** Round felt tent — Mongolia. */
  yurt: `<path d="M8 34h48v18H8z"/><path d="M8 32c5-9 14-14 24-14s19 5 24 14z"/><path d="M28 14h8v5h-8z"/><path d="M27 38h10v14H27z" fill="rgba(0,0,0,.45)"/>`,
  /** The Southern Cross — Australia. */
  southernCross: `<path d="M32.0 5.0 33.6 9.7 38.7 9.8 34.7 12.9 36.1 17.7 32.0 14.8 27.9 17.7 29.3 12.9 25.3 9.8 30.4 9.7zM32.0 42.0 33.9 47.4 39.6 47.5 35.0 51.0 36.7 56.5 32.0 53.2 27.3 56.5 29.0 51.0 24.4 47.5 30.1 47.4zM15.0 23.0 16.6 27.7 21.7 27.8 17.7 30.9 19.1 35.7 15.0 32.8 10.9 35.7 12.3 30.9 8.3 27.8 13.4 27.7zM48.0 18.0 49.6 22.7 54.7 22.8 50.7 25.9 52.1 30.7 48.0 27.8 43.9 30.7 45.3 25.9 41.3 22.8 46.4 22.7zM40.0 31.0 40.9 33.7 43.8 33.8 41.5 35.5 42.4 38.2 40.0 36.6 37.6 38.2 38.5 35.5 36.2 33.8 39.1 33.7z"/>`,
  /** Interlocked halves — Korea. */
  taegeuk: `<path d="M32 10a22 22 0 0 1 0 44 11 11 0 0 1 0-22 11 11 0 0 0 0-22z"/><circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
} as const;

/** Circular emblem, tinted with the civilization's colour. */
export function renderEmblem(motif: MotifName, color: string): string {
  const body = MOTIFS[motif];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img">
  <defs>
    <radialGradient id="bg" cx="35%" cy="28%" r="80%">
      <stop offset="0%" stop-color="${color}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#0b1220" stop-opacity="0.98"/>
    </radialGradient>
  </defs>
  <circle cx="32" cy="32" r="32" fill="url(#bg)"/>
  <g fill="${color}" color="${color}">${body}</g>
</svg>`;
}
