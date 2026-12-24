import type { LeafShape, PlantForm } from '@/types/botany';
import type { Variety } from '../varieties';

const LASTING: ReadonlySet<LeafShape> = new Set(['needle', 'scale', 'sword', 'pad', 'palm', 'spray', 'tuft', 'cypress', 'fleshy', 'fanpalm', 'paddle', 'holly', 'split']);

const KEEPERS = new Set(
  [
    'holm oak, cork oak, southern magnolia, acacia, eucalyptus, rainbow eucalyptus, banyan, strawberry tree, bonsai, african tulip tree',
    'orange tree, mandarin, kumquat, lemon, lime, grapefruit, olive, mango, avocado, lychee, papaya, banana, coconut, cocoa, coffee, passion fruit, pineapple, jackfruit, guava, carob, cranberry',
    'camellia, gardenia, rhododendron, azalea, bougainvillea, oleander, broom, gorse, lantana, protea, bottlebrush, banksia, mahonia, heather, boxwood, holly, firethorn, cotoneaster, photinia, tea, bay laurel, sagebrush, hibiscus',
    'lavender, sage, hellebore, periwinkle, orchid, anthurium, peace lily, calla, amaryllis, cyclamen, waratah, sea thrift, kangaroo paw',
    'ivy, mistletoe, harts tongue fern, nepenthes, papyrus, pampas grass, blue fescue, rosemary, thyme, lemongrass, sugarcane',
    'crown of thorns, jade plant, welwitschia, ponytail palm, ice plant',
  ]
    .join(', ')
    .split(', '),
);
const SHEDDERS = new Set(['larch', 'dawn redwood', 'bald cypress', 'iris', 'yellow flag', 'corn', 'gladiolus', 'water lily', 'lotus', 'venus flytrap', 'pitcher plant', 'cattail']);

export const isEvergreen = (form: Pick<PlantForm, 'evergreen' | 'leafShape'>) => form.evergreen ?? LASTING.has(form.leafShape);

export const settleSeasons = (rows: readonly Variety[], always = false): readonly Variety[] =>
  rows.map((row) => {
    const name = row.words[0];
    if (SHEDDERS.has(name)) return { ...row, form: { ...row.form, evergreen: false } };
    return always || KEEPERS.has(name) ? { ...row, form: { ...row.form, evergreen: true } } : row;
  });
