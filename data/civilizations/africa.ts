/** Africa beyond the Nile: Carthage, the Sahelian empires, and the south and east. */
import type { CivSource } from '../types';
import { growing, outlines } from '../geometry';
import { LANDS } from '../lands';

export const africa: CivSource[] = [
  {
    id: 'carthage', name: 'Carthage', region: 'africa', start: -814, end: -146,
    summary: 'A Phoenician colony that became the western Mediterranean’s dominant sea power, produced Hannibal, and was erased by Rome after three wars.',
    territory: growing(10.0, 35.5, [
      { year: -814, rx: 1.5, ry: 1.0 },
      { year: -500, rx: 6.0, ry: 2.5 },
      { year: -264, rx: 9.0, ry: 3.2 },
      { year: -146, rx: 3.5, ry: 1.6 },
    ], { seed: 811, rotate: -8 }),
  },
  {
    id: 'ghana-empire', name: 'Ghana Empire', region: 'africa', start: 300, end: 1240,
    summary: 'The first great Sahelian trading state, controlling the gold-for-salt trade across the Sahara and known to Arab writers as the land of gold.',
    territory: growing(-8.0, 16.0, [
      { year: 300, rx: 3.5, ry: 2.2 },
      { year: 1000, rx: 8.0, ry: 4.0 },
      { year: 1240, rx: 3.5, ry: 2.2 },
    ], { seed: 821 }),
  },
  {
    id: 'mali-empire', name: 'Mali Empire', region: 'africa', start: 1235, end: 1670,
    summary: 'Mansa Musa’s pilgrimage to Mecca in 1324 distributed so much gold it depressed Egyptian currency for years. Timbuktu became a centre of scholarship.',
    territory: growing(-5.0, 15.0, [
      { year: 1235, rx: 5.0, ry: 3.0 },
      { year: 1350, rx: 13.0, ry: 5.5 },
      { year: 1670, rx: 4.5, ry: 2.8 },
    ], { seed: 831 }),
  },
  {
    id: 'songhai', name: 'Songhai Empire', region: 'africa', start: 1464, end: 1591,
    summary: 'The largest state in African history by area, governing the Niger bend and the universities of Timbuktu until Moroccan gunpowder ended it.',
    territory: growing(0.0, 16.0, [
      { year: 1464, rx: 6.0, ry: 3.2 },
      { year: 1550, rx: 14.0, ry: 6.0 },
      { year: 1591, rx: 6.0, ry: 3.2 },
    ], { seed: 841 }),
  },
  {
    id: 'kanem-bornu', name: 'Kanem-Bornu', region: 'africa', start: 700, end: 1900,
    summary: 'A remarkably durable empire around Lake Chad, lasting twelve centuries by controlling the central Saharan trade routes.',
    territory: growing(15.0, 13.5, [
      { year: 700, rx: 3.0, ry: 2.4 },
      { year: 1200, rx: 7.0, ry: 4.5 },
      { year: 1600, rx: 6.0, ry: 4.0 },
      { year: 1900, rx: 3.5, ry: 2.6 },
    ], { seed: 851 }),
  },
  {
    id: 'benin', name: 'Kingdom of Benin', region: 'africa', start: 1180, end: 1897,
    summary: 'A West African state renowned for its brass and ivory sculpture and for a capital whose scale and walls astonished visiting Europeans.',
    territory: growing(5.8, 6.5, [
      { year: 1180, rx: 1.4, ry: 1.2 },
      { year: 1600, rx: 3.4, ry: 2.4 },
      { year: 1897, rx: 1.6, ry: 1.3 },
    ], { seed: 861 }),
  },
  {
    id: 'swahili-coast', name: 'Swahili Coast', region: 'africa', start: 800, end: 1500,
    summary: 'A chain of city-states — Kilwa, Mombasa, Zanzibar — trading gold and ivory across the Indian Ocean, and the birthplace of the Swahili language.',
    territory: growing(39.8, -7.5, [
      { year: 800, rx: 1.6, ry: 5.0 },
      { year: 1300, rx: 2.2, ry: 11.0 },
      { year: 1500, rx: 1.8, ry: 8.0 },
    ], { seed: 871, rotate: -20, irregularity: 0.2 }),
  },
  {
    id: 'great-zimbabwe', name: 'Great Zimbabwe', region: 'africa', start: 1100, end: 1450,
    summary: 'A stone city built without mortar, its walls enclosing a court that controlled the gold trade between the interior and the Swahili ports.',
    territory: growing(30.5, -19.5, [
      { year: 1100, rx: 2.0, ry: 1.8 },
      { year: 1300, rx: 4.5, ry: 3.8 },
      { year: 1450, rx: 2.0, ry: 1.8 },
    ], { seed: 881 }),
  },
  {
    id: 'kongo', name: 'Kingdom of Kongo', region: 'africa', start: 1390, end: 1857,
    summary: 'A centralised Central African kingdom that adopted Christianity and exchanged ambassadors with Portugal and the Vatican as a sovereign equal.',
    territory: growing(15.0, -6.0, [
      { year: 1390, rx: 2.5, ry: 2.5 },
      { year: 1550, rx: 5.0, ry: 5.0 },
      { year: 1857, rx: 2.2, ry: 2.2 },
    ], { seed: 891 }),
  },
  {
    id: 'ethiopia', name: 'Ethiopia', region: 'africa', start: 1270, end: 2025,
    summary: 'A Christian highland empire whose Solomonic dynasty claimed descent from Solomon and Sheba. It kept its independence through the Scramble for Africa, lost its last emperor in 1974, and is now Africa’s second most populous country.',
    territory: outlines([1270, 39.0, 11.0, 3.0, 3.0], [1500, 39.2, 9.8, 4.6, 4.8], [1900, ...LANDS.ethiopia]),
  },
  {
    id: 'zulu', name: 'Zulu Kingdom', region: 'africa', start: 1816, end: 1897,
    summary: 'Shaka’s military reforms built southern Africa’s most formidable army, which destroyed a British column at Isandlwana in 1879.',
    territory: growing(31.0, -28.5, [
      { year: 1816, rx: 1.6, ry: 1.4 },
      { year: 1840, rx: 3.2, ry: 2.6 },
      { year: 1897, rx: 1.8, ry: 1.5 },
    ], { seed: 911 }),
  },
  {
    id: 'mutapa', name: 'Kingdom of Mutapa', region: 'africa', start: 1430, end: 1760,
    summary: 'Heir to Great Zimbabwe on the plateau south of the Zambezi. It traded gold and ivory to the Swahili coast and then to the Portuguese, who wore down its independence.',
    territory: outlines([1430, 31, -17, 2.0, 1.4], [1520, 31.5, -17.2, 4.4, 2.6], [1760, 32, -16.4, 1.8, 1.2]),
  },
  {
    id: 'madagascar', name: 'Kingdom of Madagascar', region: 'africa', start: 1540, end: 1897,
    summary: 'The highland kingdom of Imerina, on an island settled by voyagers from Indonesia and East Africa. It ruled most of Madagascar in the nineteenth century, until France deposed its last queen in 1897.',
    territory: outlines(
      [1540, 47.4, -18.9, 0.8, 0.7], [1790, 47.4, -19, 1.2, 1.4], [1828, 46.8, -19.2, 2.2, 7.0, -18],
    ),
  },
  {
    id: 'ashanti', name: 'Asante Empire', region: 'africa', start: 1701, end: 1901,
    summary: 'A gold-rich forest empire whose unity was embodied in the Golden Stool. It fought a series of wars against Britain across the nineteenth century before its annexation in 1901.',
    territory: outlines([1701, -1.6, 6.7, 1.0, 0.8], [1820, -1.3, 7.6, 2.6, 2.6], [1901, -1.6, 6.9, 1.4, 1.1]),
  },
  {
    id: 'sokoto', name: 'Sokoto Caliphate', region: 'africa', start: 1804, end: 1903,
    summary: 'Founded in a religious revolution led by the scholar Usman dan Fodio, it became one of the largest states in Africa until Britain conquered it in 1903.',
    territory: outlines([1804, 6.5, 12.8, 2.0, 1.4], [1840, 9.0, 10.8, 5.2, 3.0], [1903, 8.5, 11.2, 4.4, 2.4]),
  },
  {
    id: 'congo-colony', name: 'Belgian Congo', region: 'africa', start: 1885, end: 1960,
    summary: 'King Leopold II of Belgium took the Congo as his personal property in 1885, and forced rubber collection under his rule cost millions of lives. After an international outcry it passed to the Belgian state in 1908.',
    territory: outlines([1885, ...LANDS.congo]),
  },
];
