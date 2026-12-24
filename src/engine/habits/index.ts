import { HERB_HABITS } from '../herbHabits';
import { TREE_HABITS } from '../treeHabits';
import { ARID_HABITS } from './aridHabits';
import { CONIFER_HABITS } from './coniferHabits';
import { CROWN_HABITS } from './crownHabits';
import { FIELD_HABITS } from './fieldHabits';
import { TROPICAL_HABITS } from './tropicalHabits';
import type { Ground } from '@/types/botany';
import type { Template } from '../varieties';

export { arched, cane, sprouting, TWIGS, wand } from './crownHabits';
export { TUFT_TWIG } from './coniferHabits';
export { BARKS, LEAVES } from './palettes';
export { blades, leafy, patch, rosette, solo, spired, sprays, trio } from './herbKit';
export { trailed } from './fieldHabits';
export { potted } from './tropicalHabits';

const settle = <Habits extends Record<string, Template>>(habits: Habits, ground: Ground): Habits =>
  Object.fromEntries(Object.entries(habits).map(([name, template]) => [name, { ...template, form: { ...template.form, ground } }])) as Habits;

export const HABITS = {
  ...TREE_HABITS,
  ...HERB_HABITS,
  ...CROWN_HABITS,
  ...settle(CONIFER_HABITS, 'needles'),
  ...TROPICAL_HABITS,
  ...settle(ARID_HABITS, 'sand'),
  ...FIELD_HABITS,
  ...settle({ aquatic: FIELD_HABITS.aquatic, marsh: FIELD_HABITS.marsh }, 'water'),
} as const;
