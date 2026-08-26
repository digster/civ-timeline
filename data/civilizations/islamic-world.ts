/** The caliphates and the great Islamic empires. */
import type { CivSource } from '../types';
import { growing } from '../geometry';

export const islamicWorld: CivSource[] = [
  {
    id: 'rashidun', name: 'Rashidun Caliphate', region: 'islamic-world', start: 632, end: 661,
    summary: 'In three decades the first caliphs took Persia and Byzantium’s southern provinces — one of the fastest territorial expansions in recorded history.',
    territory: growing(42.0, 27.0, [
      { year: 632, rx: 5.0, ry: 4.0 },
      { year: 650, rx: 18.0, ry: 9.0 },
      { year: 661, rx: 20.0, ry: 10.0 },
    ], { seed: 651, rotate: 10 }),
  },
  {
    id: 'umayyad', name: 'Umayyad Caliphate', region: 'islamic-world', start: 661, end: 750,
    summary: 'From Damascus it ruled from the Atlantic to the Indus — the largest empire the world had seen — before falling to the Abbasid revolution.',
    territory: growing(30.0, 30.0, [
      { year: 661, rx: 22.0, ry: 10.0 },
      { year: 720, rx: 34.0, ry: 12.5 },
      { year: 750, rx: 30.0, ry: 11.5 },
    ], { seed: 661, rotate: 5 }),
  },
  {
    id: 'abbasid', name: 'Abbasid Caliphate', region: 'islamic-world', start: 750, end: 1258,
    summary: 'Baghdad’s House of Wisdom translated and extended Greek, Persian and Indian learning. Algebra, optics and the modern numeral system come from this world.',
    territory: growing(44.0, 32.0, [
      { year: 750, rx: 24.0, ry: 11.0 },
      { year: 850, rx: 22.0, ry: 10.0 },
      { year: 1100, rx: 8.0, ry: 5.0 },
      { year: 1258, rx: 4.0, ry: 3.0 },
    ], { seed: 671, rotate: 5 }),
  },
  {
    id: 'al-andalus', name: 'Al-Andalus', region: 'islamic-world', start: 711, end: 1492,
    summary: 'Islamic Iberia, where Córdoba became Europe’s largest city and Muslim, Jewish and Christian scholars transmitted classical learning back to the Latin west.',
    territory: growing(-4.5, 37.5, [
      { year: 711, rx: 4.5, ry: 3.2 },
      { year: 950, rx: 5.0, ry: 3.6 },
      { year: 1250, rx: 2.0, ry: 1.4 },
      { year: 1492, rx: 0.9, ry: 0.7 },
    ], { seed: 681, rotate: -20 }),
  },
  {
    id: 'fatimid', name: 'Fatimid Caliphate', region: 'islamic-world', start: 909, end: 1171,
    summary: 'An Ismaili Shia caliphate that founded Cairo and al-Azhar, still one of the oldest continuously operating universities in the world.',
    territory: growing(25.0, 28.0, [
      { year: 909, rx: 7.0, ry: 4.0 },
      { year: 1000, rx: 15.0, ry: 6.5 },
      { year: 1171, rx: 6.0, ry: 4.0 },
    ], { seed: 691, rotate: -5 }),
  },
  {
    id: 'seljuk', name: 'Seljuk Empire', region: 'islamic-world', start: 1037, end: 1194,
    summary: 'Turkic sultans who took Baghdad, crushed Byzantium at Manzikert — provoking the First Crusade — and opened Anatolia to Turkish settlement.',
    territory: growing(52.0, 35.0, [
      { year: 1037, rx: 8.0, ry: 4.5 },
      { year: 1092, rx: 20.0, ry: 8.0 },
      { year: 1194, rx: 8.0, ry: 4.5 },
    ], { seed: 701, rotate: 5 }),
  },
  {
    id: 'mamluk', name: 'Mamluk Sultanate', region: 'islamic-world', start: 1250, end: 1517,
    summary: 'A state ruled by former slave-soldiers that stopped the Mongols at Ain Jalut and ended the Crusader presence in the Levant.',
    territory: growing(33.0, 28.5, [
      { year: 1250, rx: 5.0, ry: 4.5 },
      { year: 1350, rx: 7.5, ry: 6.5 },
      { year: 1517, rx: 5.5, ry: 5.0 },
    ], { seed: 711, rotate: 15 }),
  },
  {
    id: 'ottoman', name: 'Ottoman Empire', region: 'islamic-world', start: 1299, end: 1922,
    summary: 'It took Constantinople in 1453, besieged Vienna twice, and ruled three continents for six centuries before dissolving after the First World War.',
    territory: growing(32.0, 38.0, [
      { year: 1299, rx: 2.5, ry: 1.8 },
      { year: 1453, rx: 9.0, ry: 5.5 },
      { year: 1683, rx: 20.0, ry: 10.0 },
      { year: 1900, rx: 11.0, ry: 6.5 },
      { year: 1922, rx: 6.0, ry: 4.0 },
    ], { seed: 721, rotate: 8 }),
  },
  {
    id: 'safavid', name: 'Safavid Empire', region: 'islamic-world', start: 1501, end: 1736,
    summary: 'It made Twelver Shia Islam the religion of Iran — the decisive fact of Iranian identity ever since — and rebuilt Isfahan as a showpiece capital.',
    territory: growing(52.0, 33.0, [
      { year: 1501, rx: 8.0, ry: 5.0 },
      { year: 1600, rx: 14.0, ry: 8.0 },
      { year: 1736, rx: 8.0, ry: 5.0 },
    ], { seed: 731, rotate: 8 }),
  },
];
