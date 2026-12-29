/** The Pacific and Australia. */
import type { CivSource } from '../types';
import { growing } from '../geometry';

export const oceania: CivSource[] = [
  {
    id: 'aboriginal-australia', name: 'Aboriginal Australia', region: 'oceania', start: -3500, end: 2025,
    summary: 'The oldest continuous culture on earth, reaching back some 65,000 years — far beyond this timeline’s start — with law, land management and oral history intact.',
    territory: growing(134.0, -25.0, [
      { year: -3500, rx: 16.0, ry: 12.0 },
      { year: 1, rx: 16.0, ry: 12.0 },
      { year: 1788, rx: 16.0, ry: 12.0 },
      { year: 2025, rx: 10.0, ry: 8.0 },
    ], { seed: 1061, irregularity: 0.22 }),
  },
  {
    id: 'lapita', name: 'Lapita Culture', region: 'oceania', start: -1600, end: -500,
    summary: 'The seafarers whose distinctive dentate-stamped pottery marks the first human settlement of Remote Oceania — the ancestors of Polynesians.',
    // Kept west of the antimeridian: a blob spanning +/-180 is clamped flat
    // against the map edge rather than wrapping around it.
    maritime: true,
    territory: growing(158.0, -17.0, [
      { year: -1600, rx: 4.0, ry: 3.0 },
      { year: -1000, rx: 12.0, ry: 6.0 },
      { year: -500, rx: 8.0, ry: 4.0 },
    ], { seed: 1071, rotate: -20 }),
  },
  {
    id: 'polynesia', name: 'Polynesian Expansion', region: 'oceania', start: 900, end: 1800,
    summary: 'Navigators who crossed thousands of kilometres of open ocean using stars, swells and bird flight, settling the largest cultural area on the planet.',
    // The real Polynesian triangle spans the antimeridian (NZ to Hawaii to
    // Rapa Nui). Centred on eastern Polynesia so the shape renders whole;
    // see the note on stylisation in the credits panel.
    maritime: true,
    territory: growing(-143.0, -16.0, [
      { year: 900, rx: 8.0, ry: 7.0 },
      { year: 1200, rx: 20.0, ry: 15.0 },
      { year: 1800, rx: 19.0, ry: 14.0 },
    ], { seed: 1081, irregularity: 0.3 }),
  },
  {
    id: 'rapa-nui', name: 'Rapa Nui', region: 'oceania', start: 1200, end: 1868,
    summary: 'On one of the most isolated inhabited islands on earth, its people carved and moved nearly a thousand monumental moai.',
    maritime: true,
    territory: growing(-109.3, -27.1, [
      { year: 1200, rx: 0.9, ry: 0.7 },
      { year: 1500, rx: 1.4, ry: 1.1 },
      { year: 1868, rx: 0.9, ry: 0.7 },
    ], { seed: 1091, irregularity: 0.15 }),
  },
  {
    id: 'maori', name: 'Māori', region: 'oceania', start: 1300, end: 2025,
    summary: 'The last major landmass settled by humans. Māori developed fortified pā, intricate carving traditions, and a distinct culture in Aotearoa New Zealand.',
    territory: growing(172.6, -41.2, [
      { year: 1300, rx: 2.0, ry: 4.5 },
      { year: 1700, rx: 3.0, ry: 7.5 },
      { year: 1840, rx: 3.0, ry: 7.5 },
      { year: 2025, rx: 2.4, ry: 6.0 },
    ], { seed: 1101, rotate: -38, irregularity: 0.2 }),
  },
];
