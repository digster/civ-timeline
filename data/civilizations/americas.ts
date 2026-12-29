/** Mesoamerica, the Andes and North America. */
import type { CivSource } from '../types';
import { growing, outlines } from '../geometry';

export const americas: CivSource[] = [
  {
    id: 'olmec', name: 'Olmec', region: 'americas', start: -1500, end: -400,
    summary: 'Mesoamerica’s founding culture, which carved colossal basalt heads and established the ballgame, calendar and iconography later civilizations inherited.',
    territory: growing(-94.5, 18.0, [
      { year: -1500, rx: 1.8, ry: 1.2 },
      { year: -1000, rx: 3.6, ry: 2.2 },
      { year: -400, rx: 1.8, ry: 1.2 },
    ], { seed: 921, rotate: -20 }),
  },
  {
    id: 'maya', name: 'Maya Civilization', region: 'americas', start: -2000, end: 1697,
    summary: 'City-states with the most sophisticated writing system in the Americas, a calendar of extraordinary precision, and independently invented positional zero.',
    territory: growing(-89.5, 17.5, [
      { year: -2000, rx: 2.0, ry: 1.6 },
      { year: 250, rx: 4.5, ry: 3.5 },
      { year: 800, rx: 5.5, ry: 4.2 },
      { year: 1200, rx: 3.5, ry: 2.8 },
      { year: 1697, rx: 2.0, ry: 1.6 },
    ], { seed: 931 }),
  },
  {
    id: 'zapotec', name: 'Zapotec Civilization', region: 'americas', start: -700, end: 1521,
    summary: 'Builders of Monte Albán, levelled from a mountaintop, and users of one of the earliest writing systems in the Americas.',
    territory: growing(-96.7, 16.9, [
      { year: -700, rx: 1.2, ry: 1.0 },
      { year: 300, rx: 2.8, ry: 2.2 },
      { year: 1521, rx: 1.4, ry: 1.1 },
    ], { seed: 941 }),
  },
  {
    id: 'teotihuacan', name: 'Teotihuacan', region: 'americas', start: -100, end: 750,
    summary: 'A meticulously planned city of over 100,000 people, dominated by the Pyramid of the Sun. Its builders’ language and ethnicity remain unknown.',
    territory: growing(-98.8, 19.7, [
      { year: -100, rx: 1.2, ry: 1.0 },
      { year: 450, rx: 4.0, ry: 3.0 },
      { year: 750, rx: 1.5, ry: 1.2 },
    ], { seed: 951 }),
  },
  {
    id: 'toltec', name: 'Toltec', region: 'americas', start: 900, end: 1168,
    summary: 'A militaristic state at Tula whose warrior columns and legends the Aztecs revered as the ancestor of all civilised achievement.',
    territory: growing(-99.3, 20.0, [
      { year: 900, rx: 1.5, ry: 1.2 },
      { year: 1050, rx: 3.2, ry: 2.4 },
      { year: 1168, rx: 1.5, ry: 1.2 },
    ], { seed: 961 }),
  },
  {
    id: 'aztec', name: 'Aztec Empire', region: 'americas', start: 1345, end: 1521,
    summary: 'Tenochtitlan rose on a lake island to become one of the world’s largest cities, running a tribute empire until Cortés and smallpox destroyed it.',
    territory: growing(-99.1, 19.4, [
      { year: 1345, rx: 1.2, ry: 1.0 },
      { year: 1440, rx: 3.5, ry: 2.6 },
      { year: 1500, rx: 5.5, ry: 3.8 },
      { year: 1521, rx: 2.0, ry: 1.5 },
    ], { seed: 971, rotate: -10 }),
  },
  {
    id: 'chavin', name: 'Chavín Culture', region: 'americas', start: -900, end: -200,
    summary: 'An Andean religious centre whose art style spread across Peru, laying the cultural groundwork for every later Andean civilization.',
    territory: growing(-77.2, -9.6, [
      { year: -900, rx: 1.4, ry: 2.0 },
      { year: -500, rx: 2.8, ry: 4.0 },
      { year: -200, rx: 1.4, ry: 2.0 },
    ], { seed: 981, rotate: 15 }),
  },
  {
    id: 'moche', name: 'Moche', region: 'americas', start: 100, end: 700,
    summary: 'North-coast Peruvians who irrigated desert valleys, built adobe pyramids, and left astonishingly realistic portrait pottery.',
    territory: growing(-79.0, -8.0, [
      { year: 100, rx: 1.0, ry: 2.0 },
      { year: 400, rx: 1.8, ry: 4.0 },
      { year: 700, rx: 1.0, ry: 2.0 },
    ], { seed: 991, rotate: 20, irregularity: 0.2 }),
  },
  {
    id: 'nazca', name: 'Nazca', region: 'americas', start: -100, end: 800,
    summary: 'Creators of the vast desert geoglyphs and of underground aqueducts that still deliver water today.',
    territory: growing(-75.0, -14.8, [
      { year: -100, rx: 1.0, ry: 1.4 },
      { year: 300, rx: 2.0, ry: 2.8 },
      { year: 800, rx: 1.0, ry: 1.4 },
    ], { seed: 1001, rotate: 25 }),
  },
  {
    id: 'tiwanaku', name: 'Tiwanaku', region: 'americas', start: 550, end: 1000,
    summary: 'A high-altitude state on Lake Titicaca whose precision stonework and raised-field farming supported a city nearly 4,000 metres above sea level.',
    territory: growing(-68.7, -16.5, [
      { year: 550, rx: 1.5, ry: 1.5 },
      { year: 800, rx: 3.5, ry: 3.0 },
      { year: 1000, rx: 1.5, ry: 1.5 },
    ], { seed: 1011 }),
  },
  {
    id: 'wari', name: 'Wari Empire', region: 'americas', start: 500, end: 1000,
    summary: 'An Andean empire that built the road network and administrative model the Inca would later inherit and extend.',
    territory: growing(-74.2, -13.1, [
      { year: 500, rx: 1.6, ry: 2.2 },
      { year: 800, rx: 3.2, ry: 5.0 },
      { year: 1000, rx: 1.6, ry: 2.2 },
    ], { seed: 1021, rotate: 20 }),
  },
  {
    id: 'inca', name: 'Inca Empire', region: 'americas', start: 1438, end: 1533,
    summary: 'The largest empire in pre-Columbian America, run without writing or wheels — bound instead by 40,000 km of road and the knotted-cord quipu.',
    territory: growing(-72.0, -13.5, [
      { year: 1438, rx: 2.0, ry: 3.0 },
      { year: 1493, rx: 4.5, ry: 14.0 },
      { year: 1527, rx: 5.0, ry: 16.0 },
      { year: 1533, rx: 3.0, ry: 9.0 },
    ], { seed: 1031, rotate: 8, irregularity: 0.2 }),
  },
  {
    id: 'cahokia', name: 'Cahokia & the Mississippians', region: 'americas', start: 900, end: 1400,
    summary: 'North America’s largest pre-Columbian city, whose Monks Mound has a bigger footprint than the Great Pyramid, at the heart of a mound-building world.',
    territory: growing(-89.5, 37.5, [
      { year: 900, rx: 2.0, ry: 1.6 },
      { year: 1100, rx: 6.0, ry: 4.5 },
      { year: 1400, rx: 2.5, ry: 2.0 },
    ], { seed: 1041, rotate: -15 }),
  },
  {
    id: 'puebloan', name: 'Ancestral Puebloans', region: 'americas', start: 700, end: 1400,
    summary: 'Builders of Chaco Canyon’s great houses and the Mesa Verde cliff dwellings, aligned to solar and lunar cycles, abandoned during a decades-long drought.',
    territory: growing(-108.5, 36.5, [
      { year: 700, rx: 1.8, ry: 1.5 },
      { year: 1100, rx: 3.8, ry: 3.0 },
      { year: 1400, rx: 1.8, ry: 1.5 },
    ], { seed: 1051 }),
  },
  {
    id: 'chimu', name: 'Chimú Kingdom', region: 'americas', start: 900, end: 1470,
    summary: 'Builders of Chan Chan, the largest adobe city in the world, on the desert coast of Peru. The Inca conquered them around 1470 and carried off their goldsmiths.',
    territory: outlines([900, -79, -8.1, 0.9, 1.0], [1350, -79.0, -7.6, 1.3, 4.0, 25]),
  },
  {
    id: 'haudenosaunee', name: 'Haudenosaunee Confederacy', region: 'americas', start: 1450, end: 2025,
    summary: 'Five nations, later six, south of Lake Ontario, joined by a Great Law of Peace into a league older than any other government in North America. Also known as the Iroquois.',
    territory: outlines(
      [1450, -76.2, 42.9, 1.8, 0.9], [1680, -77.5, 43.0, 3.6, 1.7], [1779, -76.5, 42.9, 2.2, 1.1],
      [1800, -76.5, 42.9, 1.0, 0.6],
    ),
  },
];
