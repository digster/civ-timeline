/** Mainland and maritime Southeast Asia. */
import type { CivSource } from '../types';
import { growing } from '../geometry';

export const southeastAsia: CivSource[] = [
  {
    id: 'champa', name: 'Champa', region: 'southeast-asia', start: 192, end: 1832,
    summary: 'A string of Hindu-Buddhist maritime principalities along the Vietnamese coast, famed for brick towers and for sixteen centuries of resistance to Dai Viet.',
    territory: growing(108.8, 13.5, [
      { year: 192, rx: 1.2, ry: 2.5 },
      { year: 900, rx: 1.8, ry: 4.5 },
      { year: 1471, rx: 1.0, ry: 2.0 },
      { year: 1832, rx: 0.7, ry: 1.3 },
    ], { seed: 741, rotate: -25, irregularity: 0.2 }),
  },
  {
    id: 'srivijaya', name: 'Srivijaya', region: 'southeast-asia', start: 650, end: 1288,
    summary: 'A Buddhist thalassocracy on Sumatra that controlled the Malacca and Sunda straits, and served as a major centre of Buddhist learning.',
    territory: growing(104.0, -1.0, [
      { year: 650, rx: 3.0, ry: 2.5 },
      { year: 900, rx: 8.0, ry: 5.0 },
      { year: 1288, rx: 3.0, ry: 2.5 },
    ], { seed: 751, rotate: -35 }),
  },
  {
    id: 'khmer', name: 'Khmer Empire', region: 'southeast-asia', start: 802, end: 1431,
    summary: 'Builders of Angkor, the largest pre-industrial urban complex on earth, sustained by a vast hydraulic network of reservoirs and canals.',
    territory: growing(104.5, 13.0, [
      { year: 802, rx: 3.0, ry: 2.4 },
      { year: 1150, rx: 7.5, ry: 5.0 },
      { year: 1431, rx: 3.0, ry: 2.4 },
    ], { seed: 761 }),
  },
  {
    id: 'pagan', name: 'Pagan Kingdom', region: 'southeast-asia', start: 849, end: 1297,
    summary: 'The first unification of Burma, which built over ten thousand Buddhist temples on a single plain — some two thousand still stand.',
    territory: growing(95.5, 21.0, [
      { year: 849, rx: 2.2, ry: 2.6 },
      { year: 1150, rx: 4.5, ry: 5.5 },
      { year: 1297, rx: 2.2, ry: 2.6 },
    ], { seed: 771 }),
  },
  {
    id: 'dai-viet', name: 'Dai Viet', region: 'southeast-asia', start: 939, end: 1804,
    summary: 'Vietnam’s long independent era after a millennium of Chinese rule, which repelled three Mongol invasions and expanded steadily southward.',
    territory: growing(105.8, 20.0, [
      { year: 939, rx: 1.8, ry: 2.0 },
      { year: 1400, rx: 2.4, ry: 3.4 },
      { year: 1700, rx: 2.6, ry: 5.5 },
      { year: 1804, rx: 2.6, ry: 6.0 },
    ], { seed: 781, rotate: -20, irregularity: 0.2 }),
  },
  {
    id: 'majapahit', name: 'Majapahit', region: 'southeast-asia', start: 1293, end: 1527,
    summary: 'A Javanese empire that claimed authority across the Indonesian archipelago and is remembered as a precedent for modern Indonesian unity.',
    territory: growing(112.5, -7.5, [
      { year: 1293, rx: 3.0, ry: 1.8 },
      { year: 1350, rx: 9.0, ry: 3.5 },
      { year: 1527, rx: 3.0, ry: 1.8 },
    ], { seed: 791 }),
  },
  {
    id: 'ayutthaya', name: 'Ayutthaya', region: 'southeast-asia', start: 1351, end: 1767,
    summary: 'A Siamese kingdom whose cosmopolitan capital hosted Persian, Japanese and European traders, until its destruction by the Burmese.',
    territory: growing(100.5, 15.0, [
      { year: 1351, rx: 2.4, ry: 2.4 },
      { year: 1600, rx: 4.5, ry: 4.5 },
      { year: 1767, rx: 2.6, ry: 2.6 },
    ], { seed: 801 }),
  },
];
