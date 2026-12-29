/** All authored civilization sources, in one list. */
import type { CivSource } from './types';
import { nearEast } from './civilizations/near-east';
import { egyptNile } from './civilizations/egypt-nile';
import { europe } from './civilizations/europe';
import { islamicWorld } from './civilizations/islamic-world';
import { southAsia } from './civilizations/south-asia';
import { eastAsia } from './civilizations/east-asia';
import { steppe } from './civilizations/steppe';
import { southeastAsia } from './civilizations/southeast-asia';
import { africa } from './civilizations/africa';
import { americas } from './civilizations/americas';
import { oceania } from './civilizations/oceania';
import { modernStates } from './civilizations/modern-states';
import { REGIONS } from '../src/data/schema';

/** By region, then by age: the order the legend lists them in. */
export const allCivilizations: CivSource[] = [
  ...nearEast, ...egyptNile, ...europe, ...islamicWorld, ...southAsia,
  ...eastAsia, ...steppe, ...southeastAsia, ...africa, ...americas, ...oceania,
  ...modernStates,
].sort((a, b) => REGIONS.indexOf(a.region) - REGIONS.indexOf(b.region) || a.start - b.start);

export { eras } from './eras';
export { events } from './events';
