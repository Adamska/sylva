import type { Variety } from '../varieties';
import { ARID } from './arid';
import { BORDER } from './border';
import { BULBS } from './bulbs';
import { CONIFERS } from './conifers';
import { KITCHEN } from './kitchen';
import { ORCHARD } from './orchard';
import { FLOWERING_SHRUBS, WOODY_SHRUBS } from './shrubs';
import { BROADLEAVES } from './trees';
import { TROPICAL } from './tropical';
import { WILD, WILDFLOWERS } from './wild';

export { DEFAULT_TREE, FLOWERING_TREE } from './trees';

export const PLANT_GROUPS = ['Trees', 'Conifers', 'Orchard', 'Tropical', 'Shrubs', 'Flowers', 'Wild', 'Kitchen', 'Arid'] as const;
export type PlantGroup = (typeof PLANT_GROUPS)[number];

interface PlantSet {
  group: PlantGroup;
  hostable: boolean;
  rows: readonly Variety[];
}

export const PLANT_SETS: readonly PlantSet[] = [
  { group: 'Trees', hostable: false, rows: BROADLEAVES },
  { group: 'Conifers', hostable: false, rows: CONIFERS },
  { group: 'Orchard', hostable: false, rows: ORCHARD },
  { group: 'Tropical', hostable: false, rows: TROPICAL },
  { group: 'Shrubs', hostable: true, rows: FLOWERING_SHRUBS },
  { group: 'Shrubs', hostable: false, rows: WOODY_SHRUBS },
  { group: 'Flowers', hostable: true, rows: BULBS },
  { group: 'Flowers', hostable: true, rows: BORDER },
  { group: 'Wild', hostable: true, rows: WILDFLOWERS },
  { group: 'Wild', hostable: false, rows: WILD },
  { group: 'Kitchen', hostable: false, rows: KITCHEN },
  { group: 'Arid', hostable: false, rows: ARID },
];

const gather = (hostable: boolean) => PLANT_SETS.filter((set) => set.hostable === hostable).flatMap((set) => set.rows);

export const FLOWERS: readonly Variety[] = gather(true);
export const TREES: readonly Variety[] = gather(false);
export const TREE_HINTS: readonly Variety[] = [...TREES, ...FLOWERS].flatMap((row) => (row.hints ? [{ ...row, words: row.hints }] : []));
