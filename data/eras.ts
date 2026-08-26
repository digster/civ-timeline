/** Age bands drawn behind the timeline track, for orientation while scrubbing. */
import type { Era } from '../src/data/schema';

export const eras: Era[] = [
  { id: 'bronze', label: 'Bronze Age', start: -3500, end: -1200 },
  { id: 'iron', label: 'Iron Age', start: -1200, end: -500 },
  { id: 'classical', label: 'Classical', start: -500, end: 500 },
  { id: 'post-classical', label: 'Post-Classical', start: 500, end: 1500 },
  { id: 'early-modern', label: 'Early Modern', start: 1500, end: 1800 },
  { id: 'modern', label: 'Modern', start: 1800, end: 2025 },
];
