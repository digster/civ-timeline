import { describe, it, expect } from 'vitest';
import { allCivilizations } from '../data/index';
import { COLOURS } from '../scripts/bake';
import { assignColours, colourDistance, encounters, type Encounter } from '../scripts/colors';

const met = encounters(allCivilizations);
const compare = ({ a, b }: Encounter) => {
  const [x, y] = [allCivilizations[a], allCivilizations[b]];
  return { pair: `${x.id} and ${y.id}`, ...colourDistance(COLOURS.get(x.id)!, COLOURS.get(y.id)!) };
};

/**
 * REGRESSION: colours went by position in the list. Tang China and Japan differed
 * by 0.007, where about 0.02 is just noticeable, and 42 pairs of neighbours by
 * less than 0.05.
 */
describe('colours', () => {
  it('tells every pair of neighbours apart', () => {
    const pairs = met.filter((m) => m.neighbours).map(compare);
    expect(pairs.length).toBeGreaterThan(400);
    for (const { pair, typical } of pairs) expect(typical, pair).toBeGreaterThan(0.08);
  });

  it('tells everyone on the map together apart', () => {
    for (const { pair, typical } of met.map(compare)) expect(typical, pair).toBeGreaterThan(0.04);
  });

  it('tells neighbours apart for viewers with deuteranopia too', () => {
    for (const { pair, colourBlind } of met.filter((m) => m.neighbours).map(compare)) {
      expect(colourBlind, pair).toBeGreaterThan(0.03);
    }
  });

  it('gives the same answer every time', () => {
    expect(assignColours(allCivilizations)).toEqual(COLOURS);
  }, 30_000); // a second or so alone, but longer on a machine busy with other work

  it('gives every civilization a colour that shows on the dark map', () => {
    for (const c of allCivilizations) {
      expect(COLOURS.get(c.id), c.id).toMatch(/^#[0-9a-f]{6}$/);
      expect(colourDistance(COLOURS.get(c.id)!, '#16202f').typical, c.id).toBeGreaterThan(0.35);
    }
  });
});
