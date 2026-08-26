/** Europe, from Aegean palace cultures to the modern nation-states. */
import type { CivSource } from '../types';
import { growing, kf, blob } from '../geometry';

export const europe: CivSource[] = [
  {
    id: 'minoan', name: 'Minoan Civilization', region: 'europe', start: -3000, end: -1450,
    summary: 'Europe’s first advanced civilization, on Crete. Palace complexes, frescoed bulls and an undeciphered script — weakened by the Thera eruption and absorbed by the Mycenaeans.',
    territory: growing(25.0, 35.3, [
      { year: -3000, rx: 1.2, ry: 0.6 },
      { year: -1900, rx: 2.6, ry: 1.1 },
      { year: -1450, rx: 1.6, ry: 0.7 },
    ], { seed: 191, irregularity: 0.2 }),
  },
  {
    id: 'mycenaean', name: 'Mycenaean Greece', region: 'europe', start: -1750, end: -1050,
    summary: 'Warrior kings in cyclopean citadels, writing Greek in Linear B. The world of the Iliad, ended by the Bronze Age Collapse.',
    territory: growing(22.5, 38.0, [
      { year: -1750, rx: 1.8, ry: 1.4 },
      { year: -1400, rx: 3.4, ry: 2.4 },
      { year: -1050, rx: 1.8, ry: 1.4 },
    ], { seed: 201, rotate: -20 }),
  },
  {
    id: 'greece', name: 'Classical Greece', region: 'europe', start: -800, end: -323,
    summary: 'A constellation of fiercely independent city-states that produced democracy, tragedy, formal philosophy and the first systematic history writing.',
    territory: growing(23.5, 38.5, [
      { year: -800, rx: 2.2, ry: 1.8 },
      { year: -500, rx: 4.5, ry: 3.0 },
      { year: -400, rx: 5.0, ry: 3.2 },
      { year: -323, rx: 4.0, ry: 2.6 },
    ], { seed: 211, rotate: -15 }),
  },
  {
    id: 'etruscan', name: 'Etruscan Civilization', region: 'europe', start: -900, end: -264,
    summary: 'The dominant culture of pre-Roman Italy, with a non-Indo-European language, elaborate painted tombs, and enormous influence on early Rome.',
    territory: growing(11.5, 43.0, [
      { year: -900, rx: 1.4, ry: 1.2 },
      { year: -600, rx: 2.8, ry: 2.4 },
      { year: -264, rx: 1.4, ry: 1.2 },
    ], { seed: 221, rotate: 30 }),
  },
  {
    id: 'celts', name: 'Celtic Peoples', region: 'europe', start: -800, end: 100,
    summary: 'A shared culture of iron-working, La Tène art and druidic religion spread across temperate Europe, from Ireland to Anatolia, organised as tribes rather than a state.',
    territory: [
      kf(-800, blob(6.0, 47.5, 5.0, 3.0, { seed: 231 })),
      kf(-400, blob(4.0, 47.5, 13.0, 5.5, { seed: 231 })),
      kf(-100, blob(0.0, 49.0, 11.0, 5.0, { seed: 231 })),
      kf(100, blob(-5.0, 52.0, 5.0, 3.0, { seed: 231 })),
    ],
  },
  {
    id: 'macedon', name: 'Macedon & the Hellenistic World', region: 'europe', start: -359, end: -168,
    summary: 'Philip II built the army; Alexander took it to the Indus in eleven years. His successors ruled Greek-speaking kingdoms from Egypt to Bactria.',
    territory: [
      kf(-359, blob(22.5, 40.8, 2.5, 1.8, { seed: 241 })),
      kf(-323, blob(45.0, 34.0, 25.0, 9.0, { seed: 241 })),
      kf(-250, blob(40.0, 35.0, 18.0, 7.5, { seed: 241 })),
      kf(-168, blob(30.0, 37.0, 9.0, 4.5, { seed: 241 })),
    ],
  },
  {
    id: 'rome-republic', name: 'Roman Republic', region: 'europe', start: -509, end: -27,
    summary: 'A city-state that became a Mediterranean superpower through relentless war and mass enfranchisement, then tore itself apart in civil wars.',
    territory: [
      kf(-509, blob(12.5, 41.9, 1.2, 1.0, { seed: 251 })),
      kf(-270, blob(13.0, 42.0, 3.5, 3.0, { seed: 251 })),
      kf(-146, blob(14.0, 40.0, 10.0, 6.0, { seed: 251 })),
      kf(-27, blob(15.0, 39.0, 20.0, 9.5, { seed: 251 })),
    ],
  },
  {
    id: 'rome-empire', name: 'Roman Empire', region: 'europe', start: -27, end: 476,
    summary: 'At its peak it ruled 60 million people around one sea, bound by roads, law and citizenship. Its western half dissolved into Germanic kingdoms over the fifth century.',
    territory: [
      kf(-27, blob(15.0, 39.0, 21.0, 10.0, { seed: 261 })),
      kf(117, blob(16.0, 39.5, 28.0, 12.5, { seed: 261 })),
      kf(300, blob(16.0, 39.5, 26.0, 12.0, { seed: 261 })),
      kf(476, blob(12.0, 41.0, 8.0, 5.0, { seed: 261 })),
    ],
  },
  {
    id: 'byzantine', name: 'Byzantine Empire', region: 'europe', start: 330, end: 1453,
    summary: 'The Roman Empire’s Greek-speaking continuation, surviving eleven centuries after the West fell. Orthodox Christianity, Justinian’s law code, and Hagia Sophia.',
    territory: [
      kf(330, blob(28.0, 39.0, 12.0, 6.5, { seed: 271 })),
      kf(555, blob(22.0, 38.0, 22.0, 9.0, { seed: 271 })),
      kf(1025, blob(27.0, 39.5, 11.0, 6.0, { seed: 271 })),
      kf(1300, blob(28.5, 40.5, 4.0, 2.5, { seed: 271 })),
      kf(1453, blob(28.9, 41.0, 1.2, 0.9, { seed: 271 })),
    ],
  },
  {
    id: 'carolingian', name: 'Carolingian Empire', region: 'europe', start: 751, end: 888,
    summary: 'Charlemagne reunited western Europe and was crowned emperor in 800, reviving Latin learning before the realm was partitioned among his grandsons.',
    territory: growing(5.0, 48.5, [
      { year: 751, rx: 4.0, ry: 2.6 },
      { year: 814, rx: 9.0, ry: 5.0 },
      { year: 888, rx: 5.5, ry: 3.2 },
    ], { seed: 281, rotate: 10 }),
  },
  {
    id: 'norse', name: 'Norse & Viking Age', region: 'europe', start: 793, end: 1066,
    summary: 'Scandinavian seafarers who raided, traded and settled from Newfoundland to the Volga, founding Dublin, Normandy and the Rus trade routes.',
    territory: [
      kf(793, blob(12.0, 60.0, 5.0, 4.0, { seed: 291 })),
      kf(900, blob(5.0, 59.0, 14.0, 7.0, { seed: 291 })),
      kf(1000, blob(0.0, 58.0, 17.0, 8.0, { seed: 291 })),
      kf(1066, blob(10.0, 60.0, 7.0, 4.5, { seed: 291 })),
    ],
  },
  {
    id: 'kievan-rus', name: 'Kievan Rus', region: 'europe', start: 882, end: 1240,
    summary: 'A federation of Slavic principalities along the river routes to Byzantium. Its conversion to Orthodox Christianity in 988 shaped Russia, Ukraine and Belarus.',
    territory: growing(31.0, 52.0, [
      { year: 882, rx: 4.0, ry: 3.0 },
      { year: 1050, rx: 9.0, ry: 5.5 },
      { year: 1240, rx: 5.0, ry: 3.5 },
    ], { seed: 301, rotate: 25 }),
  },
  {
    id: 'hre', name: 'Holy Roman Empire', region: 'europe', start: 962, end: 1806,
    summary: 'A sprawling elective monarchy over central Europe — neither centralised nor, as Voltaire noted, especially Roman — that endured for eight and a half centuries.',
    territory: growing(10.5, 49.0, [
      { year: 962, rx: 5.5, ry: 3.5 },
      { year: 1200, rx: 8.0, ry: 5.0 },
      { year: 1600, rx: 7.0, ry: 4.5 },
      { year: 1806, rx: 6.0, ry: 4.0 },
    ], { seed: 311, rotate: 15 }),
  },
  {
    id: 'venice', name: 'Republic of Venice', region: 'europe', start: 697, end: 1797,
    summary: 'A merchant republic that turned a lagoon into a maritime empire, monopolised Europe’s eastern trade, and outlasted almost every rival — for eleven centuries.',
    territory: growing(15.0, 44.0, [
      { year: 697, rx: 0.8, ry: 0.6 },
      { year: 1200, rx: 4.0, ry: 2.2 },
      { year: 1500, rx: 5.5, ry: 3.0 },
      { year: 1797, rx: 2.0, ry: 1.4 },
    ], { seed: 321, rotate: -30 }),
  },
  {
    id: 'spain-empire', name: 'Spanish Empire', region: 'europe', start: 1492, end: 1898,
    summary: 'The first empire on which the sun never set, financed by American silver. Its conquest of the Aztec and Inca states reshaped two hemispheres.',
    territory: [
      kf(1492, blob(-3.7, 40.0, 5.0, 4.0, { seed: 331 })),
      kf(1600, blob(-3.7, 40.0, 6.5, 5.0, { seed: 331 })),
      kf(1800, blob(-3.7, 40.0, 5.5, 4.2, { seed: 331 })),
      kf(1898, blob(-3.7, 40.0, 4.5, 3.6, { seed: 331 })),
    ],
  },
  {
    id: 'portugal-empire', name: 'Portuguese Empire', region: 'europe', start: 1415, end: 1975,
    summary: 'Pioneers of oceanic navigation who opened the sea route to India and built a chain of trading forts from Brazil to Macau — the longest-lived colonial empire.',
    territory: growing(-8.0, 39.6, [
      { year: 1415, rx: 1.6, ry: 2.2 },
      { year: 1550, rx: 2.2, ry: 2.8 },
      { year: 1800, rx: 2.0, ry: 2.6 },
      { year: 1975, rx: 1.8, ry: 2.4 },
    ], { seed: 341, irregularity: 0.2 }),
  },
  {
    id: 'dutch-republic', name: 'Dutch Republic', region: 'europe', start: 1581, end: 1795,
    summary: 'A small federation that became the world’s richest state through shipping, finance and the first joint-stock corporations, in a golden age of science and painting.',
    territory: growing(5.3, 52.2, [
      { year: 1581, rx: 1.4, ry: 1.0 },
      { year: 1650, rx: 2.2, ry: 1.5 },
      { year: 1795, rx: 1.6, ry: 1.1 },
    ], { seed: 351 }),
  },
  {
    id: 'france-empire', name: 'France', region: 'europe', start: 987, end: 1815,
    summary: 'From Capetian consolidation to Louis XIV’s absolutism and Napoleon’s conquest of Europe — repeatedly the continent’s dominant land power and cultural exporter.',
    territory: growing(2.5, 46.8, [
      { year: 987, rx: 2.0, ry: 1.8 },
      { year: 1300, rx: 4.5, ry: 3.6 },
      { year: 1700, rx: 5.5, ry: 4.2 },
      { year: 1812, rx: 9.0, ry: 5.5 },
      { year: 1815, rx: 5.5, ry: 4.2 },
    ], { seed: 361 }),
  },
  {
    id: 'britain-empire', name: 'British Empire', region: 'europe', start: 1600, end: 1997,
    summary: 'At its height it governed a quarter of the world’s land and people. Industrialisation, sea power and settler colonies spread English law and language worldwide.',
    territory: growing(-2.0, 53.5, [
      { year: 1600, rx: 2.4, ry: 2.6 },
      { year: 1800, rx: 3.2, ry: 3.2 },
      { year: 1920, rx: 3.6, ry: 3.5 },
      { year: 1997, rx: 2.6, ry: 2.8 },
    ], { seed: 371, irregularity: 0.22 }),
  },
  {
    id: 'russia', name: 'Russia', region: 'europe', start: 1547, end: 2025,
    summary: 'Muscovy expanded across Eurasia to become the largest state on earth, reaching the Pacific within a century of its founding as a tsardom.',
    territory: [
      kf(1547, blob(38.0, 56.0, 6.0, 4.0, { seed: 381 })),
      kf(1700, blob(55.0, 58.0, 22.0, 8.0, { seed: 381 })),
      kf(1900, blob(75.0, 60.0, 45.0, 11.0, { seed: 381 })),
      kf(2025, blob(75.0, 60.0, 42.0, 10.5, { seed: 381 })),
    ],
  },
];
