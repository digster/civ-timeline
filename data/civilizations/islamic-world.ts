/** The caliphates and the great Islamic empires. */
import type { CivSource } from '../types';
import { blob, growing, holding, kf, outlines } from '../geometry';
import { LANDS } from '../lands';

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
    holdings: [
      holding('Syria', 1260, 1516, [1260, ...LANDS.syria]),
      holding('Hejaz', 1269, 1517, [1269, 39.6, 23.0, 1.7, 6.0, 32]),
    ],
  },
  {
    id: 'ottoman', name: 'Ottoman Empire', region: 'islamic-world', start: 1299, end: 1922,
    summary: 'It took Constantinople in 1453, besieged Vienna twice, and ruled three continents for six centuries before dissolving after the First World War.',
    territory: [
      kf(1299, blob(30.5, 39.9, 1.9, 1.5, { seed: 721 })),
      kf(1453, blob(29.0, 40.2, 8.0, 4.2, { seed: 721 })),
      kf(1550, blob(30.0, 41.0, 9.6, 5.4, { seed: 721 })),
      kf(1683, blob(30.0, 41.2, 9.8, 5.8, { seed: 721 })),
      kf(1850, blob(30.5, 40.2, 9.0, 4.4, { seed: 721 })),
      kf(1922, blob(LANDS.turkey[0], LANDS.turkey[1], LANDS.turkey[2], LANDS.turkey[3], { seed: 721 })),
    ],
    holdings: [
      holding('Hungary', 1541, 1699, [1541, 19.8, 46.7, 2.6, 1.6]),
      holding('Algiers', 1516, 1830, [1516, 4.0, 35.2, 5.5, 1.8]),
      holding('Syria and Iraq', 1517, 1918, [1517, 37.0, 34.2, 2.4, 2.6], [1550, 40.8, 33.8, 6.2, 3.2]),
      holding('Egypt', 1517, 1882, [1517, 30.8, 27.6, 3.4, 4.2]),
      holding('Hejaz', 1517, 1918, [1517, 39.6, 23.0, 1.7, 6.0, 32]),
      holding('Tripoli and Tunis', 1551, 1912, [1551, 15.0, 31.0, 6.5, 2.6, -10]),
    ],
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
  {
    id: 'morocco', name: 'Morocco', region: 'islamic-world', start: 789, end: 2025,
    summary: 'Founded around Fez by the Idrisids. Its Almoravid and Almohad dynasties ruled from the Sahara to Spain, and its armies crossed the desert to break Songhai in 1591. Still a kingdom, after a French protectorate from 1912 to 1956.',
    territory: outlines(
      [789, -5.4, 33.8, 1.8, 1.4], [1040, -6.0, 32.5, 3.0, 2.0], [1090, -5.0, 31.0, 5.5, 4.5],
      [1160, 0.0, 33.0, 10.0, 3.6], [1250, -5.5, 33.0, 4.0, 2.6], [1700, ...LANDS.morocco],
    ),
    holdings: [
      holding('Al-Andalus', 1090, 1228, [1090, -4.0, 37.8, 4.4, 2.2]),
    ],
  },
  {
    id: 'samanid', name: 'Samanid Empire', region: 'islamic-world', start: 819, end: 999,
    summary: 'Persian rulers of Bukhara and Samarkand, under whom Persian was reborn as a literary language and the young Avicenna read his way through a royal library.',
    territory: outlines([819, 66, 39.6, 3.0, 2.0], [920, 63, 38.0, 9.5, 5.2], [999, 65.5, 39.6, 3.6, 2.4]),
  },
  {
    id: 'ghaznavid', name: 'Ghaznavids & Ghurids', region: 'islamic-world', start: 977, end: 1215,
    summary: 'Two dynasties from the Afghan highlands. Mahmud of Ghazni raided India seventeen times for the wealth of its temples; Muhammad of Ghor came to stay, and opened the way for the Delhi Sultanate.',
    territory: outlines(
      [977, 68, 33.3, 2.4, 2.0], [1030, 64, 33.0, 11.0, 5.2], [1100, 69, 32.0, 6.0, 3.0],
      [1160, 67, 33.5, 4.0, 2.6], [1200, 68.5, 31.5, 10.0, 5.0], [1215, 66, 33.5, 4.0, 2.6],
    ),
  },
  {
    id: 'khwarazm', name: 'Khwarazmian Empire', region: 'islamic-world', start: 1077, end: 1231,
    summary: 'Masters of Persia and Central Asia for barely a generation. When one of its governors killed a Mongol trade mission, Genghis Khan destroyed the empire’s cities in 1220 and 1221.',
    territory: outlines(
      [1077, 60, 42, 2.6, 1.8], [1190, 60, 39.5, 7.0, 4.0], [1215, 59, 36.5, 12.5, 7.0],
      [1231, 57, 36.5, 8.0, 5.0],
    ),
  },
  {
    id: 'ayyubid', name: 'Ayyubid Sultanate', region: 'islamic-world', start: 1171, end: 1250,
    summary: 'Founded by Saladin, who ended Fatimid rule in Egypt, united it with Syria, and took Jerusalem back from the crusaders in 1187.',
    territory: outlines([1171, ...LANDS.egypt]),
    holdings: [
      holding('Syria', 1174, 1250, [1174, ...LANDS.syria]),
      holding('Hejaz and Yemen', 1174, 1229, [1174, 41.8, 19.5, 1.6, 6.5, 32]),
    ],
  },
  {
    id: 'afghanistan', name: 'Afghanistan', region: 'islamic-world', start: 1747, end: 2025,
    summary: 'Ahmad Shah Durrani built an empire from Khorasan to Kashmir in 1747. Its Afghan core outlasted three wars with Britain, a Soviet occupation and a twenty-year American-led one.',
    territory: outlines(
      [1747, 66, 32.5, 3.0, 2.4], [1772, 67.5, 32.5, 7.5, 4.6], [1826, 66.4, 33.8, 4.9, 3.4],
    ),
  },
  {
    id: 'turkmen', name: 'Black & White Sheep Turkmens', region: 'islamic-world', start: 1375, end: 1508,
    summary: 'Two rival confederations, the Qara Qoyunlu and Aq Qoyunlu, named for the sheep on their standards. They held Iraq, Armenia and western Persia in turn, until the Safavids replaced them.',
    territory: outlines(
      [1375, 43.5, 38.2, 3.0, 2.0], [1410, 45, 35.5, 5.0, 4.4], [1475, 47.5, 34.6, 8.0, 5.6],
      [1508, 44.5, 34.5, 4.0, 3.4],
    ),
  },
];
