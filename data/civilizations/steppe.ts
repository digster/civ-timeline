/** The Eurasian steppe: mobile empires that repeatedly reshaped the settled world. */
import type { CivSource } from '../types';
import { growing } from '../geometry';

export const steppe: CivSource[] = [
  {
    id: 'scythians', name: 'Scythians', region: 'steppe', start: -900, end: -300,
    summary: 'Mounted nomads of the Pontic steppe, famed for gold animal-style metalwork and for defeating Darius by simply refusing to stand and fight.',
    territory: growing(45.0, 48.0, [
      { year: -900, rx: 8.0, ry: 3.5 },
      { year: -600, rx: 18.0, ry: 5.5 },
      { year: -300, rx: 9.0, ry: 4.0 },
    ], { seed: 601, rotate: -5 }),
  },
  {
    id: 'xiongnu', name: 'Xiongnu Confederation', region: 'steppe', start: -209, end: 155,
    summary: 'The first steppe superpower, whose pressure on Han China drove the building of the Great Wall and, indirectly, the opening of the Silk Road.',
    territory: growing(105.0, 45.0, [
      { year: -209, rx: 12.0, ry: 4.5 },
      { year: -150, rx: 22.0, ry: 6.5 },
      { year: 155, rx: 11.0, ry: 4.5 },
    ], { seed: 611 }),
  },
  {
    id: 'gokturk', name: 'Göktürk Khaganate', region: 'steppe', start: 552, end: 744,
    summary: 'The first state to call itself Turk, spanning Manchuria to the Black Sea and leaving the Orkhon inscriptions — the oldest Turkic writing.',
    territory: growing(90.0, 47.0, [
      { year: 552, rx: 14.0, ry: 5.0 },
      { year: 600, rx: 30.0, ry: 7.5 },
      { year: 744, rx: 13.0, ry: 5.0 },
    ], { seed: 621 }),
  },
  {
    id: 'mongol', name: 'Mongol Empire', region: 'steppe', start: 1206, end: 1368,
    summary: 'The largest contiguous land empire ever assembled. Genghis Khan and his heirs conquered from Korea to Hungary and made overland Eurasian travel safe.',
    territory: growing(100.0, 46.0, [
      { year: 1206, rx: 12.0, ry: 5.0 },
      { year: 1240, rx: 32.0, ry: 9.0 },
      { year: 1279, rx: 48.0, ry: 12.0 },
      { year: 1368, rx: 20.0, ry: 7.0 },
    ], { seed: 631, rotate: -3 }),
  },
  {
    id: 'timurid', name: 'Timurid Empire', region: 'steppe', start: 1370, end: 1507,
    summary: 'Timur’s brutal conquests were matched by Samarkand’s brilliance: Ulugh Beg’s observatory produced star tables unequalled for two centuries.',
    territory: growing(65.0, 38.0, [
      { year: 1370, rx: 7.0, ry: 4.5 },
      { year: 1405, rx: 16.0, ry: 8.0 },
      { year: 1507, rx: 7.0, ry: 4.5 },
    ], { seed: 641, rotate: 10 }),
  },
];
