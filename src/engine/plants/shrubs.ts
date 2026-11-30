import { BARKS, cane, HABITS, LEAVES, TWIGS } from '../habits';
import { plant, type Variety } from '../varieties';

const { shrub, bush, mound, fountain, multistem, cascade, oval, gnarled } = HABITS;
const wood = { bark: BARKS.brown } as const;

export const FLOWERING_SHRUBS: readonly Variety[] = [
  plant('Rosa gallica', 'rose, rosier', shrub, { organ: ['rose', 0.26, '#c81e3c', '#f0c63a'], leaf: ['pinnate', 0.2], ...wood }),
  plant('Rosa canina', 'dog rose, wild rose, eglantine, eglantier', fountain, { organ: ['blossom', 0.16, '#f5b8cc', '#f0c63a'], leaf: ['pinnate', 0.2], ...wood }),
  plant('Paeonia lactiflora', 'peony, pivoine', shrub, { organ: ['rose', 0.34, '#f08db4', '#f0c63a'], leaf: ['lobed', 0.2], grammar: { iterations: 4 } }),
  plant('Camellia japonica', 'camellia, camelia', shrub, { organ: ['rose', 0.22, '#e0344f', '#f0c63a'], leaf: ['oblong', 0.14], foliage: LEAVES.dark, ...wood }),
  plant('Gardenia jasminoides', 'gardenia', shrub, { organ: ['rose', 0.18, '#f6f3e8', '#f0d46a'], leaf: ['oblong', 0.12], foliage: LEAVES.dark, ...wood }),
  plant('Jasminum officinale', 'jasmine, jasmin', fountain, { organ: ['star', 0.1, '#f8f6ee', '#f0d46a'], leaf: ['pinnate', 0.14], grammar: { tropismGravity: 0.1 } }),
  plant('Hibiscus rosa-sinensis', 'hibiscus', shrub, { organ: ['hibiscus', 0.3, '#e8324f', '#f5cf3d'], leaf: ['serrate', 0.14], foliage: LEAVES.dark, ...wood }),
  plant('Rhododendron ponticum', 'rhododendron', shrub, { organ: ['pompom', 0.26, '#b05fd0', '#f0d0f0'], leaf: ['oblong', 0.16], foliage: LEAVES.dark, ...wood }),
  plant('Rhododendron indicum', 'azalea, azalee', mound, { organ: ['poppy', 0.14, '#f06aa8', '#f8e0e8'], leaf: ['ovate', 0.08], grammar: { rules: [{ symbol: 'A', successor: 'F[&(38)A]/(137.5)[&(34)A]LK' }, { symbol: 'L', successor: 'L' }, { symbol: 'K', successor: '' }] }, form: { trunkRadius: 0.06 } }),
  plant('Hydrangea macrophylla', 'hydrangea, hortensia', shrub, { organ: ['pompom', 0.32, '#7f9de8', '#b8c8f0'], leaf: ['serrate', 0.18] }),
  plant('Syringa vulgaris', 'lilac, lilas', multistem, { organ: ['spike', 0.26, '#b48ae0', '#d8c0f0'], leaf: ['heart', 0.11], twig: 'F(0.5)LL/(137.5)F(0.5)LLK', grammar: { iterations: 5 }, bark: BARKS.grey }),
  plant('Buddleja davidii', 'butterfly bush, buddleia, arbre aux papillons', fountain, { organ: ['spike', 0.3, '#8a4fd0', '#f0a02a'], leaf: ['lanceolate', 0.18], foliage: LEAVES.grey, grammar: { rules: [{ symbol: 'A', successor: `${cane('', 6)}K` }, { symbol: 'K', successor: '' }], iterations: 8 } }),
  plant('Bougainvillea glabra', 'bougainvillea, bougainvillier', fountain, { organ: ['blossom', 0.14, '#e0409a', '#f5e08a'], leaf: ['ovate', 0.1], grammar: { tropismGravity: 0.5 }, ...wood, mood: 'goldenHour' }),
  plant('Nerium oleander', 'oleander, laurier rose', bush, { organ: ['blossom', 0.14, '#f08ab0', '#f6e0a0'], leaf: ['lanceolate', 0.18], foliage: LEAVES.grey, grammar: { rules: [{ symbol: 'A', successor: 'FLL[+(32)/(40)AK]/(137.5)[-(28)AK]' }, { symbol: 'K', successor: '' }] } }),
  plant('Forsythia intermedia', 'forsythia', fountain, { organ: ['star', 0.1, '#f5d223', '#e0a81a'], leaf: ['serrate', 0.1], grammar: { rules: [{ symbol: 'A', successor: cane('[^(70)f(0.1)K][\\(90)^(70)f(0.1)K]') }] }, ...wood }),
  plant('Spiraea vanhouttei', 'spirea, bridal wreath, spiree', fountain, { organ: ['pompom', 0.1, '#f8f6f0', '#e8e0b0'], leaf: ['ovate', 0.07], grammar: { tropismGravity: 0.6 } }),
  plant('Viburnum opulus', 'viburnum, snowball bush, boule de neige, viorne', shrub, { organ: ['pompom', 0.26, '#f4f6ea', '#d8e8b0'], leaf: ['lobed', 0.14], ...wood }),
  plant('Philadelphus coronarius', 'mock orange, seringat', shrub, { organ: ['blossom', 0.14, '#f8f6f0', '#f0d46a'], leaf: ['ovate', 0.11], ...wood }),
  plant('Weigela florida', 'weigela', fountain, { organ: ['trumpet', 0.12, '#e05a8a', '#f8d0e0'], leaf: ['ovate', 0.11], ...wood }),
  plant('Chaenomeles japonica', 'japanese quince, flowering quince, cognassier du japon', gnarled, { organ: ['blossom', 0.11, '#e8402a', '#f5d02a'], leaf: ['ovate', 0.07], twig: 'F(0.4)K/(137.5)[&(44)F(0.3)KL]/(137.5)F(0.4)KW', form: { trunkRadius: 0.07 }, bark: BARKS.brown, grammar: { stepLength: 0.2 } }),
  plant('Hamamelis mollis', 'witch hazel, hamamelis', multistem, { organ: ['star', 0.1, '#f5c81e', '#a8281e'], leaf: ['round', 0.1], twig: 'F(0.5)K/(137.5)+(14)F(0.5)KK/(137.5)-(10)W', bark: BARKS.grey, skin: 'smooth', form: { leafSize: 0.04 } }),
  plant('Cotinus coggygria', 'smoke bush, smoke tree, arbre a perruque', multistem, { organ: ['pompom', 0.2, '#e8a0b8', '#c87a9a'], leaf: ['round', 0.1], twig: TWIGS.mixed, foliage: LEAVES.purple, grammar: { iterations: 5 } }),
  plant('Tamarix ramosissima', 'tamarisk, tamaris', fountain, { organ: ['spike', 0.14, '#f0a0c0', '#f8d0e0'], leaf: ['scale', 0.1], foliage: LEAVES.grey, grammar: { tropismGravity: 0.5, iterations: 9 }, ...wood }),
  plant('Cytisus scoparius', 'broom, genet', fountain, { organ: ['blossom', 0.08, '#f5d223', '#e88a1a'], leaf: ['needle', 0.05], bark: BARKS.stem, grammar: { tropismGravity: 0.1 } }),
  plant('Ulex europaeus', 'gorse, ajonc', mound, { organ: ['blossom', 0.07, '#f5d223', '#e8a81a'], leaf: ['needle', 0.07], foliage: LEAVES.dark, grammar: { rules: [{ symbol: 'A', successor: 'F[&(38)A]/(137.5)[&(34)A]LK' }, { symbol: 'L', successor: 'L' }, { symbol: 'K', successor: '' }], stepLength: 0.26 } }),
  plant('Wisteria sinensis', 'wisteria, glycine', cascade, { organ: ['bell', 0.1, '#9a7fe0', '#6a4fb0'], leaf: ['pinnate', 0.22], mood: 'dawn' }),
  plant('Fuchsia magellanica', 'fuchsia', fountain, { organ: ['bell', 0.16, '#e03a8a', '#6a2fa8'], leaf: ['ovate', 0.09], grammar: { rules: [{ symbol: 'A', successor: cane('[&(100)f(0.1)K]') }] } }),
  plant('Lantana camara', 'lantana', mound, { organ: ['pompom', 0.1, '#f08a1c', '#e8328a'], leaf: ['serrate', 0.08], grammar: { rules: [{ symbol: 'A', successor: 'F[&(38)A]/(137.5)[&(34)A]LK' }, { symbol: 'L', successor: 'L' }, { symbol: 'K', successor: '' }] } }),
  plant('Protea cynaroides', 'protea, king protea, protee', shrub, { organ: ['protea', 0.34, '#f0a0b0', '#f6ecd8'], leaf: ['oblong', 0.14], foliage: LEAVES.grey, grammar: { iterations: 4 }, ...wood, mood: 'goldenHour' }),
  plant('Callistemon citrinus', 'bottlebrush, callistemon, rince bouteille', fountain, { organ: ['spike', 0.24, '#d8141e', '#f5c02a'], leaf: ['lanceolate', 0.1], foliage: LEAVES.grey, grammar: { rules: [{ symbol: 'A', successor: `${cane('', 9)}K` }, { symbol: 'K', successor: '' }] }, ...wood }),
  plant('Banksia serrata', 'banksia', gnarled, { organ: ['spike', 0.3, '#e8c84a', '#b8782a'], leaf: ['serrate', 0.14], twig: 'F(0.4)LLL/(137.5)[&(44)F(0.3)LL]/(137.5)F(0.4)LLWK', foliage: LEAVES.grey, grammar: { rules: [{ symbol: 'X', successor: 'F[\\(40)&(44)Y]/(137.5)F[&(36)Y]' }, { symbol: 'Y', successor: 'F[+(40)W]/(137.5)[-(36)W]F[&(20)W]' }, { symbol: 'W', successor: 'F(0.4)LLL/(137.5)[&(44)F(0.3)LL]/(137.5)F(0.4)LLWK' }, { symbol: 'K', successor: '' }] } }),
  plant('Mahonia aquifolium', 'mahonia, oregon grape', shrub, { organ: ['spike', 0.16, '#f5d223', '#e0b01a'], leaf: ['holly', 0.14], foliage: LEAVES.dark, ...wood, grammar: { iterations: 4 } }),
  plant('Erica carnea', 'heather, heath, bruyere', mound, { organ: ['bell', 0.05, '#d07ab8', '#a04f88'], leaf: ['needle', 0.05], grammar: { rules: [{ symbol: 'A', successor: 'F[&(38)A]/(137.5)[&(34)A]LK' }, { symbol: 'L', successor: 'L' }], stepLength: 0.16 }, mood: 'dawn' }),
];

export const WOODY_SHRUBS: readonly Variety[] = [
  plant('Buxus sempervirens', 'boxwood, box, buis', mound, { hints: ['bush', 'shrub', 'hedge', 'thicket', 'topiary', 'buisson', 'arbuste', 'haie'], leaf: ['round', 0.05], foliage: LEAVES.deep, grammar: { iterations: 6, stepLength: 0.16 }, form: { trunkRadius: 0.07 } }),
  plant('Ilex aquifolium', 'holly, houx', oval, { leaf: ['holly', 0.17], twig: TWIGS.fruit, organ: ['berry', 0.06, '#c8201e', '#7a1412'], foliage: LEAVES.dark, bark: BARKS.grey, skin: 'smooth', grammar: { stepLength: 0.26, iterations: 7 }, mood: 'studio' }),
  plant('Pyracantha coccinea', 'firethorn, pyracantha, buisson ardent', fountain, { organ: ['cluster', 0.12, '#f0601c', '#e8301e'], leaf: ['ovate', 0.07], foliage: LEAVES.dark, bark: BARKS.brown, grammar: { tropismGravity: 0.1 } }),
  plant('Cotoneaster horizontalis', 'cotoneaster', HABITS.creeper, { organ: ['berry', 0.05, '#d8281e', '#8a1a12'], leaf: ['round', 0.05], foliage: LEAVES.dark, bark: BARKS.brown, grammar: { iterations: 5, rules: [{ symbol: 'A', successor: 'F[+(50)F(0.6)LLK][-(50)F(0.6)LLK]L^(4)A' }] } }),
  plant('Berberis thunbergii', 'barberry, epine vinette, berberis', mound, { organ: ['berry', 0.05, '#d8281e', '#8a1a12'], leaf: ['round', 0.05], foliage: LEAVES.purple, grammar: { rules: [{ symbol: 'A', successor: 'F[&(38)A]/(137.5)[&(34)A]LK' }, { symbol: 'L', successor: 'L' }, { symbol: 'K', successor: '' }] } }),
  plant('Cornus alba', 'red dogwood, red twig dogwood, cornouiller blanc', fountain, { leaf: ['ovate', 0.12], bark: ['#7a0f16', '#e02a2a'], skin: 'smooth', foliage: LEAVES.lime, organ: ['berry', 0.05, '#f0f0e8', '#c8d0e0'], grammar: { rules: [{ symbol: 'A', successor: cane('', 1) }] } }),
  plant('Euonymus alatus', 'burning bush, spindle, fusain', bush, { leaf: ['ovate', 0.09], foliage: ['#8a1420', '#e82a3a', '#f0704a'], bark: BARKS.brown }),
  plant('Photinia fraseri', 'photinia', bush, { leaf: ['oblong', 0.13], foliage: ['#2a4a22', '#c8402a', '#f08a4a'], bark: BARKS.brown }),
  plant('Prunus spinosa', 'blackthorn, sloe, prunellier', gnarled, { leaf: ['ovate', 0.06], twig: 'F(0.4)KK/(137.5)[&(44)F(0.3)KL]/(137.5)F(0.4)KW', organ: ['blossom', 0.07, '#f8f6f0', '#e8d88a'], bark: ['#1a1414', '#4a3a3a'], form: { trunkRadius: 0.1 } }),
  plant('Camellia sinensis', 'tea, tea bush, theier', mound, { leaf: ['serrate', 0.09], foliage: LEAVES.deep, grammar: { iterations: 6 }, form: { trunkRadius: 0.07 } }),
  plant('Laurus nobilis', 'bay laurel, bay, laurier sauce, laurier', oval, { leaf: ['oblong', 0.15], foliage: LEAVES.dark, bark: BARKS.grey, skin: 'smooth', grammar: { stepLength: 0.24, iterations: 7 }, mood: 'studio' }),
  plant('Artemisia tridentata', 'sagebrush, armoise', mound, { leaf: ['lanceolate', 0.14], foliage: ['#5a6a5a', '#a8b8a0', '#d8e0c0'], bark: BARKS.grey, grammar: { iterations: 6 }, mood: 'goldenHour' }),
];
