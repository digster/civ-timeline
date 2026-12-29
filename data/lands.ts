/**
 * Outlines used by more than one state.
 *
 * When Algeria passes from France to the Algerians, the land does not change
 * shape. Naming it here lets the holding and the country that follows draw the
 * very same outline, so independence shows as a change of colour alone.
 *
 * Each is `[lon, lat, rx, ry, rotate?]`, with radii in units of ~111 km as in
 * `blob()`. They are meant to be cut off by the coastline.
 */
export type Land = readonly [lon: number, lat: number, rx: number, ry: number, rotate?: number];

const land = (...l: Land): Land => l;

export const LANDS = {
  // Africa
  algeria: land(2.8, 28.3, 8.2, 7.6),
  libya: land(17.2, 27.0, 7.2, 6.3),
  egypt: land(29.8, 26.8, 4.6, 4.9),
  morocco: land(-6.2, 32.0, 4.2, 2.3, 35),
  sudan: land(30.0, 13.2, 7.4, 8.6),
  ethiopia: land(39.4, 8.9, 5.4, 5.2),
  kenya: land(37.9, 0.4, 3.8, 4.0),
  uganda: land(32.4, 1.4, 2.3, 2.6),
  tanzania: land(34.9, -6.3, 5.0, 4.9),
  nigeria: land(8.2, 9.4, 5.5, 4.5),
  congo: land(23.5, -3.2, 7.9, 7.7),
  southAfrica: land(24.6, -29.3, 6.8, 5.0),
  southWestAfrica: land(17.5, -22.3, 4.0, 5.2),

  mali: land(-3.0, 17.5, 6.0, 5.5),
  niger: land(9.2, 17.4, 6.6, 4.9, 20),
  chad: land(18.6, 15.4, 4.6, 7.3),
  mauritania: land(-10.3, 20.6, 5.0, 5.4),
  burkinaFaso: land(-1.6, 12.3, 2.9, 2.3),
  ivoryCoast: land(-5.6, 7.6, 2.9, 2.9),
  cameroon: land(12.6, 5.7, 2.5, 5.0, -12),
  centralAfrica: land(20.7, 6.7, 6.0, 2.7),
  congoRepublic: land(15.2, -0.8, 2.2, 3.9, -25),
  angola: land(17.6, -12.3, 5.6, 5.7),
  zambia: land(27.8, -13.5, 5.6, 3.4),
  zimbabwe: land(29.8, -19.0, 3.4, 2.9),
  botswana: land(23.8, -22.2, 3.9, 3.7),
  mozambique: land(36.5, -18.0, 2.8, 7.5, -25),
  madagascar: land(46.8, -19.2, 2.2, 7.0, -18),

  // Americas
  alaska: land(-153.0, 63.5, 7.0, 5.0),
  canada: land(-97.0, 60.5, 19.5, 11.5),
  thirteenColonies: land(-77.5, 38.0, 3.2, 7.5, -38),
  newSpain: land(-106.0, 28.5, 9.5, 13.0, 25),
  brazil: land(-51.5, -11.5, 14.8, 14.2),

  // Asia
  turkey: land(35.2, 39.0, 7.2, 2.8),
  syria: land(37.2, 34.6, 2.6, 2.7),
  ceylon: land(80.7, 7.7, 1.3, 1.9),
  india: land(79.2, 21.8, 8.6, 11.0),
  pakistan: land(69.3, 30.2, 6.9, 3.3, 45),
  bangladesh: land(90.2, 23.9, 1.7, 2.3),
  burma: land(96.2, 20.5, 3.0, 7.0),
  iraq: land(43.8, 33.2, 3.6, 3.4),
  malaya: land(102.3, 4.0, 1.4, 2.8, 25),
  northBorneo: land(114.6, 4.2, 4.0, 1.6, 38),
  indochina: land(105.0, 16.0, 3.4, 6.2),
  vietnam: land(106.6, 16.0, 2.0, 7.8, 6),
  philippines: land(122.5, 12.5, 3.2, 6.2),
  sumatra: land(101.3, -0.6, 8.0, 1.9, -47),
  java: land(110.2, -7.3, 4.8, 1.2, -7),
  borneo: land(114.0, -1.5, 4.2, 3.6),
  celebes: land(120.9, -2.2, 2.4, 3.8),
  moluccas: land(128.5, -3.2, 2.0, 2.8),
  newGuinea: land(136.8, -4.2, 4.3, 3.6),
  korea: land(127.7, 38.0, 2.4, 3.8),
  manchuria: land(126.0, 46.5, 4.8, 5.2),
  taiwan: land(121.0, 23.7, 0.9, 1.7),

  // Europe
  ireland: land(-8.0, 53.4, 1.9, 2.1),
  iceland: land(-18.8, 64.9, 2.8, 1.7),
  norway: land(15.5, 64.6, 1.7, 7.6, -36),
  finland: land(26.3, 64.2, 2.6, 4.6),
  greenland: land(-41.0, 72.0, 7.5, 11.5),

  // Oceania
  papua: land(144.2, -6.4, 4.0, 3.0),
  newZealand: land(172.6, -41.2, 3.0, 7.5, -38),
  australia: land(134.0, -26.5, 19.0, 15.0),
};
