/** The Eurasian steppe: mobile empires that repeatedly reshaped the settled world. */
import type { CivSource } from '../types';
import { growing, holding, outlines } from '../geometry';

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
    holdings: [
      holding('Persia and Mesopotamia', 1256, 1335, [1256, 51.0, 33.8, 11.5, 6.0, -10]),
      holding('Russian steppe', 1238, 1242, [1238, 47, 49.5, 13.0, 5.0]),
    ],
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
  {
    id: 'huns', name: 'Huns', region: 'steppe', start: 370, end: 469,
    summary: 'Horse archers whose arrival from the steppe drove the Goths and others into Roman lands. Attila took tribute from both halves of the empire; his own fell apart soon after his death in 453.',
    territory: outlines(
      [370, 45, 48, 8.0, 3.4], [420, 28, 48, 12.0, 4.4], [450, 22.5, 48, 14.0, 5.0], [469, 24, 47, 5.0, 2.6],
    ),
  },
  {
    id: 'tibet-empire', name: 'Tibetan Empire', region: 'steppe', start: 618, end: 842,
    summary: 'For two centuries the great rival of Tang China, which it drove from the oases of the Silk Road and whose capital it seized in 763. It took up Buddhism and a script of its own.',
    territory: outlines(
      [618, 91, 29.5, 3.0, 1.6], [700, 89, 32.0, 10.0, 4.4], [790, 89, 33.5, 12.5, 6.2],
      [842, 90, 31.5, 7.5, 3.2],
    ),
  },
  {
    id: 'khazar', name: 'Khazar Khaganate', region: 'steppe', start: 650, end: 969,
    summary: 'A Turkic trading power between the Black Sea and the Caspian that fought the Arab caliphate to a standstill in the Caucasus, and whose rulers adopted Judaism.',
    territory: outlines([650, 47, 45, 4.0, 2.6], [800, 43.0, 47.5, 9.5, 4.4], [969, 46, 45.5, 4.0, 2.6]),
  },
  {
    id: 'liao', name: 'Liao Dynasty', region: 'steppe', start: 916, end: 1125,
    summary: 'An empire of the Khitan, who governed nomads and farmers under separate laws and took yearly tribute from Song China. The old European name Cathay comes from theirs.',
    territory: outlines(
      [916, 119, 43.5, 5.0, 3.0], [1000, 113, 44.5, 13.0, 5.0], [1125, 115, 43.5, 10.0, 4.0],
    ),
  },
  {
    id: 'golden-horde', name: 'Golden Horde', region: 'steppe', start: 1242, end: 1502,
    summary: 'The western part of the Mongol Empire, ruled from the lower Volga. It took tribute from the princes of Russia for over two centuries before breaking up into rival khanates.',
    territory: outlines(
      [1242, 47, 49.5, 13.0, 5.0], [1350, 49, 50, 15.0, 5.6], [1395, 46, 49.5, 12.0, 5.0],
      [1502, 47, 48.5, 7.0, 3.6],
    ),
  },
  {
    id: 'bukhara', name: 'Khanate of Bukhara', region: 'steppe', start: 1500, end: 1868,
    summary: 'An Uzbek state around the old oasis cities of Bukhara and Samarkand, a centre of Islamic scholarship, which became a Russian protectorate in 1868.',
    territory: outlines([1500, 65.5, 40, 4.5, 3.0], [1598, 66, 38.5, 7.5, 4.6], [1868, 65.5, 39.6, 4.0, 2.4]),
  },
  {
    id: 'tibet', name: 'Tibet', region: 'steppe', start: 1642, end: 1951,
    summary: 'Ruled from Lhasa by the Dalai Lamas from 1642, under Qing protection from 1720 and in practice on its own from 1912, until China took control in 1951.',
    territory: outlines([1642, 89, 30.8, 8.4, 3.2]),
  },
  {
    id: 'avars', name: 'Avar Khaganate', region: 'steppe', start: 567, end: 805,
    summary: 'Steppe riders who settled the Carpathian basin, drove Slavic peoples into the Balkans, and besieged Constantinople in 626. Charlemagne broke their power in the 790s and carried off their treasure.',
    territory: outlines([567, 20.0, 46.8, 3.2, 1.9], [600, 20.6, 46.8, 5.2, 3.0], [805, 20.0, 46.8, 3.2, 1.9]),
  },
  {
    id: 'cumans', name: 'Cumans & Kipchaks', region: 'steppe', start: 1055, end: 1241,
    summary: 'A loose confederation of nomads that held the grasslands from the Danube to the Aral Sea for two centuries, raiding and marrying into the princely houses of Rus, until the Mongols swept them up.',
    territory: outlines([1055, 48, 48.5, 12.0, 4.4], [1120, 46, 48.6, 15.0, 4.8], [1241, 44, 48.4, 13.0, 4.4]),
    holdings: [
      holding('Lower Danube', 1090, 1241, [1090, 26.6, 45.2, 2.6, 1.2]),
    ],
  },
];
