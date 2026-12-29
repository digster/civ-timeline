/** Europe, from Aegean palace cultures to the modern nation-states. */
import type { CivSource } from '../types';
import { growing, holding, kf, blob } from '../geometry';

export const europe: CivSource[] = [
  {
    id: 'minoan', name: 'Minoan Civilization', region: 'europe', start: -3000, end: -1450,
    summary: 'Europe’s first advanced civilization, on Crete. Palace complexes, frescoed bulls and an undeciphered script — weakened by the Thera eruption and absorbed by the Mycenaeans.',
    territory: growing(25.0, 35.3, [
      { year: -3000, rx: 1.2, ry: 0.6 },
      { year: -1900, rx: 2.6, ry: 1.1 },
      { year: -1450, rx: 1.6, ry: 0.7 },
    ], { seed: 191, irregularity: 0.2 }),
    // A sea power: clipped to Crete alone it would all but vanish.
    maritime: true,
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
      kf(793, blob(12.0, 60.0, 5.0, 4.5, { seed: 291 })),
      kf(1000, blob(14.0, 61.5, 6.0, 6.5, { seed: 291 })),
      kf(1066, blob(13.0, 61.0, 5.5, 6.0, { seed: 291 })),
    ],
    holdings: [
      holding('Danelaw', 865, 1066, [865, -1.0, 54.0, 1.6, 2.0]),
      holding('Iceland', 874, 1066, [874, -18.8, 64.9, 2.8, 1.7]),
      holding('Greenland settlements', 985, 1066, [985, -47.5, 61.5, 1.8, 1.6]),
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
    territory: [
      kf(697, blob(12.3, 45.5, 0.9, 0.7, { seed: 321 })),
      kf(1200, blob(14.0, 44.6, 3.6, 1.6, { seed: 321, rotate: -35 })),
      kf(1500, blob(14.5, 44.3, 5.0, 2.0, { seed: 321, rotate: -35 })),
      kf(1797, blob(13.0, 45.3, 2.6, 1.2, { seed: 321, rotate: -20 })),
    ],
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
    holdings: [
      holding('Caribbean', 1492, 1898, [1492, -71.0, 18.9, 2.2, 1.0], [1520, -76.5, 20.7, 5.5, 1.8, -14]),
      holding('New Spain', 1521, 1821,
        [1521, -99.0, 19.5, 3.0, 2.5], [1600, -102.0, 23.0, 5.0, 6.0, 25], [1790, -106.0, 28.5, 9.5, 13.0, 25]),
      holding('Central America', 1524, 1821, [1524, -86.5, 13.2, 6.5, 2.0, -32]),
      holding('Peru', 1533, 1824, [1533, -75.0, -11.0, 3.0, 8.0, 25], [1650, -73.0, -11.5, 4.6, 9.0, 28]),
      holding('New Granada', 1538, 1819, [1538, -74.5, 5.0, 3.0, 4.5], [1700, -70.5, 5.0, 7.0, 4.8]),
      holding('Chile', 1541, 1818, [1541, -71.0, -34.0, 1.4, 8.0]),
      holding('Philippines', 1565, 1898, [1565, 122.5, 12.5, 3.2, 6.2]),
      holding('Río de la Plata', 1580, 1816, [1580, -60.0, -33.0, 2.5, 3.0], [1776, -63.0, -27.5, 6.2, 11.0]),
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
    holdings: [
      holding('Mozambique', 1507, 1975, [1507, 39.0, -15.5, 1.2, 3.0, -15], [1890, 36.5, -18.0, 2.8, 7.5, -25]),
      holding('Goa', 1510, 1961, [1510, 74.4, 15.2, 0.9, 1.0]),
      holding('Brazil', 1530, 1822,
        [1530, -39.0, -12.0, 2.0, 6.0], [1650, -43.5, -12.5, 6.0, 9.5], [1780, -50.8, -11.5, 14.0, 13.5]),
      holding('Angola', 1575, 1975, [1575, 13.8, -9.0, 1.2, 1.6], [1890, 17.5, -12.3, 4.8, 5.4]),
    ],
  },
  {
    id: 'dutch-republic', name: 'Dutch Republic', region: 'europe', start: 1581, end: 1795,
    summary: 'A small federation that became the world’s richest state through shipping, finance and the first joint-stock corporations, in a golden age of science and painting.',
    territory: growing(5.3, 52.2, [
      { year: 1581, rx: 1.4, ry: 1.0 },
      { year: 1650, rx: 2.2, ry: 1.5 },
      { year: 1795, rx: 1.6, ry: 1.1 },
    ], { seed: 351 }),
    holdings: [
      holding('East Indies', 1619, 1795, [1619, 108.5, -6.9, 2.6, 1.2], [1750, 110.0, -7.2, 4.6, 1.5, -6]),
      holding('Moluccas', 1605, 1795, [1605, 128.5, -3.0, 1.8, 2.4]),
      holding('New Netherland', 1624, 1664, [1624, -74.0, 41.6, 1.3, 1.7]),
      holding('Cape Colony', 1652, 1795, [1652, 18.8, -33.5, 1.0, 1.0], [1795, 21.5, -32.5, 4.0, 2.2]),
      holding('Ceylon', 1658, 1795, [1658, 80.7, 7.6, 1.3, 1.9]),
      holding('Suriname', 1667, 1795, [1667, -56.0, 4.4, 1.4, 1.8]),
    ],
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
    holdings: [
      holding('New France', 1608, 1763, [1608, -71.5, 47.0, 2.0, 1.5], [1750, -78.0, 48.0, 9.0, 4.5, 15]),
      holding('Saint-Domingue', 1659, 1804, [1659, -72.7, 19.0, 0.9, 0.9]),
      holding('Louisiana', 1682, 1763, [1682, -91.0, 32.0, 3.0, 4.0], [1750, -93.5, 38.0, 6.0, 8.5]),
    ],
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
    // Canada, Australia, New Zealand and South Africa leave in 1931, when the
    // Statute of Westminster made the dominions fully self-governing.
    holdings: [
      holding('Thirteen Colonies', 1607, 1783,
        [1607, -76.5, 37.5, 1.2, 1.2], [1760, -77.5, 38.0, 3.2, 7.5, -38]),
      holding('Caribbean', 1655, 1962, [1655, -77.3, 18.1, 1.0, 0.5]),
      holding('Bengal and India', 1757, 1947,
        [1757, 88.0, 24.0, 3.0, 2.5], [1820, 80.5, 20.0, 7.5, 9.0], [1857, 78.0, 21.5, 9.5, 12.0]),
      holding('Canada', 1763, 1931, [1763, -75.0, 48.5, 6.0, 4.0], [1870, -97.0, 59.5, 19.0, 10.0]),
      holding('Australia', 1788, 1931,
        [1788, 150.5, -33.5, 1.5, 1.5], [1830, 147.0, -34.0, 5.0, 7.0], [1870, 134.0, -26.5, 19.0, 15.0]),
      holding('Cape and South Africa', 1806, 1931, [1806, 21.5, -32.3, 4.0, 2.2], [1910, 24.5, -29.0, 7.0, 5.8]),
      holding('Guiana', 1814, 1966, [1814, -58.8, 5.0, 1.7, 2.8]),
      holding('Ceylon', 1815, 1948, [1815, 80.7, 7.6, 1.3, 1.9]),
      holding('Malaya', 1824, 1957, [1824, 102.3, 4.0, 1.4, 2.8, 25]),
      holding('New Zealand', 1840, 1931, [1840, 172.6, -41.2, 3.0, 7.5, -38]),
      holding('North Borneo', 1841, 1963, [1841, 114.6, 4.2, 4.0, 1.6, 38]),
      holding('Egypt', 1882, 1922, [1882, 30.3, 26.8, 4.6, 4.8]),
      holding('Burma', 1886, 1948, [1886, 96.2, 20.5, 3.0, 7.0]),
      holding('Rhodesia and Nyasaland', 1890, 1964, [1890, 29.0, -15.8, 5.0, 6.2]),
      holding('Kenya, Uganda and Tanganyika', 1895, 1963, [1895, 36.3, 0.5, 4.2, 4.2], [1920, 35.8, -3.0, 4.6, 8.0]),
      holding('Sudan', 1899, 1956, [1899, 30.0, 13.8, 6.4, 8.0]),
      holding('Nigeria', 1900, 1960, [1900, 8.2, 9.2, 5.6, 4.6]),
      holding('Iraq', 1920, 1932, [1920, 43.8, 33.2, 3.6, 3.4]),
      holding('Palestine and Transjordan', 1920, 1948, [1920, 36.0, 31.3, 1.7, 1.9]),
    ],
  },
  {
    id: 'russia', name: 'Russia', region: 'europe', start: 1547, end: 2025,
    summary: 'Muscovy expanded across Eurasia to become the largest state on earth, reaching the Pacific within a century of its founding as a tsardom.',
    territory: [
      kf(1547, blob(41.0, 57.5, 5.5, 4.5, { seed: 381 })),
      kf(1700, blob(43.0, 58.5, 8.0, 7.5, { seed: 381 })),
      kf(1815, blob(41.0, 57.0, 10.0, 10.0, { seed: 381 })),
      kf(1985, blob(41.5, 57.0, 9.6, 10.0, { seed: 381 })),
      kf(1995, blob(45.5, 58.5, 7.5, 8.5, { seed: 381 })),
      kf(2025, blob(45.5, 58.5, 7.5, 8.5, { seed: 381 })),
    ],
    holdings: [
      holding('Siberia', 1582, 2025,
        [1582, 68.0, 60.0, 3.0, 3.0], [1650, 90.0, 62.5, 12.0, 8.0], [1700, 95.5, 63.0, 17.2, 12.0]),
      holding('Russian Far East', 1639, 2025,
        [1639, 137.0, 62.0, 4.0, 4.0], [1700, 144.5, 65.0, 7.0, 6.5], [1860, 143.5, 60.5, 8.0, 13.0]),
      holding('Chukotka and Kamchatka', 1697, 2025, [1697, 168.0, 62.5, 3.4, 9.5, -28]),
      holding('Alaska', 1784, 1867, [1784, -153.0, 63.5, 7.0, 5.0]),
      holding('Caucasus', 1801, 1991, [1801, 45.0, 41.3, 3.2, 1.7]),
      holding('Central Asia', 1865, 1991, [1865, 66.0, 47.0, 8.0, 5.0], [1885, 66.0, 44.5, 11.0, 8.4]),
    ],
  },
];
