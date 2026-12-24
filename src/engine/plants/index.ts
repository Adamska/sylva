import type { Variety } from '../varieties';
import { ARID } from './arid';
import { BORDER } from './border';
import { BULBS } from './bulbs';
import { CONIFERS } from './conifers';
import { KITCHEN } from './kitchen';
import { ORCHARD } from './orchard';
import { settleSeasons } from './evergreens';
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

const DESERT = ARID.map((row) => ({ ...row, form: { ground: 'sand' as const, ...row.form } }));

export const PLANT_SETS: readonly PlantSet[] = [
  { group: 'Trees', hostable: false, rows: settleSeasons(BROADLEAVES) },
  { group: 'Conifers', hostable: false, rows: settleSeasons(CONIFERS) },
  { group: 'Orchard', hostable: false, rows: settleSeasons(ORCHARD) },
  { group: 'Tropical', hostable: false, rows: settleSeasons(TROPICAL, true) },
  { group: 'Shrubs', hostable: true, rows: settleSeasons(FLOWERING_SHRUBS) },
  { group: 'Shrubs', hostable: false, rows: settleSeasons(WOODY_SHRUBS) },
  { group: 'Flowers', hostable: true, rows: settleSeasons(BULBS) },
  { group: 'Flowers', hostable: true, rows: settleSeasons(BORDER) },
  { group: 'Wild', hostable: true, rows: settleSeasons(WILDFLOWERS) },
  { group: 'Wild', hostable: false, rows: settleSeasons(WILD) },
  { group: 'Kitchen', hostable: false, rows: settleSeasons(KITCHEN) },
  { group: 'Arid', hostable: false, rows: settleSeasons(DESERT) },
];

const gather = (hostable: boolean) => PLANT_SETS.filter((set) => set.hostable === hostable).flatMap((set) => set.rows);

export const FLOWERS: readonly Variety[] = gather(true);
export const TREES: readonly Variety[] = gather(false);
export const TREE_HINTS: readonly Variety[] = [...TREES, ...FLOWERS].flatMap((row) => (row.hints ? [{ ...row, words: row.hints }] : []));
