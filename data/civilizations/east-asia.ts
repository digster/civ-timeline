/** China, Korea and Japan. */
import type { CivSource } from '../types';
import { blob, growing, holding, kf, outlines } from '../geometry';
import { LANDS } from '../lands';

export const eastAsia: CivSource[] = [
  {
    id: 'shang', name: 'Shang Dynasty', region: 'east-asia', start: -1600, end: -1046,
    summary: 'The first Chinese dynasty confirmed by archaeology. Its oracle-bone inscriptions are the earliest known Chinese writing, and its bronzes are unmatched.',
    territory: growing(114.0, 35.0, [
      { year: -1600, rx: 3.0, ry: 2.4 },
      { year: -1300, rx: 5.5, ry: 4.0 },
      { year: -1046, rx: 4.0, ry: 3.0 },
    ], { seed: 491 }),
  },
  {
    id: 'zhou', name: 'Zhou Dynasty', region: 'east-asia', start: -1046, end: -256,
    summary: 'The longest dynasty in Chinese history. It introduced the Mandate of Heaven and, as central power decayed, hosted Confucius, Laozi and the Hundred Schools.',
    territory: growing(112.0, 34.0, [
      { year: -1046, rx: 5.0, ry: 3.6 },
      { year: -700, rx: 8.0, ry: 5.5 },
      { year: -400, rx: 9.0, ry: 6.0 },
      { year: -256, rx: 7.0, ry: 4.8 },
    ], { seed: 501 }),
  },
  {
    id: 'qin', name: 'Qin Dynasty', region: 'east-asia', start: -221, end: -206,
    summary: 'Fifteen brutal years that created China: one script, one currency, one axle width, the first Great Wall, and the Terracotta Army guarding its founder.',
    territory: growing(109.0, 34.0, [
      { year: -221, rx: 8.0, ry: 5.5 },
      { year: -210, rx: 10.5, ry: 7.0 },
      { year: -206, rx: 9.0, ry: 6.0 },
    ], { seed: 511 }),
  },
  {
    id: 'han', name: 'Han Dynasty', region: 'east-asia', start: -206, end: 220,
    summary: 'China’s formative empire — Confucian bureaucracy, the civil service exam, paper, and the opening of the Silk Road. Chinese people still call themselves Han.',
    territory: growing(110.0, 34.0, [
      { year: -206, rx: 9.0, ry: 6.0 },
      { year: -100, rx: 15.0, ry: 8.5 },
      { year: 100, rx: 16.0, ry: 9.0 },
      { year: 220, rx: 11.0, ry: 7.0 },
    ], { seed: 521, rotate: -8 }),
  },
  {
    id: 'tang', name: 'Tang Dynasty', region: 'east-asia', start: 618, end: 907,
    summary: 'A cosmopolitan golden age. Chang’an was the world’s largest city, block printing spread literacy, and Li Bai and Du Fu wrote China’s greatest poetry.',
    territory: growing(109.0, 34.5, [
      { year: 618, rx: 10.0, ry: 6.5 },
      { year: 750, rx: 19.0, ry: 10.0 },
      { year: 907, rx: 11.0, ry: 7.0 },
    ], { seed: 531, rotate: -10 }),
  },
  {
    id: 'song', name: 'Song Dynasty', region: 'east-asia', start: 960, end: 1279,
    summary: 'An era of astonishing invention: gunpowder weapons, the magnetic compass, movable type, paper money, and the world’s first industrial-scale iron production.',
    territory: growing(116.0, 31.0, [
      { year: 960, rx: 8.5, ry: 6.0 },
      { year: 1100, rx: 10.0, ry: 7.0 },
      { year: 1150, rx: 7.0, ry: 5.0 },
      { year: 1279, rx: 5.0, ry: 3.5 },
    ], { seed: 541 }),
  },
  {
    id: 'yuan', name: 'Yuan Dynasty', region: 'east-asia', start: 1271, end: 1368,
    summary: 'Kublai Khan’s Mongol dynasty ruled all China for the first time under foreign conquerors, and hosted Marco Polo at a court of unprecedented reach.',
    territory: growing(112.0, 38.0, [
      { year: 1271, rx: 14.0, ry: 8.0 },
      { year: 1300, rx: 19.0, ry: 10.5 },
      { year: 1368, rx: 12.0, ry: 7.0 },
    ], { seed: 551, rotate: -5 }),
  },
  {
    id: 'ming', name: 'Ming Dynasty', region: 'east-asia', start: 1368, end: 1644,
    summary: 'Native rule restored. Zheng He’s treasure fleets reached Africa, the Forbidden City rose, and the Great Wall took the form we see today.',
    territory: growing(114.0, 33.0, [
      { year: 1368, rx: 11.0, ry: 7.5 },
      { year: 1450, rx: 14.0, ry: 9.0 },
      { year: 1644, rx: 12.0, ry: 8.0 },
    ], { seed: 561, rotate: -6 }),
  },
  {
    id: 'qing', name: 'Qing Dynasty', region: 'east-asia', start: 1644, end: 1912,
    summary: 'Manchu rulers doubled China’s territory and population, then met industrialised Europe on disastrous terms. China’s last imperial dynasty.',
    territory: growing(110.0, 38.0, [
      { year: 1644, rx: 14.0, ry: 8.5 },
      { year: 1760, rx: 22.0, ry: 12.0 },
      { year: 1900, rx: 19.0, ry: 11.0 },
      { year: 1912, rx: 17.0, ry: 10.0 },
    ], { seed: 571, rotate: -8 }),
  },
  {
    id: 'korea', name: 'Korean Kingdoms', region: 'east-asia', start: -57, end: 1910,
    summary: 'From Goguryeo through Silla and Goryeo to Joseon: a continuous civilization that invented movable metal type and the Hangul alphabet.',
    territory: growing(127.5, 37.5, [
      { year: -57, rx: 1.8, ry: 2.5 },
      { year: 700, rx: 2.6, ry: 3.6 },
      { year: 1400, rx: 2.4, ry: 3.4 },
      { year: 1910, rx: 2.4, ry: 3.4 },
    ], { seed: 581, irregularity: 0.2 }),
  },
  {
    id: 'japan', name: 'Japan', region: 'east-asia', start: 250, end: 2025,
    summary: 'From the Yamato court through Heian courtly culture to seven centuries of samurai rule and two and a half of deliberate isolation, ended by the Meiji era’s rush to industry and empire.',
    // The islands run south-west to north-east, and were gathered in that order.
    territory: [
      kf(250, blob(134.0, 34.5, 3.6, 1.8, { seed: 591, rotate: 10 })),
      kf(800, blob(135.8, 35.4, 2.6, 6.6, { seed: 591, rotate: -52 })),
      kf(1600, blob(136.5, 36.2, 2.8, 7.4, { seed: 591, rotate: -48 })),
      kf(1870, blob(137.8, 38.0, 3.2, 9.4, { seed: 591, rotate: -42 })),
      kf(2025, blob(137.8, 38.0, 3.2, 9.4, { seed: 591, rotate: -42 })),
    ],
    holdings: [
      holding('Taiwan', 1895, 1945, [1895, ...LANDS.taiwan]),
      holding('Korea', 1910, 1945, [1910, ...LANDS.korea]),
      holding('Manchuria', 1932, 1945, [1932, ...LANDS.manchuria]),
      holding('Occupied China', 1937, 1945, [1937, 116.5, 38.5, 3.0, 2.6], [1940, 116.0, 33.5, 4.6, 7.5]),
      holding('Occupied Indochina', 1940, 1945, [1940, ...LANDS.indochina]),
      holding('Occupied Burma', 1942, 1945, [1942, ...LANDS.burma]),
      holding('Occupied Philippines', 1942, 1945, [1942, ...LANDS.philippines]),
      holding('Occupied Sumatra', 1942, 1945, [1942, ...LANDS.sumatra]),
      holding('Occupied Java', 1942, 1945, [1942, ...LANDS.java]),
      holding('Occupied Borneo', 1942, 1945, [1942, ...LANDS.borneo]),
    ],
  },
  {
    id: 'three-kingdoms', name: 'Three Kingdoms & Jin', region: 'east-asia', start: 220, end: 420,
    summary: 'Han China split between Wei, Shu and Wu, an age of warlords and strategists retold in China’s best-loved historical novel. The Jin dynasty reunited it in 280, then lost the north to invaders.',
    territory: outlines(
      [220, 111, 33, 11.5, 8.0], [300, 111, 33.3, 12.5, 8.4], [320, 113.5, 28.5, 9.0, 5.6],
      [420, 113.5, 28.5, 9.0, 5.6],
    ),
  },
  {
    id: 'northern-southern', name: 'Northern & Southern Dynasties', region: 'east-asia', start: 386, end: 589,
    summary: 'Dynasties of nomad descent ruled the north while Chinese courts held the south. Buddhism flourished under both, and carved the great cave temples of Yungang and Longmen.',
    territory: outlines(
      [386, 112.5, 39.5, 4.0, 2.4], [425, 112, 35.0, 10.0, 6.0], [440, 111.5, 32.5, 12.0, 9.0],
    ),
  },
  {
    id: 'sui', name: 'Sui Dynasty', region: 'east-asia', start: 581, end: 618,
    summary: 'It reunited China after almost three centuries, dug the Grand Canal, and wore itself out within two generations. The Tang inherited the result.',
    territory: outlines([581, 110, 35, 8.0, 4.6], [590, 110.5, 32.5, 12.5, 9.0]),
  },
  {
    id: 'jin-jurchen', name: 'Jurchen Jin Dynasty', region: 'east-asia', start: 1115, end: 1234,
    summary: 'Jurchens from the forests of Manchuria who overthrew the Liao and then, in 1127, drove the Song court out of northern China. The Mongols destroyed them in turn.',
    territory: outlines(
      [1115, 126, 45.5, 3.0, 3.0], [1130, 117, 40.5, 9.0, 8.0], [1215, 113.5, 36.0, 6.0, 4.0],
      [1234, 113.5, 34.5, 4.5, 3.0],
    ),
  },
];
