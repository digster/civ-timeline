/** The Indian subcontinent. */
import type { CivSource } from '../types';
import { growing, outlines } from '../geometry';
import { LANDS } from '../lands';

export const southAsia: CivSource[] = [
  {
    id: 'indus', name: 'Indus Valley Civilization', region: 'south-asia', start: -3300, end: -1300,
    summary: 'The largest Bronze Age civilization by area, with grid-planned cities, standardised bricks and covered drains — and a script nobody has yet deciphered.',
    territory: growing(70.5, 26.5, [
      { year: -3300, rx: 3.0, ry: 2.4 },
      { year: -2600, rx: 7.0, ry: 5.0 },
      { year: -1900, rx: 6.0, ry: 4.4 },
      { year: -1300, rx: 2.5, ry: 2.0 },
    ], { seed: 391, rotate: 30 }),
  },
  {
    id: 'vedic', name: 'Vedic India', region: 'south-asia', start: -1500, end: -500,
    summary: 'The age of the Vedas, composed and transmitted orally in Sanskrit. Pastoral clans on the Ganges plain gradually formed the first Indian kingdoms.',
    territory: growing(77.0, 28.5, [
      { year: -1500, rx: 3.5, ry: 2.2 },
      { year: -1000, rx: 6.5, ry: 3.4 },
      { year: -500, rx: 8.0, ry: 3.8 },
    ], { seed: 401, rotate: -15 }),
  },
  {
    id: 'maurya', name: 'Maurya Empire', region: 'south-asia', start: -322, end: -185,
    summary: 'The first empire to unify nearly all of India. Ashoka renounced war after Kalinga and spread Buddhism through edicts carved on rocks and pillars.',
    territory: growing(79.0, 23.0, [
      { year: -322, rx: 6.0, ry: 4.5 },
      { year: -260, rx: 12.5, ry: 9.0 },
      { year: -185, rx: 6.5, ry: 5.0 },
    ], { seed: 411 }),
  },
  {
    id: 'satavahana', name: 'Satavahana Dynasty', region: 'south-asia', start: -230, end: 220,
    summary: 'Rulers of the Deccan who linked northern and southern India, patronised Buddhist rock-cut caves, and traded briskly with Rome.',
    territory: growing(77.5, 18.0, [
      { year: -230, rx: 4.0, ry: 2.6 },
      { year: 100, rx: 8.5, ry: 4.2 },
      { year: 220, rx: 4.5, ry: 2.8 },
    ], { seed: 421, rotate: -10 }),
  },
  {
    id: 'gupta', name: 'Gupta Empire', region: 'south-asia', start: 320, end: 550,
    summary: 'A classical golden age: the decimal place-value system and the concept of zero, Kalidasa’s poetry, and Aryabhata calculating the earth’s circumference.',
    territory: growing(80.0, 25.0, [
      { year: 320, rx: 5.0, ry: 3.5 },
      { year: 400, rx: 10.0, ry: 6.0 },
      { year: 550, rx: 5.0, ry: 3.5 },
    ], { seed: 431, rotate: -12 }),
  },
  {
    id: 'chola', name: 'Chola Empire', region: 'south-asia', start: 848, end: 1279,
    summary: 'A Tamil maritime power that projected naval force as far as Srivijaya, built towering granite temples, and ran remarkably democratic village assemblies.',
    territory: growing(79.0, 11.5, [
      { year: 848, rx: 2.0, ry: 2.0 },
      { year: 1030, rx: 5.5, ry: 5.5 },
      { year: 1279, rx: 2.4, ry: 2.4 },
    ], { seed: 441 }),
  },
  {
    id: 'delhi-sultanate', name: 'Delhi Sultanate', region: 'south-asia', start: 1206, end: 1526,
    summary: 'Turkic-Afghan sultans who ruled much of India for three centuries, repelled the Mongols, and fused Persian and Indian architectural traditions.',
    territory: growing(77.5, 26.0, [
      { year: 1206, rx: 4.5, ry: 3.0 },
      { year: 1330, rx: 11.0, ry: 7.5 },
      { year: 1526, rx: 4.5, ry: 3.0 },
    ], { seed: 451, rotate: -10 }),
  },
  {
    id: 'vijayanagara', name: 'Vijayanagara Empire', region: 'south-asia', start: 1336, end: 1646,
    summary: 'A southern Hindu empire whose capital Hampi astonished foreign visitors as one of the world’s largest cities, before its catastrophic defeat at Talikota.',
    territory: growing(76.5, 14.5, [
      { year: 1336, rx: 3.0, ry: 2.6 },
      { year: 1520, rx: 6.0, ry: 5.0 },
      { year: 1646, rx: 2.6, ry: 2.2 },
    ], { seed: 461 }),
  },
  {
    id: 'mughal', name: 'Mughal Empire', region: 'south-asia', start: 1526, end: 1857,
    summary: 'Descendants of Timur who ruled most of the subcontinent, presided over perhaps a quarter of world GDP, and built the Taj Mahal.',
    territory: growing(78.0, 24.5, [
      { year: 1526, rx: 5.0, ry: 3.4 },
      { year: 1605, rx: 9.5, ry: 6.5 },
      { year: 1700, rx: 12.5, ry: 9.0 },
      { year: 1857, rx: 3.0, ry: 2.2 },
    ], { seed: 471, rotate: -8 }),
  },
  {
    id: 'maratha', name: 'Maratha Confederacy', region: 'south-asia', start: 1674, end: 1818,
    summary: 'Shivaji’s guerrilla state grew into the power that broke Mughal dominance and controlled most of India before losing to the British.',
    territory: growing(75.0, 18.5, [
      { year: 1674, rx: 3.0, ry: 2.4 },
      { year: 1760, rx: 10.0, ry: 6.5 },
      { year: 1818, rx: 3.5, ry: 2.6 },
    ], { seed: 481, rotate: 15 }),
  },
  {
    id: 'tamil', name: 'Tamil Kingdoms', region: 'south-asia', start: -300, end: 848,
    summary: 'The Cheras, early Cholas and Pandyas, and later the Pallavas: rival kingdoms of the far south with a great classical literature, and a trade in pepper and pearls that reached Rome.',
    territory: outlines(
      [-300, 78.3, 10.8, 2.4, 2.6], [600, 78.6, 11.5, 2.6, 3.2], [848, 78.5, 10.8, 2.2, 2.6],
    ),
  },
  {
    id: 'sinhalese', name: 'Sinhalese Kingdoms', region: 'south-asia', start: -377, end: 1815,
    summary: 'The kingdoms of Sri Lanka, from Anuradhapura, with its vast reservoirs and stupas, to Kandy, which held out in the hills against the Portuguese and Dutch until the British took it in 1815.',
    territory: outlines(
      [-377, 80.6, 8.2, 0.9, 1.1], [1150, ...LANDS.ceylon], [1500, ...LANDS.ceylon],
      [1660, 80.7, 7.3, 0.8, 0.8],
    ),
  },
  {
    id: 'kushan', name: 'Kushan Empire', region: 'south-asia', start: 30, end: 375,
    summary: 'Descended from steppe nomads, the Kushans joined Bactria to northern India, grew rich on the Silk Road between Rome and China, and helped carry Buddhism into Central Asia.',
    territory: outlines(
      [30, 67.5, 37.0, 4.0, 2.8], [127, 71.5, 32.5, 9.0, 8.0, -35], [240, 71.0, 33.0, 7.0, 6.0, -35],
      [375, 72.0, 33.5, 2.4, 1.8],
    ),
  },
  {
    id: 'harsha', name: 'Harsha’s Empire', region: 'south-asia', start: 606, end: 647,
    summary: 'King Harsha briefly reunited northern India from his capital at Kannauj, as the Chinese pilgrim Xuanzang recorded. It fell apart at his death.',
    territory: outlines([606, 77.0, 29.0, 2.4, 1.8], [625, 81.0, 26.0, 7.6, 3.4, -10]),
  },
  {
    id: 'pratihara', name: 'Pratiharas & Rajput Kingdoms', region: 'south-asia', start: 730, end: 1192,
    summary: 'Kings who ruled northern India from Kannauj and checked the advance of the Arabs from Sindh, and the Rajput clans that followed them, too divided to stop the Ghurids in 1192.',
    territory: outlines(
      [730, 75.6, 26.6, 4.0, 3.0], [860, 77.5, 26.5, 7.4, 3.8], [1036, 76.5, 26.5, 5.8, 3.2],
      [1192, 76.5, 26.8, 5.0, 3.0],
    ),
  },
  {
    id: 'pala', name: 'Pala Empire', region: 'south-asia', start: 750, end: 1161,
    summary: 'Buddhist rulers of Bengal and Bihar, patrons of the great universities of Nalanda and Vikramashila, whose teachers carried Buddhism to Tibet.',
    territory: outlines(
      [750, 88.8, 24.2, 2.2, 1.8], [820, 86.0, 25.0, 6.0, 2.4], [1161, 87.5, 24.6, 2.6, 1.6],
    ),
  },
  {
    id: 'nayaks', name: 'Nayak Kingdoms', region: 'south-asia', start: 1529, end: 1736,
    summary: 'Governors of Vijayanagara who became kings in their own right as that empire fell, and raised the towering gateways of the Meenakshi temple at Madurai.',
    territory: outlines([1529, 78.2, 9.9, 1.0, 1.2], [1600, 78.5, 10.6, 1.8, 2.4]),
  },
];
