/**
 * Europe, from Aegean palace cultures to the powers that outlived their empires.
 * States that arose after 1776 are in modern-states.ts.
 */
import type { CivSource } from '../types';
import { blob, growing, holding, kf, outlines } from '../geometry';
import { LANDS } from '../lands';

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
    holdings: [
      holding('Egypt', -27, 395, [-27, ...LANDS.egypt]),
      holding('Syria', -27, 395, [-27, ...LANDS.syria]),
      holding('Britain', 43, 410, [43, -0.4, 51.7, 1.6, 1.1], [120, -1.6, 52.6, 2.2, 2.8]),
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
    holdings: [
      holding('Egypt', 395, 641, [395, ...LANDS.egypt]),
      holding('Syria', 395, 636, [395, ...LANDS.syria]),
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
      holding('Iceland', 874, 1066, [874, ...LANDS.iceland]),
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
    id: 'spain-empire', name: 'Spain', region: 'europe', start: 1479, end: 2025,
    summary: 'Castile and Aragon came under one crown in 1479 and built the first empire on which the sun never set, financed by American silver. Its conquest of the Aztec and Inca states reshaped two hemispheres.',
    territory: outlines([1479, -3.7, 40.4, 4.2, 3.2], [1500, -3.7, 40.2, 4.4, 3.5]),
    holdings: [
      holding('Caribbean', 1492, 1898, [1492, -71.0, 18.9, 2.2, 1.0], [1520, -76.5, 20.7, 5.5, 1.8, -14]),
      holding('New Spain', 1521, 1821,
        [1521, -99.0, 19.5, 3.0, 2.5], [1600, -102.0, 23.0, 5.0, 6.0, 25], [1790, ...LANDS.newSpain]),
      holding('Central America', 1524, 1821, [1524, -86.5, 13.2, 6.5, 2.0, -32]),
      holding('Peru', 1533, 1824, [1533, -75.0, -11.0, 3.0, 8.0, 25], [1650, -73.0, -11.5, 4.6, 9.0, 28]),
      holding('New Granada', 1538, 1819, [1538, -74.5, 5.0, 3.0, 4.5], [1700, -70.5, 5.0, 7.0, 4.8]),
      holding('Chile', 1541, 1818, [1541, -71.0, -34.0, 1.4, 8.0]),
      holding('Philippines', 1565, 1898, [1565, ...LANDS.philippines]),
      holding('Río de la Plata', 1580, 1816, [1580, -60.0, -33.0, 2.5, 3.0], [1776, -63.0, -27.5, 6.2, 11.0]),
      holding('Spanish Sahara', 1884, 1975, [1884, -13.2, 24.6, 2.0, 3.6, -30]),
    ],
  },
  {
    id: 'portugal-empire', name: 'Portugal', region: 'europe', start: 1143, end: 2025,
    summary: 'An Atlantic kingdom whose navigators opened the sea route to India and built a chain of trading forts from Brazil to Macau — the longest-lived colonial empire, which ended only in the 1970s.',
    territory: outlines([1143, -8.2, 41.0, 0.9, 1.1], [1249, -8.1, 39.6, 1.1, 2.5]),
    holdings: [
      holding('Mozambique', 1507, 1975, [1507, 39.0, -15.5, 1.2, 3.0, -15], [1890, ...LANDS.mozambique]),
      holding('Goa', 1510, 1961, [1510, 74.4, 15.2, 0.9, 1.0]),
      holding('Brazil', 1530, 1822,
        [1530, -39.0, -12.0, 2.0, 6.0], [1650, -43.5, -12.5, 6.0, 9.5], [1780, ...LANDS.brazil]),
      holding('Angola', 1575, 1975, [1575, 13.8, -9.0, 1.2, 1.6], [1890, ...LANDS.angola]),
      holding('Malacca', 1511, 1641, [1511, 102.3, 2.6, 0.8, 0.8]),
    ],
  },
  {
    id: 'dutch-republic', name: 'The Netherlands', region: 'europe', start: 1581, end: 2025,
    summary: 'A federation of small provinces that became the world’s richest state through shipping, finance and the first joint-stock corporations, in a golden age of science and painting. It ruled the East Indies until 1949.',
    territory: outlines([1581, 5.3, 52.2, 1.3, 1.0], [1648, 5.4, 52.2, 1.6, 1.3]),
    holdings: [
      holding('Moluccas', 1605, 1949, [1605, ...LANDS.moluccas]),
      holding('Java', 1619, 1949, [1619, 106.9, -6.5, 1.2, 0.9], [1755, ...LANDS.java]),
      holding('New Netherland', 1624, 1664, [1624, -74.0, 41.6, 1.3, 1.7]),
      holding('Cape Colony', 1652, 1795, [1652, 18.8, -33.5, 1.0, 1.0], [1795, 21.5, -32.5, 4.0, 2.2]),
      holding('Ceylon', 1658, 1795, [1658, ...LANDS.ceylon]),
      holding('Suriname', 1667, 1975, [1667, -56.0, 4.4, 1.4, 1.8]),
      holding('Celebes', 1669, 1949, [1669, 119.7, -4.8, 0.9, 1.0], [1905, ...LANDS.celebes]),
      holding('Dutch Borneo', 1817, 1949, [1817, 114.5, -3.0, 1.4, 1.2], [1900, ...LANDS.borneo]),
      holding('Sumatra', 1825, 1949, [1825, 100.8, -1.2, 2.2, 1.3, -47], [1904, ...LANDS.sumatra]),
      holding('Dutch New Guinea', 1898, 1962, [1898, ...LANDS.newGuinea]),
    ],
  },
  {
    id: 'france-empire', name: 'France', region: 'europe', start: 987, end: 2025,
    summary: 'From Capetian consolidation to Louis XIV’s absolutism and Napoleon’s conquest of Europe — repeatedly the continent’s dominant land power and cultural exporter, and later the ruler of a second empire in Africa and Indochina.',
    territory: outlines(
      [987, 2.5, 48.2, 1.6, 1.4], [1300, 2.4, 47.0, 3.8, 3.4], [1700, 2.6, 46.7, 4.7, 4.1],
      [1800, 2.6, 46.7, 4.9, 4.2], [1811, 5.5, 47.2, 7.5, 5.2], [1816, 2.6, 46.7, 4.7, 4.1],
    ),
    holdings: [
      holding('New France', 1608, 1763, [1608, -71.5, 47.0, 2.0, 1.5], [1750, -78.0, 48.0, 9.0, 4.5, 15]),
      holding('Saint-Domingue', 1659, 1804, [1659, -72.7, 19.0, 0.9, 0.9]),
      holding('Louisiana', 1682, 1763, [1682, -91.0, 32.0, 3.0, 4.0], [1750, -93.5, 38.0, 6.0, 8.5]),
      holding('Algeria', 1830, 1962, [1830, 3.0, 36.3, 2.4, 0.9], [1857, 3.0, 35.0, 5.0, 2.2], [1902, ...LANDS.algeria]),
      holding('Tunisia', 1881, 1956, [1881, 9.5, 34.3, 1.2, 2.8]),
      holding('Indochina', 1862, 1954, [1862, 106.2, 11.0, 1.6, 1.6], [1893, ...LANDS.indochina]),
      holding('Senegal and Guinea', 1880, 1960, [1880, -14.5, 14.5, 2.0, 2.2], [1895, -12.6, 12.6, 3.4, 3.2]),
      holding('Ivory Coast', 1893, 1960, [1893, ...LANDS.ivoryCoast]),
      holding('French Sudan', 1893, 1960, [1893, ...LANDS.mali]),
      holding('Upper Volta', 1896, 1960, [1896, ...LANDS.burkinaFaso]),
      holding('Niger', 1900, 1960, [1900, ...LANDS.niger]),
      holding('Mauritania', 1904, 1960, [1904, ...LANDS.mauritania]),
      holding('Gabon', 1885, 1960, [1885, 11.8, -0.7, 2.2, 2.6]),
      holding('Middle Congo', 1886, 1960, [1886, ...LANDS.congoRepublic]),
      holding('Chad', 1900, 1960, [1900, ...LANDS.chad]),
      holding('Ubangi-Shari', 1903, 1960, [1903, ...LANDS.centralAfrica]),
      holding('Cameroon', 1916, 1960, [1916, ...LANDS.cameroon]),
      holding('Madagascar', 1897, 1960, [1897, ...LANDS.madagascar]),
      holding('Morocco', 1912, 1956, [1912, ...LANDS.morocco]),
      holding('Syria and Lebanon', 1920, 1946, [1920, 38.2, 34.9, 2.4, 1.6]),
    ],
  },
  {
    id: 'britain-empire', name: 'Britain', region: 'europe', start: 927, end: 2025,
    summary: 'From the kingdom of England, united in 927, to an empire that at its height governed a quarter of the world’s land and people. Industrialisation, sea power and settler colonies spread English law and language worldwide.',
    territory: outlines(
      [927, -1.4, 52.4, 2.0, 2.4], [1284, -2.0, 52.5, 2.4, 2.5], [1590, -2.0, 52.6, 2.4, 2.6],
      [1707, -2.8, 54.4, 2.4, 4.7, 12],
    ),
    // Canada, Australia, New Zealand and South Africa leave in 1931, when the
    // Statute of Westminster made the dominions fully self-governing.
    holdings: [
      holding('Ireland', 1603, 1922, [1603, ...LANDS.ireland]),
      holding('Thirteen Colonies', 1607, 1783, [1607, -76.5, 37.5, 1.2, 1.2], [1760, ...LANDS.thirteenColonies]),
      holding('Caribbean', 1655, 1962, [1655, -77.3, 18.1, 1.0, 0.5]),
      holding('Bengal and India', 1757, 1947,
        [1757, 88.0, 24.0, 3.0, 2.5], [1820, 80.5, 20.0, 7.5, 9.0], [1857, 78.0, 22.0, 9.5, 11.8]),
      holding('Canada', 1763, 1931, [1763, -75.0, 48.5, 6.0, 4.0], [1870, ...LANDS.canada]),
      holding('Australia', 1788, 1931,
        [1788, 150.5, -33.5, 1.5, 1.5], [1830, 147.0, -34.0, 5.0, 7.0], [1870, ...LANDS.australia]),
      holding('Cape and South Africa', 1806, 1931, [1806, 21.5, -32.3, 4.0, 2.2], [1910, ...LANDS.southAfrica]),
      holding('Guiana', 1814, 1966, [1814, -58.8, 5.0, 1.7, 2.8]),
      holding('Ceylon', 1815, 1948, [1815, ...LANDS.ceylon]),
      holding('Malaya', 1824, 1957, [1824, ...LANDS.malaya]),
      holding('New Zealand', 1840, 1931, [1840, ...LANDS.newZealand]),
      holding('Aden', 1839, 1967, [1839, 48.8, 14.9, 4.0, 1.8, 14]),
      holding('North Borneo', 1841, 1963, [1841, ...LANDS.northBorneo]),
      holding('Gold Coast', 1874, 1957, [1874, -1.2, 5.8, 1.6, 0.9], [1901, -1.2, 7.9, 1.8, 2.9]),
      holding('Egypt', 1882, 1922, [1882, ...LANDS.egypt]),
      holding('Burma', 1886, 1948, [1886, ...LANDS.burma]),
      holding('Bechuanaland', 1885, 1966, [1885, ...LANDS.botswana]),
      holding('Northern Rhodesia', 1890, 1964, [1890, ...LANDS.zambia]),
      holding('Southern Rhodesia', 1890, 1965, [1890, ...LANDS.zimbabwe]),
      holding('Uganda', 1894, 1962, [1894, ...LANDS.uganda]),
      holding('Kenya', 1895, 1963, [1895, ...LANDS.kenya]),
      holding('Sudan', 1899, 1956, [1899, ...LANDS.sudan]),
      holding('Nigeria', 1900, 1960, [1900, ...LANDS.nigeria]),
      holding('Tanganyika', 1919, 1961, [1919, ...LANDS.tanzania]),
      holding('Iraq', 1920, 1932, [1920, ...LANDS.iraq]),
      holding('Palestine and Transjordan', 1920, 1948, [1920, 36.0, 31.3, 1.7, 1.9]),
      holding('Northern Ireland', 1922, 2025, [1922, -6.7, 54.6, 0.8, 0.5]),
    ],
  },
  {
    id: 'russia', name: 'Russia', region: 'europe', start: 1283, end: 2025,
    summary: 'It grew from the small principality of Moscow, threw off Mongol overlordship in 1480, and expanded across Eurasia to become the largest state on earth, reaching the Pacific within a century of becoming a tsardom.',
    territory: [
      kf(1283, blob(37.8, 55.8, 1.3, 1.0, { seed: 381 })),
      kf(1462, blob(39.5, 57.5, 4.0, 3.4, { seed: 381 })),
      kf(1547, blob(41.0, 57.5, 5.5, 4.5, { seed: 381 })),
      kf(1700, blob(43.0, 58.5, 8.0, 7.5, { seed: 381 })),
      kf(1815, blob(41.0, 57.0, 10.0, 10.0, { seed: 381 })),
      kf(1914, blob(41.0, 57.0, 10.0, 10.0, { seed: 381 })),
      kf(1922, blob(43.5, 57.0, 8.8, 9.6, { seed: 381 })),
      kf(1945, blob(41.5, 57.0, 9.6, 10.0, { seed: 381 })),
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
      holding('Alaska', 1784, 1867, [1784, ...LANDS.alaska]),
      holding('Finland', 1809, 1917, [1809, ...LANDS.finland]),
      holding('Caucasus', 1801, 1991, [1801, 45.0, 41.3, 3.2, 1.7]),
      holding('Central Asia', 1865, 1991, [1865, 66.0, 47.0, 8.0, 5.0], [1885, 66.0, 44.5, 11.0, 8.4]),
    ],
  },
  {
    id: 'ireland', name: 'Gaelic Ireland', region: 'europe', start: 400, end: 1603,
    summary: 'Never part of the Roman Empire: a land of many small kingdoms under one law, whose monasteries kept learning alive in the early Middle Ages. The English conquest was complete by 1603.',
    territory: outlines([400, ...LANDS.ireland]),
  },
  {
    id: 'visigoths', name: 'Visigothic Kingdom', region: 'europe', start: 418, end: 711,
    summary: 'Goths who sacked Rome in 410, settled in Gaul as its allies, and went on to rule Spain from Toledo until the Muslim invasion of 711.',
    territory: outlines([418, 0.5, 44.2, 2.6, 1.6], [480, -1.0, 42.5, 5.5, 4.4], [510, -3.6, 40.2, 4.8, 3.8]),
  },
  {
    id: 'anglo-saxons', name: 'Anglo-Saxon Kingdoms', region: 'europe', start: 450, end: 927,
    summary: 'Settlers from across the North Sea who founded a patchwork of rival kingdoms in what had been Roman Britain. Under pressure from the Vikings, Wessex united them into England.',
    territory: outlines([450, 0.4, 52.0, 1.2, 1.3], [600, -1.2, 52.4, 2.0, 2.4]),
  },
  {
    id: 'franks', name: 'Kingdom of the Franks', region: 'europe', start: 481, end: 751,
    summary: 'Clovis united the Franks, conquered most of Gaul and was baptised a Catholic. His Merovingian heirs divided the realm again and again, until their own chief ministers replaced them.',
    territory: outlines([481, 4.0, 50.2, 2.0, 1.5], [511, 2.6, 47.6, 5.6, 4.2], [560, 4.5, 48.2, 7.4, 4.6]),
  },
  {
    id: 'papal-states', name: 'Papal States', region: 'europe', start: 756, end: 1870,
    summary: 'Central Italy under the rule of the popes for eleven centuries, from a grant by the Frankish king Pepin until Italian troops entered Rome in 1870.',
    territory: outlines([756, 12.6, 42.4, 1.3, 1.2], [1500, 12.5, 43.0, 1.5, 1.9]),
  },
  {
    id: 'scotland', name: 'Kingdom of Scotland', region: 'europe', start: 843, end: 1707,
    summary: 'Picts and Scots joined under one crown in the ninth century. It kept its independence from England at Bannockburn in 1314, and gave it up by treaty in 1707.',
    territory: outlines([843, -4.2, 56.8, 1.4, 1.2], [1266, -4.2, 57.0, 1.7, 2.0]),
  },
  {
    id: 'denmark', name: 'Denmark', region: 'europe', start: 965, end: 2025,
    summary: 'A kingdom since the tenth century, and head of a union of all Scandinavia from 1397 to 1523. It held Norway until 1814 and Iceland until 1944, and Greenland is still part of the realm.',
    territory: outlines([965, 9.8, 56.0, 1.5, 1.2]),
    holdings: [
      holding('Norway', 1380, 1814, [1380, ...LANDS.norway]),
      holding('Iceland', 1380, 1944, [1380, ...LANDS.iceland]),
      holding('Greenland', 1721, 2025, [1721, ...LANDS.greenland]),
    ],
  },
  {
    id: 'poland', name: 'Poland–Lithuania', region: 'europe', start: 966, end: 1795,
    summary: 'Poland, Christian from 966, joined with Lithuania in 1386 to form for a time the largest state in Europe, with an elected king and a powerful parliament. Its neighbours had divided all of it by 1795.',
    territory: outlines(
      [966, 18.2, 52.0, 2.6, 1.8], [1370, 20.8, 51.3, 3.6, 2.8], [1390, 26.0, 52.5, 8.0, 5.0],
      [1619, 27.0, 52.5, 9.0, 5.6], [1771, 25.5, 52.3, 7.6, 5.0], [1793, 22.0, 52.0, 4.4, 3.0],
    ),
  },
  {
    id: 'sweden', name: 'Sweden', region: 'europe', start: 995, end: 2025,
    summary: 'One kingdom since about 995. In the seventeenth century it was a great power that ringed the Baltic, until Russia broke it at Poltava in 1709. It has not fought a war since 1814.',
    territory: outlines(
      [995, 15.5, 59.0, 2.6, 2.2], [1300, 16.0, 60.0, 2.6, 4.0, -15], [1600, 17.0, 61.8, 2.2, 6.8, -20],
    ),
    holdings: [
      holding('Finland', 1250, 1809, [1250, 23.5, 61.2, 1.6, 1.4], [1595, ...LANDS.finland]),
      holding('Livonia and Estonia', 1621, 1721, [1621, 25.8, 57.8, 2.4, 1.5]),
      holding('Norway', 1814, 1905, [1814, ...LANDS.norway]),
    ],
  },
  {
    id: 'hungary', name: 'Kingdom of Hungary', region: 'europe', start: 895, end: 1526,
    summary: 'Magyar horsemen settled the Carpathian basin around 895 and became a Christian kingdom under Stephen in 1000. The Ottomans destroyed its army and killed its king at Mohács in 1526.',
    territory: outlines([895, 20.0, 47.2, 3.2, 1.8], [1000, 19.6, 47.2, 3.4, 2.0], [1200, 20.0, 46.9, 4.4, 2.6]),
  },
  {
    id: 'castile', name: 'Castile & Aragon', region: 'europe', start: 1035, end: 1479,
    summary: 'The Christian kingdoms of northern Spain, which pushed the frontier with al-Andalus steadily south, broke Almohad power at Las Navas de Tolosa in 1212, and joined when Isabella of Castile married Ferdinand of Aragon.',
    territory: outlines(
      [1035, -3.6, 42.5, 3.4, 1.0], [1100, -3.6, 41.6, 3.8, 1.9], [1250, -3.4, 40.4, 4.2, 2.9],
    ),
  },
  {
    id: 'crusader-states', name: 'Crusader States', region: 'europe', start: 1098, end: 1291,
    summary: 'Four small Latin states founded along the Levantine coast after the First Crusade. Jerusalem fell to Saladin in 1187 and Acre, the last great stronghold, to the Mamluks in 1291.',
    territory: outlines(
      [1098, 36.0, 34.2, 0.9, 2.6, -12], [1140, 35.8, 33.6, 1.1, 3.4, -12],
      [1190, 35.7, 34.0, 0.7, 2.6, -12], [1291, 35.5, 33.6, 0.6, 1.8, -12],
    ),
  },
  {
    id: 'naples', name: 'Naples & Sicily', region: 'europe', start: 1130, end: 1861,
    summary: 'Founded by Normans whose court at Palermo mixed Latin, Greek and Arab learning, then ruled mostly from Naples by French, Spanish and Bourbon kings until Garibaldi overthrew it in 1860.',
    territory: outlines([1130, 15.6, 40.4, 2.4, 1.5, -45]),
    holdings: [
      holding('Sicily', 1130, 1861, [1130, 14.2, 37.6, 1.3, 0.7]),
    ],
  },
  {
    id: 'prussia', name: 'Prussia', region: 'europe', start: 1701, end: 1871,
    summary: 'A poor northern kingdom made a great power by its army under Frederick the Great, humbled by Napoleon in 1806, and under Bismarck the maker of a united Germany in 1871.',
    territory: outlines(
      [1701, 16.0, 53.2, 4.4, 1.5], [1772, 17.0, 52.8, 4.8, 2.2], [1807, 16.5, 53.0, 3.6, 1.6],
      [1815, 14.0, 52.2, 5.4, 2.4],
    ),
  },
  {
    id: 'bulgaria-first', name: 'First Bulgarian Empire', region: 'europe', start: 681, end: 1018,
    summary: 'Bulgars from the steppe and the Slavs they ruled became one people under Christian tsars. Simeon the Great fought Byzantium for the title of emperor, and the Cyrillic alphabet took shape in his lands.',
    territory: outlines(
      [681, 26.4, 43.6, 2.0, 1.1], [830, 24.6, 44.2, 4.4, 2.6], [920, 23.0, 42.8, 4.8, 2.9],
      [1018, 21.4, 41.6, 2.0, 1.4],
    ),
  },
  {
    id: 'norway-medieval', name: 'Kingdom of Norway', region: 'europe', start: 872, end: 1380,
    summary: 'Harald Fairhair is said to have united it around 872. At its height it ruled Iceland, Greenland and the Scottish isles, until the Black Death emptied it and its crown passed to Denmark.',
    territory: outlines([872, 8.5, 60.5, 1.4, 2.4, -20], [1000, ...LANDS.norway]),
    holdings: [
      holding('Hebrides and Orkney', 1098, 1266, [1098, -5.6, 58.2, 1.4, 1.6]),
      holding('Greenland settlements', 1261, 1380, [1261, -47.5, 61.5, 1.8, 1.6]),
      holding('Iceland', 1262, 1380, [1262, ...LANDS.iceland]),
    ],
  },
  {
    id: 'bulgaria-second', name: 'Second Bulgarian Empire', region: 'europe', start: 1185, end: 1396,
    summary: 'Two brothers from Tarnovo raised a revolt against Byzantium in 1185. Ivan Asen II made the revived empire the strongest in the Balkans, before it split and fell to the Ottomans.',
    territory: outlines(
      [1185, 25.6, 43.2, 2.2, 1.1], [1235, 23.4, 42.4, 4.6, 2.2], [1300, 25.0, 43.0, 2.8, 1.3],
      [1396, 25.4, 43.0, 2.2, 1.1],
    ),
  },
  {
    id: 'serbia', name: 'Medieval Serbia', region: 'europe', start: 1217, end: 1459,
    summary: 'A kingdom of rich silver mines and frescoed monasteries. Stefan Dušan was crowned emperor in 1346 and ruled from the Danube to the Gulf of Corinth. Seventy years after the battle of Kosovo in 1389, all of it was Ottoman.',
    territory: outlines(
      [1217, 20.8, 43.2, 1.4, 1.3], [1320, 21.2, 42.8, 1.8, 1.7], [1350, 21.6, 41.6, 2.6, 3.0],
      [1400, 21.0, 43.6, 1.5, 1.4], [1459, 20.9, 44.3, 1.2, 0.9],
    ),
  },
  {
    id: 'romania', name: 'Romania', region: 'europe', start: 1330, end: 2025,
    summary: 'Two principalities, Wallachia and Moldavia, fought the Ottomans under princes such as Stephen the Great and Vlad the Impaler, and then paid them tribute for centuries. They united as Romania in 1859.',
    territory: outlines(
      [1330, 25.4, 44.8, 2.0, 0.9], [1400, 26.6, 45.7, 2.6, 2.0], [1914, 26.4, 45.4, 2.6, 1.9],
      [1920, 25.0, 45.9, 3.4, 2.4],
    ),
  },
];
