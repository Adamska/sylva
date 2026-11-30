import { HERB_HABITS } from '../herbHabits';
import { TREE_HABITS } from '../treeHabits';
import { ARID_HABITS } from './aridHabits';
import { CONIFER_HABITS } from './coniferHabits';
import { CROWN_HABITS } from './crownHabits';
import { FIELD_HABITS } from './fieldHabits';
import { TROPICAL_HABITS } from './tropicalHabits';

export { cane, TWIGS } from './crownHabits';
export { BARKS, LEAVES } from './palettes';
export { potted } from './tropicalHabits';

export const HABITS = { ...TREE_HABITS, ...HERB_HABITS, ...CROWN_HABITS, ...CONIFER_HABITS, ...TROPICAL_HABITS, ...ARID_HABITS, ...FIELD_HABITS } as const;
