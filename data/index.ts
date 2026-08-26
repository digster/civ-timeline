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

export const allCivilizations: CivSource[] = [
  ...nearEast, ...egyptNile, ...europe, ...islamicWorld, ...southAsia,
  ...eastAsia, ...steppe, ...southeastAsia, ...africa, ...americas, ...oceania,
];

export { eras } from './eras';
export { events } from './events';
