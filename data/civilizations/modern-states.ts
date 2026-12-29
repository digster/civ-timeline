/**
 * The states that arose from 1776 onward, whatever their region.
 *
 * WHO IS HERE. There are some two hundred countries, too many to tell apart on a
 * world map, and choosing among them by feel would be a judgement on which ones
 * matter. So there is a rule. A country is included if today it has
 *
 *   - at least 50 million people, or
 *   - at least 0.2% of the world's land, about 260,000 km².
 *
 * The second is a matter of legibility: anything smaller would disappear beneath
 * its own badge. (World Bank figures for 2024 and 2022. The smallest to qualify
 * are Uganda, at 50.0 million people, and New Zealand, at 0.203% of the land;
 * Gabon just misses, at 0.199%.) `MODERN_RULE` lists them all and a test checks
 * that every one is on the map to this day.
 *
 * Added to that are states the map has shown without a break since before 1800,
 * which would be odd to remove for being small now (Spain, Portugal, the
 * Netherlands, Denmark, Romania), both halves of Korea, and
 * living peoples such as the Māori. The only entry here that no longer exists is
 * the Habsburg Monarchy, one of the powers whose fall made the modern map.
 *
 * WHAT IS DRAWN is who governed a place, not who claims it.
 */
import type { CivSource } from '../types';
import { holding, outlines } from '../geometry';
import { LANDS } from '../lands';

/** Ids of every country that meets the rule above. */
export const MODERN_RULE = {
  /** At least 50 million people, most populous first. */
  population: [
    'india', 'china', 'united-states', 'indonesia', 'pakistan', 'nigeria', 'brazil',
    'bangladesh', 'russia', 'ethiopia', 'mexico', 'japan', 'egypt', 'philippines',
    'dr-congo', 'vietnam', 'iran', 'turkey', 'germany', 'thailand', 'britain-empire',
    'france-empire', 'tanzania', 'south-africa', 'italy', 'kenya', 'myanmar',
    'colombia', 'south-korea', 'sudan', 'uganda',
  ],
  /** At least 0.2% of the world's land, largest first. */
  land: [
    'russia', 'china', 'united-states', 'canada', 'brazil', 'australia', 'india',
    'argentina', 'kazakhstan', 'algeria', 'dr-congo', 'saudi-arabia', 'mexico',
    'indonesia', 'sudan', 'libya', 'iran', 'mongolia', 'peru', 'niger', 'chad',
    'angola', 'mali', 'south-africa', 'colombia', 'ethiopia', 'bolivia', 'mauritania',
    'egypt', 'tanzania', 'nigeria', 'venezuela', 'pakistan', 'namibia', 'mozambique',
    'turkey', 'chile', 'zambia', 'france-empire', 'myanmar', 'afghanistan',
    'south-sudan', 'somalia', 'central-african-republic', 'madagascar-republic',
    'ukraine', 'kenya', 'botswana', 'yemen', 'thailand', 'spain-empire', 'cameroon',
    'turkmenistan', 'papua-new-guinea', 'uzbekistan', 'morocco', 'iraq', 'sweden',
    'paraguay', 'zimbabwe', 'japan', 'norway', 'germany', 'congo-republic', 'malaysia',
    'ivory-coast', 'vietnam', 'oman', 'poland-republic', 'finland', 'philippines',
    'italy', 'burkina-faso', 'new-zealand',
  ],
} as const;

const TODAY = 2025;

export const modernStates: CivSource[] = [
  // ---------- Americas ----------
  {
    id: 'united-states', name: 'United States', region: 'americas', start: 1776, end: TODAY,
    summary: 'Thirteen Atlantic colonies that declared independence in 1776, spread across the continent within a century, and became the leading economic and military power of the twentieth.',
    territory: outlines(
      [1776, ...LANDS.thirteenColonies], [1784, -82.0, 38.0, 6.3, 6.6], [1804, -90.0, 39.5, 12.5, 9.5],
      [1840, -90.0, 39.5, 12.5, 9.5], [1850, -97.0, 38.7, 22.5, 11.2],
    ),
    holdings: [
      holding('Alaska', 1867, TODAY, [1867, ...LANDS.alaska]),
      holding('Hawaii', 1898, TODAY, [1898, -157.0, 20.6, 1.9, 1.1]),
      holding('Philippines', 1898, 1946, [1898, ...LANDS.philippines]),
      holding('Puerto Rico', 1898, TODAY, [1898, -66.4, 18.2, 0.8, 0.5]),
    ],
  },
  {
    id: 'canada', name: 'Canada', region: 'americas', start: 1867, end: TODAY,
    summary: 'A federation of British colonies formed in 1867 that grew to span the continent, tied together by a railway, and became fully self-governing in 1931.',
    territory: outlines([1867, -72.0, 47.5, 7.5, 4.0], [1873, -96.0, 56.0, 16.0, 7.5], [1905, ...LANDS.canada]),
  },
  {
    id: 'mexico', name: 'Mexico', region: 'americas', start: 1821, end: TODAY,
    summary: 'Independent from Spain in 1821, it lost its vast northern lands to Texas and the United States by 1848, and remade itself in the revolution that began in 1910.',
    territory: outlines([1821, ...LANDS.newSpain], [1836, ...LANDS.newSpain], [1848, -102.0, 23.8, 12.3, 4.9, -35]),
  },
  {
    id: 'brazil', name: 'Brazil', region: 'americas', start: 1822, end: TODAY,
    summary: 'It broke from Portugal under the Portuguese king’s own son, remained an empire until 1889, and is the largest country in South America. It was the last in the Americas to abolish slavery, in 1888.',
    territory: outlines([1822, ...LANDS.brazil]),
  },
  {
    id: 'argentina', name: 'Argentina', region: 'americas', start: 1816, end: TODAY,
    summary: 'Independent from Spain in 1816, it conquered Patagonia from its native peoples in the 1870s and 1880s, and drew millions of European immigrants before 1914.',
    territory: outlines([1816, -63.0, -29.0, 5.0, 6.5], [1870, -63.5, -31.5, 5.0, 8.5], [1885, -65.5, -37.5, 4.8, 15.2, -6]),
  },
  {
    id: 'colombia', name: 'Colombia', region: 'americas', start: 1819, end: TODAY,
    summary: 'The heart of Gran Colombia, the union Simón Bolívar led to freedom from Spain. It broke up by 1831 into Colombia, Venezuela and Ecuador.',
    territory: outlines([1819, -71.5, 4.5, 9.0, 6.5], [1829, -71.5, 4.5, 9.0, 6.5], [1832, -73.4, 4.1, 4.4, 6.5]),
  },

  // ---------- Europe ----------
  {
    id: 'austria-hungary', name: 'Habsburg Monarchy', region: 'europe', start: 1526, end: 1918,
    summary: 'The lands of the Habsburgs of Vienna, who inherited a claim to Hungary in 1526 and won it from the Ottomans after 1683. An empire from 1804 and Austria-Hungary from 1867, it held a dozen peoples together until defeat in 1918 broke it into new nation-states.',
    territory: outlines(
      [1526, 14.6, 47.7, 2.6, 1.4], [1683, 14.8, 47.8, 2.8, 1.5], [1700, 17.6, 47.4, 4.8, 2.8],
      [1804, 18.3, 47.6, 5.4, 3.1], [1908, 18.5, 47.2, 5.6, 3.4],
    ),
  },
  {
    id: 'italy', name: 'Italy', region: 'europe', start: 1861, end: TODAY,
    summary: 'Unified in 1861 from a patchwork of kingdoms and duchies, with Rome its capital from 1871. Ruled by Mussolini’s Fascists from 1922 to 1943, and a republic since 1946.',
    territory: outlines([1861, 12.5, 42.5, 5.2, 1.6, -48], [1871, 12.5, 42.6, 5.8, 1.9, -48]),
    holdings: [
      holding('Sicily', 1861, TODAY, [1861, 14.2, 37.6, 1.3, 0.7]),
      holding('Sardinia', 1861, TODAY, [1861, 9.0, 40.1, 0.7, 1.3]),
      holding('Somalia', 1889, 1941, [1889, 46.5, 4.5, 2.4, 5.2, -30]),
      holding('Eritrea', 1890, 1941, [1890, 38.8, 15.3, 2.0, 1.4, -35]),
      holding('Libya', 1911, 1943, [1911, 15.5, 31.5, 5.0, 1.6], [1931, ...LANDS.libya]),
      holding('Occupied Ethiopia', 1936, 1941, [1936, ...LANDS.ethiopia]),
    ],
  },
  {
    id: 'germany', name: 'Germany', region: 'europe', start: 1871, end: TODAY,
    summary: 'Unified under Prussia in 1871 and defeated in two world wars, the second begun by the Nazi regime that murdered six million Jews. Divided from 1949 to 1990, and now Europe’s largest economy.',
    territory: outlines(
      [1871, 13.8, 52.3, 4.9, 2.9], [1918, 13.8, 52.3, 4.9, 2.9], [1920, 12.2, 51.6, 4.2, 2.9],
      [1944, 12.2, 51.6, 4.2, 2.9], [1946, 10.4, 51.2, 2.8, 3.4],
    ),
    holdings: [
      holding('Kamerun', 1884, 1916, [1884, ...LANDS.cameroon]),
      holding('South West Africa', 1884, 1915, [1884, ...LANDS.southWestAfrica]),
      holding('East Africa', 1885, 1918, [1885, ...LANDS.tanzania]),
      holding('Occupied eastern Europe', 1939, 1944,
        [1939, 21.0, 51.8, 2.6, 2.0], [1941, 26.0, 51.5, 6.0, 4.5], [1942, 29.5, 51.5, 8.5, 6.0]),
      holding('Occupied western Europe', 1940, 1944, [1940, 3.0, 48.0, 4.6, 4.4]),
      holding('Occupied Norway and Denmark', 1940, 1945, [1940, 9.5, 60.5, 2.0, 5.0, -12]),
    ],
  },

  // ---------- The Middle East and North Africa ----------
  {
    id: 'iran', name: 'Iran', region: 'islamic-world', start: 1789, end: TODAY,
    summary: 'Persia under the Qajar shahs and then the Pahlavis, long squeezed between Russian and British ambitions. An Islamic republic since the revolution of 1979.',
    territory: outlines([1789, 54.8, 33.4, 9.0, 5.8, -24], [1828, 53.8, 32.6, 8.2, 5.4, -30]),
  },
  {
    id: 'egypt', name: 'Egypt', region: 'egypt-nile', start: 1922, end: TODAY,
    summary: 'Nominally independent from Britain in 1922 and a republic from 1953, it nationalised the Suez Canal in 1956 and remains the most populous Arab country.',
    territory: outlines([1922, ...LANDS.egypt]),
  },
  {
    id: 'turkey', name: 'Turkey', region: 'islamic-world', start: 1923, end: TODAY,
    summary: 'The republic Mustafa Kemal Atatürk built from the Ottoman heartland in 1923, with a secular state, a new alphabet and a new capital at Ankara.',
    territory: outlines([1923, ...LANDS.turkey]),
  },
  {
    id: 'saudi-arabia', name: 'Saudi Arabia', region: 'islamic-world', start: 1932, end: TODAY,
    summary: 'Unified by Ibn Saud in 1932. It holds Islam’s two holiest cities, Mecca and Medina, and was transformed by the oil found there in 1938.',
    territory: outlines([1932, 44.8, 24.2, 8.4, 6.6, -35]),
  },
  {
    id: 'libya', name: 'Libya', region: 'islamic-world', start: 1951, end: TODAY,
    summary: 'Three provinces that had been Ottoman and then Italian, independent as one country in 1951, enriched by oil, ruled by Muammar Gaddafi from 1969 to 2011 and divided since.',
    territory: outlines([1951, ...LANDS.libya]),
  },
  {
    id: 'sudan', name: 'Sudan', region: 'egypt-nile', start: 1956, end: TODAY,
    summary: 'Independent from Britain and Egypt in 1956. After decades of civil war its south became a separate country, South Sudan, in 2011.',
    territory: outlines([1956, ...LANDS.sudan], [2010, ...LANDS.sudan], [2012, 30.2, 15.8, 7.0, 6.2]),
  },
  {
    id: 'algeria', name: 'Algeria', region: 'islamic-world', start: 1962, end: TODAY,
    summary: 'Independent in 1962, after 132 years of French rule and a war of nearly eight years. It has been the largest country in Africa since Sudan divided in 2011.',
    territory: outlines([1962, ...LANDS.algeria]),
  },

  // ---------- South and Southeast Asia ----------
  {
    id: 'thailand', name: 'Thailand', region: 'southeast-asia', start: 1782, end: TODAY,
    summary: 'The kingdom of Siam, refounded at Bangkok in 1782, was the only country in Southeast Asia never to be colonised. It has been called Thailand since 1939.',
    territory: outlines([1782, 101.0, 15.2, 2.8, 3.4], [1850, 102.6, 15.8, 4.2, 4.4], [1909, 101.0, 15.0, 2.9, 5.0]),
  },
  {
    id: 'indonesia', name: 'Indonesia', region: 'southeast-asia', start: 1945, end: TODAY,
    summary: 'Declared in 1945 and recognised by the Dutch in 1949 after four years of war. An archipelago of some 17,000 islands with the world’s largest Muslim population.',
    territory: outlines([1945, ...LANDS.java]),
    holdings: [
      holding('Sumatra', 1945, TODAY, [1945, ...LANDS.sumatra]),
      holding('Kalimantan', 1945, TODAY, [1945, ...LANDS.borneo]),
      holding('Sulawesi', 1945, TODAY, [1945, ...LANDS.celebes]),
      holding('Maluku', 1945, TODAY, [1945, ...LANDS.moluccas]),
      holding('Lesser Sunda Islands', 1945, TODAY, [1945, 119.5, -8.9, 4.2, 0.8]),
      holding('Western New Guinea', 1963, TODAY, [1963, ...LANDS.newGuinea]),
    ],
  },
  {
    id: 'vietnam', name: 'Vietnam', region: 'southeast-asia', start: 1945, end: TODAY,
    summary: 'Ho Chi Minh declared independence in 1945. The country was split in two from 1954 and reunited in 1976, after wars against France and then the United States.',
    territory: outlines([1945, 105.3, 20.5, 2.3, 2.8], [1974, 105.3, 20.5, 2.3, 2.8], [1976, ...LANDS.vietnam]),
  },
  {
    id: 'philippines', name: 'Philippines', region: 'southeast-asia', start: 1946, end: TODAY,
    summary: 'Ruled by Spain for more than three centuries and by the United States for nearly five decades, it became independent in 1946.',
    territory: outlines([1946, ...LANDS.philippines]),
  },
  {
    id: 'india', name: 'India', region: 'south-asia', start: 1947, end: TODAY,
    summary: 'Independent in 1947 after a mass movement led by Gandhi, and partitioned from Pakistan at the same moment. The world’s largest democracy and now its most populous country.',
    territory: outlines([1947, ...LANDS.india]),
  },
  {
    id: 'pakistan', name: 'Pakistan', region: 'south-asia', start: 1947, end: TODAY,
    summary: 'Created in the partition of British India as a homeland for its Muslims, in two halves some 1,600 km apart, until the eastern one became Bangladesh in 1971.',
    territory: outlines([1947, ...LANDS.pakistan]),
    holdings: [holding('East Pakistan', 1947, 1971, [1947, ...LANDS.bangladesh])],
  },
  {
    id: 'myanmar', name: 'Myanmar', region: 'southeast-asia', start: 1948, end: TODAY,
    summary: 'Independent from Britain in 1948 as Burma, renamed in 1989, and under military rule for most of its history since 1962.',
    territory: outlines([1948, ...LANDS.burma]),
  },
  {
    id: 'bangladesh', name: 'Bangladesh', region: 'south-asia', start: 1971, end: TODAY,
    summary: 'East Pakistan until the war of independence of 1971. It lies on the great delta of the Ganges and Brahmaputra and is among the most densely populated countries on earth.',
    territory: outlines([1971, ...LANDS.bangladesh]),
  },

  // ---------- East Asia and the steppe ----------
  {
    id: 'mongolia', name: 'Mongolia', region: 'steppe', start: 1911, end: TODAY,
    summary: 'It broke from the falling Qing Empire in 1911, was a Soviet ally and the world’s second communist state from 1924, and has been a democracy since 1990.',
    territory: outlines([1911, 103.5, 46.8, 10.3, 3.8]),
  },
  {
    id: 'china', name: 'China', region: 'east-asia', start: 1912, end: TODAY,
    summary: 'A republic replaced the last emperor in 1912. After invasion and civil war the People’s Republic was proclaimed in 1949, while the Republic’s government withdrew to Taiwan. Now the world’s second-largest economy.',
    territory: outlines([1912, 112.0, 32.0, 9.5, 9.6]),
    holdings: [
      holding('Manchuria', 1912, 1931, [1912, ...LANDS.manchuria]),
      holding('Xinjiang', 1912, TODAY, [1912, 85.5, 41.5, 8.6, 4.4]),
      holding('Taiwan', 1945, 1949, [1945, ...LANDS.taiwan]),
      holding('Northeast China', 1945, TODAY, [1945, ...LANDS.manchuria]),
      holding('Tibet and Qinghai', 1951, TODAY, [1951, 90.5, 33.0, 9.4, 4.4]),
    ],
  },
  {
    id: 'north-korea', name: 'North Korea', region: 'east-asia', start: 1948, end: TODAY,
    summary: 'Founded in 1948 in the north of a peninsula divided at the end of the Second World War. Kim Il Sung’s family still rules one of the most closed states in the world.',
    territory: outlines([1948, 127.0, 40.2, 1.8, 1.5]),
  },
  {
    id: 'south-korea', name: 'South Korea', region: 'east-asia', start: 1948, end: TODAY,
    summary: 'Founded in 1948 in the south of a divided peninsula and devastated by the Korean War, it has since gone from one of the world’s poorest countries to one of its richest.',
    territory: outlines([1948, 127.9, 36.3, 1.3, 1.6]),
  },
  {
    id: 'kazakhstan', name: 'Kazakhstan', region: 'steppe', start: 1991, end: TODAY,
    summary: 'The heart of the old steppe, once crossed by Scythians, Turks and Mongols. The last republic to leave the Soviet Union, in 1991, and the world’s largest landlocked country.',
    territory: outlines([1991, 67.0, 48.2, 13.0, 5.4]),
  },

  // ---------- Africa south of the Sahara ----------
  {
    id: 'south-africa', name: 'South Africa', region: 'africa', start: 1910, end: TODAY,
    summary: 'A union of British and Boer territories formed in 1910. Its white minority enforced apartheid from 1948 until the first free elections made Nelson Mandela president in 1994.',
    territory: outlines([1910, ...LANDS.southAfrica]),
    holdings: [holding('South West Africa', 1915, 1990, [1915, ...LANDS.southWestAfrica])],
  },
  {
    id: 'nigeria', name: 'Nigeria', region: 'africa', start: 1960, end: TODAY,
    summary: 'Independent from Britain in 1960. Africa’s most populous country, home to more than 500 languages.',
    territory: outlines([1960, ...LANDS.nigeria]),
  },
  {
    id: 'dr-congo', name: 'DR Congo', region: 'africa', start: 1960, end: TODAY,
    summary: 'Independent from Belgium in 1960, ruled by Mobutu Sese Seko from 1965 to 1997, and then torn by wars that drew in its neighbours. Home to most of the Congo rainforest.',
    territory: outlines([1960, ...LANDS.congo]),
  },
  {
    id: 'tanzania', name: 'Tanzania', region: 'africa', start: 1961, end: TODAY,
    summary: 'Tanganyika, independent in 1961, joined with Zanzibar in 1964 to form Tanzania. Its first president, Julius Nyerere, made Swahili the language of the whole nation.',
    territory: outlines([1961, ...LANDS.tanzania]),
  },
  {
    id: 'uganda', name: 'Uganda', region: 'africa', start: 1962, end: TODAY,
    summary: 'Named after the old kingdom of Buganda and independent from Britain in 1962. It endured the dictatorship of Idi Amin from 1971 to 1979.',
    territory: outlines([1962, ...LANDS.uganda]),
  },
  {
    id: 'kenya', name: 'Kenya', region: 'africa', start: 1963, end: TODAY,
    summary: 'Independent in 1963, a decade after the Mau Mau uprising against British settler rule, and now the commercial hub of East Africa.',
    territory: outlines([1963, ...LANDS.kenya]),
  },

  // ---------- Oceania ----------
  {
    id: 'australia', name: 'Australia', region: 'oceania', start: 1901, end: TODAY,
    summary: 'Six British colonies federated in 1901, on a continent peopled for some 65,000 years. Its first peoples were left out of the official population count until a referendum in 1967.',
    territory: outlines([1901, ...LANDS.australia]),
    holdings: [holding('Papua and New Guinea', 1906, 1975, [1906, ...LANDS.papua])],
    // Near Canberra. The middle of the continent is Aboriginal Australia's.
    seat: [147.0, -33.5],
  },

  // ---------- Countries that qualify by land alone ----------
  {
    id: 'peru', name: 'Peru', region: 'americas', start: 1821, end: TODAY,
    summary: 'Proclaimed independent in Lima in 1821 and made so at Ayacucho in 1824. Heir to the Inca heartland, where millions still speak Quechua.',
    territory: outlines([1821, -75.0, -9.3, 4.6, 7.6, 25]),
  },
  {
    id: 'chile', name: 'Chile', region: 'americas', start: 1818, end: TODAY,
    summary: 'Independent from 1818, it won the nitrate deserts of the north from Peru and Bolivia in the 1880s, and the far south from its native peoples. A dictatorship under Pinochet from 1973 to 1990.',
    territory: outlines(
      [1818, -71.0, -34.5, 1.2, 6.0], [1870, -71.2, -35.5, 1.2, 8.5], [1890, -71.2, -36.5, 1.2, 19.0, -4],
    ),
  },
  {
    id: 'bolivia', name: 'Bolivia', region: 'americas', start: 1825, end: TODAY,
    summary: 'Named after Simón Bolívar in 1825. It lost its coast to Chile in the 1880s and most of the Chaco to Paraguay in the 1930s. Indigenous peoples are a larger share of the population than almost anywhere in the Americas.',
    territory: outlines([1825, -64.6, -16.8, 5.8, 5.9], [1884, -64.0, -16.3, 5.2, 5.8]),
  },
  {
    id: 'venezuela', name: 'Venezuela', region: 'americas', start: 1830, end: TODAY,
    summary: 'The birthplace of Simón Bolívar. It left Gran Colombia in 1830, and has the largest proven oil reserves in the world.',
    territory: outlines([1830, -66.3, 7.3, 5.8, 4.0]),
  },
  {
    id: 'paraguay', name: 'Paraguay', region: 'americas', start: 1811, end: TODAY,
    summary: 'Independent in 1811. Its war of 1864 to 1870 against Brazil, Argentina and Uruguay killed, by many estimates, more than half its people. Most Paraguayans speak Guaraní as well as Spanish.',
    territory: outlines([1811, -58.4, -23.4, 3.4, 3.1, -35]),
  },
  {
    id: 'norway', name: 'Norway', region: 'europe', start: 1905, end: TODAY,
    summary: 'Independent in 1905 after more than five centuries under Danish and then Swedish kings. It struck oil in the North Sea in 1969 and is now one of the richest countries in the world.',
    territory: outlines([1905, ...LANDS.norway]),
  },
  {
    id: 'finland', name: 'Finland', region: 'europe', start: 1917, end: TODAY,
    summary: 'Swedish for over six centuries and Russian for one, independent since 1917. In the Winter War of 1939 it held off a far larger Soviet army, and kept its independence if not all its land.',
    territory: outlines([1917, ...LANDS.finland]),
  },
  {
    id: 'poland-republic', name: 'Poland', region: 'europe', start: 1918, end: TODAY,
    summary: 'Restored in 1918 after 123 years of partition. Germany and the Soviet Union divided it again in 1939, some six million of its people were killed, and in 1945 its borders were moved west. The Solidarity movement helped end communist rule in 1989.',
    territory: outlines(
      [1918, 22.4, 52.0, 4.0, 2.9], [1939, 22.4, 52.0, 4.0, 2.9], [1946, 19.4, 52.0, 3.1, 2.7],
    ),
  },
  {
    id: 'ukraine', name: 'Ukraine', region: 'europe', start: 1991, end: TODAY,
    summary: 'The second most populous republic of the Soviet Union, independent since 1991. Russia seized Crimea in 2014 and launched a full-scale invasion in 2022.',
    territory: outlines([1991, 30.8, 49.1, 5.3, 2.6]),
  },
  {
    id: 'oman', name: 'Oman', region: 'islamic-world', start: 1749, end: TODAY,
    summary: 'Ruled by the same dynasty since the 1740s. It once held Zanzibar and a trading empire along the coast of East Africa.',
    territory: outlines([1749, 56.3, 20.8, 2.6, 3.2, -25]),
    holdings: [
      holding('Zanzibar and the coast', 1749, 1856, [1749, 39.3, -5.6, 1.0, 3.6, -12]),
    ],
  },
  {
    id: 'yemen', name: 'Yemen', region: 'islamic-world', start: 1918, end: TODAY,
    summary: 'The north became independent as the Ottomans withdrew in 1918 and the south from Britain in 1967; the two united in 1990. Divided by civil war since 2014.',
    territory: outlines(
      [1918, 44.4, 15.6, 1.8, 2.0], [1988, 44.4, 15.6, 1.8, 2.0], [1990, 47.6, 15.6, 5.0, 2.6, 12],
    ),
    holdings: [
      holding('South Yemen', 1967, 1990, [1967, 48.8, 14.9, 4.0, 1.8, 14]),
    ],
  },
  {
    id: 'iraq', name: 'Iraq', region: 'islamic-world', start: 1932, end: TODAY,
    summary: 'Independent from Britain in 1932, in the land of Sumer and Babylon. Ruled by Saddam Hussein from 1979 until the American-led invasion of 2003.',
    territory: outlines([1932, ...LANDS.iraq]),
  },
  {
    id: 'uzbekistan', name: 'Uzbekistan', region: 'steppe', start: 1991, end: TODAY,
    summary: 'Independent from the Soviet Union in 1991, in the land of Samarkand and Bukhara, the old cities of the Silk Road.',
    territory: outlines([1991, 63.5, 41.5, 5.6, 2.2, -20]),
  },
  {
    id: 'turkmenistan', name: 'Turkmenistan', region: 'steppe', start: 1991, end: TODAY,
    summary: 'A desert country of old caravan cities such as Merv, independent from the Soviet Union in 1991 and one of the most closed states in the world.',
    territory: outlines([1991, 59.3, 39.2, 4.9, 2.6, -15]),
  },
  {
    id: 'malaysia', name: 'Malaysia', region: 'southeast-asia', start: 1957, end: TODAY,
    summary: 'Malaya, independent from Britain in 1957, joined with Sabah and Sarawak on Borneo in 1963 to form Malaysia. Its crown passes between nine royal houses, five years at a time.',
    territory: outlines([1957, ...LANDS.malaya]),
    holdings: [
      holding('Sabah and Sarawak', 1963, TODAY, [1963, ...LANDS.northBorneo]),
    ],
  },
  {
    id: 'new-zealand', name: 'New Zealand', region: 'oceania', start: 1907, end: TODAY,
    summary: 'A British colony founded on a treaty with the Māori in 1840 and self-governing as a dominion from 1907. In 1893 it had become the first country where women could vote.',
    territory: outlines([1907, ...LANDS.newZealand]),
    seat: [174.6, -37.4],
  },
  {
    id: 'papua-new-guinea', name: 'Papua New Guinea', region: 'oceania', start: 1975, end: TODAY,
    summary: 'Independent from Australia in 1975. More than 800 languages are spoken here, more than in any other country.',
    territory: outlines([1975, ...LANDS.papua]),
  },
  {
    id: 'mali', name: 'Mali', region: 'africa', start: 1960, end: TODAY,
    summary: 'French Sudan took the name of the medieval empire at independence in 1960. Home to Timbuktu and to the great mud-brick mosque of Djenné.',
    territory: outlines([1960, ...LANDS.mali]),
  },
  {
    id: 'niger', name: 'Niger', region: 'africa', start: 1960, end: TODAY,
    summary: 'A Saharan country independent from France in 1960, crossed for centuries by Tuareg caravans through the old city of Agadez.',
    territory: outlines([1960, ...LANDS.niger]),
  },
  {
    id: 'chad', name: 'Chad', region: 'africa', start: 1960, end: TODAY,
    summary: 'Independent from France in 1960, beside the shrinking lake it is named after, and troubled for decades by civil war and invasion from Libya.',
    territory: outlines([1960, ...LANDS.chad]),
  },
  {
    id: 'mauritania', name: 'Mauritania', region: 'africa', start: 1960, end: TODAY,
    summary: 'Independent from France in 1960, where the Maghreb meets West Africa. It was the last country in the world to abolish slavery, in 1981.',
    territory: outlines([1960, ...LANDS.mauritania]),
  },
  {
    id: 'burkina-faso', name: 'Burkina Faso', region: 'africa', start: 1960, end: TODAY,
    summary: 'Independent from France in 1960 as Upper Volta. Thomas Sankara renamed it in 1984: the land of upright people.',
    territory: outlines([1960, ...LANDS.burkinaFaso]),
  },
  {
    id: 'ivory-coast', name: 'Ivory Coast', region: 'africa', start: 1960, end: TODAY,
    summary: 'Independent from France in 1960 and the world’s largest producer of cocoa. It was divided by civil war in the 2000s.',
    territory: outlines([1960, ...LANDS.ivoryCoast]),
  },
  {
    id: 'cameroon', name: 'Cameroon', region: 'africa', start: 1960, end: TODAY,
    summary: 'A German colony split between France and Britain in 1916, and independent from 1960. Its people speak some 250 languages, besides official French and English.',
    territory: outlines([1960, ...LANDS.cameroon]),
  },
  {
    id: 'central-african-republic', name: 'Central African Republic', region: 'africa', start: 1960, end: TODAY,
    summary: 'Independent from France in 1960. It was briefly an empire under Jean-Bédel Bokassa, who crowned himself in 1977.',
    territory: outlines([1960, ...LANDS.centralAfrica]),
  },
  {
    id: 'congo-republic', name: 'Congo Republic', region: 'africa', start: 1960, end: TODAY,
    summary: 'The French side of the Congo river, independent in 1960. Its capital Brazzaville, facing Kinshasa across the water, was for a time the capital of Free France in the Second World War.',
    territory: outlines([1960, ...LANDS.congoRepublic]),
  },
  {
    id: 'madagascar-republic', name: 'Madagascar', region: 'africa', start: 1960, end: TODAY,
    summary: 'Independent from France in 1960. Most of its wild plants and animals live nowhere else on earth.',
    territory: outlines([1960, ...LANDS.madagascar]),
  },
  {
    id: 'somalia', name: 'Somalia', region: 'africa', start: 1960, end: TODAY,
    summary: 'British and Italian Somaliland joined at independence in 1960. Its government collapsed in 1991, and the north has governed itself as Somaliland ever since.',
    territory: outlines([1960, 46.3, 5.3, 2.2, 7.2, -32]),
  },
  {
    id: 'zambia', name: 'Zambia', region: 'africa', start: 1964, end: TODAY,
    summary: 'Northern Rhodesia under British rule, independent in 1964, with an economy built on the copper of its northern mines.',
    territory: outlines([1964, ...LANDS.zambia]),
  },
  {
    id: 'zimbabwe', name: 'Zimbabwe', region: 'africa', start: 1965, end: TODAY,
    summary: 'The white minority of the British colony of Rhodesia declared independence in 1965 and held on until 1980, when majority rule came after a long guerrilla war. Named after Great Zimbabwe.',
    territory: outlines([1965, ...LANDS.zimbabwe]),
  },
  {
    id: 'botswana', name: 'Botswana', region: 'africa', start: 1966, end: TODAY,
    summary: 'Independent from Britain in 1966 as one of the poorest countries in the world. Diamonds found a year later, and steady democracy, made it one of Africa’s most prosperous.',
    territory: outlines([1966, ...LANDS.botswana]),
  },
  {
    id: 'angola', name: 'Angola', region: 'africa', start: 1975, end: TODAY,
    summary: 'Independent from Portugal in 1975 after fourteen years of war, then torn by a civil war that drew in Cuba and South Africa and lasted until 2002.',
    territory: outlines([1975, ...LANDS.angola]),
  },
  {
    id: 'mozambique', name: 'Mozambique', region: 'africa', start: 1975, end: TODAY,
    summary: 'Independent from Portugal in 1975 after ten years of war. The civil war that followed killed about a million people before peace came in 1992.',
    territory: outlines([1975, ...LANDS.mozambique]),
  },
  {
    id: 'namibia', name: 'Namibia', region: 'africa', start: 1990, end: TODAY,
    summary: 'Under German rule tens of thousands of Herero and Nama were killed in the first genocide of the twentieth century. South Africa then held it until independence in 1990.',
    territory: outlines([1990, ...LANDS.southWestAfrica]),
  },
  {
    id: 'south-sudan', name: 'South Sudan', region: 'africa', start: 2011, end: TODAY,
    summary: 'The world’s newest country, independent from Sudan in 2011 after decades of war, and at war with itself only two years later.',
    territory: outlines([2011, 30.2, 7.4, 5.2, 3.1]),
  },
];
