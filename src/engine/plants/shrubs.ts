import { arched, BARKS, HABITS, LEAVES, sprouting, TWIGS } from '../habits';
import { plant, type Variety } from '../varieties';

const { fountain, multistem, mound, cascade, oval, gnarled } = HABITS;
const wood = { bark: BARKS.brown, skin: 'smooth', crown: 'dome', clear: 0.03, mood: 'studio' } as const;
const arching = { ...wood, crown: 'dome', clear: 0 } as const;
const tight = { ...wood, crown: 'round', clear: 0.04 } as const;
const tipped = { twig: TWIGS.crowned } as const;
const small = { iterations: 6 } as const;
const BRISTLING = 'F(0.35)LLL/(137.5)[&(40)F(0.35)LLK]F(0.35)LL/(137.5)[&(36)F(0.35)LLK]W';
const BARE_BLOOM = 'F(0.4)KK/(137.5)[&(50)F(0.35)KK]F(0.4)K/(137.5)[&(46)F(0.3)KK]W';
const tips = (sprout: string, spread?: number) => ({
  rules: [
    { symbol: 'A', successor: sprouting(sprout, spread) },
    { symbol: 'L', successor: 'L' },
    { symbol: 'K', successor: '' },
  ],
});

export const FLOWERING_SHRUBS: readonly Variety[] = [
  plant('Rosa gallica', 'rose, rosier', multistem, { crop: 34, size: [1.2, 1.05, 2], ...wood, ...tipped, leaf: ['pinnate', 10], organ: ['rose', 9, '#c81e3c', '#f0c63a'], grammar: { iterations: 5 } }),
  plant('Rosa canina', 'dog rose, wild rose, eglantine, eglantier', fountain, { crop: 170, size: [2.5, 2.6, 2.2], ...arching, leaf: ['pinnate', 9], organ: ['blossom', 5, '#f5b8cc', '#f0c63a'] }),
  plant('Paeonia lactiflora', 'peony, pivoine', multistem, { crop: 13, size: [0.85, 1, 1.2], ...wood, ...tipped, bark: BARKS.stem, leaf: ['lobed', 15], organ: ['rose', 15, '#f08db4', '#f0c63a'], foliage: LEAVES.deep, form: { woody: true }, grammar: { iterations: 4 }, mood: 'dawn' }),
  plant('Camellia japonica', 'camellia, camelia', oval, { crop: 80, size: [3, 2.4, 7], ...wood, crown: 'oval', ...tipped, leaf: ['ovate', 9], organ: ['rose', 9, '#e0344f', '#f0c63a'], foliage: LEAVES.dark, bark: BARKS.grey, grammar: { iterations: 7 } }),
  plant('Gardenia jasminoides', 'gardenia', multistem, { crop: 45, size: [1.4, 1.4, 3], ...wood, ...tipped, leaf: ['ovate', 10], organ: ['rose', 8, '#f6f3e8', '#f0d46a'], foliage: LEAVES.dark, grammar: small }),
  plant('Jasminum officinale', 'jasmine, jasmin', fountain, { size: [2.4, 2.2, 1.6], ...arching, leaf: ['pinnate', 7], organ: ['blossom', 2.6, '#f8f6ee', '#f0d46a'] }),
  plant('Hibiscus rosa-sinensis', 'hibiscus', multistem, { crop: 34, size: [2.4, 2, 5], ...wood, ...tipped, leaf: ['serrate', 9], organ: ['hibiscus', 14, '#e8324f', '#f5cf3d'], foliage: LEAVES.dark, grammar: small }),
  plant('Rhododendron ponticum', 'rhododendron', multistem, { crop: 90, size: [3, 3.4, 9], ...wood, ...tipped, leaf: ['oblong', 15], organ: ['globe', 14, '#b05fd0', '#f0d0f0'], foliage: LEAVES.dark, grammar: small }),
  plant('Rhododendron indicum', 'azalea, azalee', mound, { size: [1.1, 1.5, 3], ...wood, leaf: ['ovate', 3.4], organ: ['blossom', 5, '#f06aa8', '#f8e0e8'], grammar: { ...tips('K'), iterations: 6 } }),
  plant('Hydrangea macrophylla', 'hydrangea, hortensia', multistem, { crop: 30, size: [1.4, 1.6, 2], ...wood, ...tipped, leaf: ['serrate', 15], organ: ['globe', 18, '#7f9de8', '#b8c8f0'], grammar: { iterations: 5 } }),
  plant('Syringa vulgaris', 'lilac, lilas', multistem, { crop: 340, size: [4.2, 3.6, 9], ...wood, ...tipped, leaf: ['heart', 9], organ: ['plume', 21, '#b48ae0', '#d8c0f0'], bark: BARKS.grey, grammar: small }),
  plant('Buddleja davidii', 'butterfly bush, buddleia, arbre aux papillons', fountain, { crop: 240, size: [2.7, 2.8, 3.6], ...arching, leaf: ['lanceolate', 17], organ: ['plume', 26, '#8a4fd0', '#c79af0'], foliage: LEAVES.grey, grammar: { ...arched('K', 6), iterations: 7 } }),
  plant('Bougainvillea glabra', 'bougainvillea, bougainvillier', fountain, { size: [3.4, 3.6, 7], ...arching, leaf: ['ovate', 7], organ: ['blossom', 5.5, '#e0409a', '#f5e08a'], grammar: { ...arched('KK', 6), tropismGravity: 0.3 }, mood: 'goldenHour' }),
  plant('Nerium oleander', 'oleander, laurier rose', multistem, { crop: 240, size: [3.2, 2.8, 5], ...wood, ...tipped, leaf: ['lanceolate', 16], organ: ['corymb', 13, '#f08ab0', '#f6e0a0'], foliage: LEAVES.grey, grammar: small }),
  plant('Forsythia intermedia', 'forsythia', fountain, { size: [2.5, 2.7, 2.6], ...arching, leaf: ['serrate', 4], organ: ['blossom', 3.4, '#f5d223', '#e0a81a'], grammar: { rules: [arched('').rules[1], { symbol: 'A', successor: 'F&(5)K[\\(66)&(44)F(0.6)KKF(0.6)KKF(0.5)K][/(66)&(50)F(0.6)KKF(0.5)KKL]KF(0.4)KKA' }] } }),
  plant('Spiraea vanhouttei', 'spirea, bridal wreath, spiree', fountain, { crop: 420, size: [1.7, 2.2, 1.6], ...arching, crown: 'weeping', leaf: ['ovate', 3], organ: ['corymb', 4.6, '#f8f6f0', '#e8e0b0'], grammar: { ...arched('K', 9), tropismGravity: 0.3 } }),
  plant('Viburnum opulus', 'viburnum, snowball bush, boule de neige, viorne', multistem, { crop: 110, size: [3.4, 3.2, 7], ...wood, ...tipped, leaf: ['lobed', 9], organ: ['globe', 10, '#f4f6ea', '#d8e8b0'], grammar: small }),
  plant('Philadelphus coronarius', 'mock orange, seringat', multistem, { size: [2.7, 2.4, 4], ...wood, crown: 'vase', clear: 0.03, twig: TWIGS.mixed, leaf: ['ovate', 7], organ: ['blossom', 4.4, '#f8f6f0', '#f0d46a'], grammar: small }),
  plant('Weigela florida', 'weigela', fountain, { crop: 260, size: [2, 2.3, 2.6], ...arching, leaf: ['ovate', 8], organ: ['funnel', 4.4, '#e05a8a', '#f8d0e0'] }),
  plant('Chaenomeles japonica', 'japanese quince, flowering quince, cognassier du japon', multistem, { size: [1.3, 1.7, 3], ...wood, twig: TWIGS.bloom, leaf: ['ovate', 4.5], organ: ['blossom', 4, '#e8402a', '#f5d02a'], form: { angleJitter: 0.6 } }),
  plant('Hamamelis mollis', 'witch hazel, hamamelis', multistem, { size: [4, 4.2, 9], ...wood, crown: 'vase', twig: BARE_BLOOM, leaf: ['round', 10], organ: ['tassel', 4, '#f5c81e', '#a8281e'], bark: BARKS.grey, grammar: { iterations: 7 } }),
  plant('Cotinus coggygria', 'smoke bush, smoke tree, arbre a perruque', multistem, { crop: 260, size: [3.8, 3.8, 9], ...wood, ...tipped, leaf: ['round', 7], organ: ['plume', 24, '#dba0b4', '#c87a9a'], foliage: LEAVES.purple, grammar: small }),
  plant('Tamarix ramosissima', 'tamarisk, tamaris', multistem, { size: [3.6, 3.6, 9], ...wood, crown: 'vase', twig: 'F(0.35)KLK/(137.5)[&(40)F(0.35)LKK]F(0.35)KL/(137.5)[&(36)F(0.35)KLK]W', leaf: ['cypress', 6], organ: ['blossom', 2.6, '#f0a0c0', '#f8d0e0'], foliage: LEAVES.grey, grammar: { tropismGravity: 0.2, iterations: 7 } }),
  plant('Cytisus scoparius', 'broom, genet', fountain, { crop: 900, size: [1.9, 1.8, 2.4], ...arching, leaf: ['lanceolate', 1.6], organ: ['pea', 2.6, '#f5d223', '#e88a1a'], bark: BARKS.stem, form: { woody: true }, grammar: { ...arched('KK', 2), tropismGravity: 0.04 } }),
  plant('Ulex europaeus', 'gorse, ajonc', multistem, { crop: 900, size: [1.6, 1.8, 4], ...wood, twig: TWIGS.mixed, leaf: ['tuft', 3], organ: ['pea', 2.4, '#f5d223', '#e8a81a'], foliage: LEAVES.dark, grammar: { iterations: 7 } }),
  plant('Wisteria sinensis', 'wisteria, glycine', cascade, { crop: 560, pendent: true, size: [5, 6.5, 22], crown: 'weeping', clear: 0.3, leaf: ['pinnate', 26], twig: 'F(0.5)LL/(137.5)[&(40)F(0.4)LL]F(0.45)L[&(60)F(0.3)K]/(137.5)W', organ: ['plume', 34, '#9a7fe0', '#c8b4f0'], bark: BARKS.grey, mood: 'dawn' }),
  plant('Fuchsia magellanica', 'fuchsia', fountain, { crop: 200, pendent: true, size: [1.4, 1.4, 1.6], ...arching, leaf: ['ovate', 4.5], organ: ['bell', 5, '#e03a8a', '#6a2fa8'], grammar: { ...arched('[&(100)f(0.1)K]', 6) } }),
  plant('Lantana camara', 'lantana', multistem, { crop: 300, size: [1.1, 1.5, 2.2], ...wood, ...tipped, leaf: ['serrate', 6], organ: ['corymb', 4.6, '#f08a1c', '#e8328a'], grammar: { iterations: 6 } }),
  plant('Protea cynaroides', 'protea, king protea, protee', multistem, { crop: 16, size: [1.4, 1.4, 4], ...wood, ...tipped, leaf: ['oblong', 11], organ: ['protea', 20, '#f0a0b0', '#f6ecd8'], foliage: LEAVES.grey, grammar: { iterations: 5 }, mood: 'goldenHour' }),
  plant('Callistemon citrinus', 'bottlebrush, callistemon, rince bouteille', multistem, { crop: 320, size: [3.2, 2.9, 7], ...wood, ...tipped, leaf: ['lanceolate', 7], organ: ['plume', 12, '#d8141e', '#f5c02a'], foliage: LEAVES.grey, grammar: { ...small, tropismGravity: 0.16 } }),
  plant('Banksia serrata', 'banksia', gnarled, { crop: 70, size: [6, 5.4, 26], crown: 'dome', ...tipped, leaf: ['serrate', 13], organ: ['spike', 14, '#e8c84a', '#b8782a'], foliage: LEAVES.grey, bark: BARKS.grey, grammar: { iterations: 7 } }),
  plant('Mahonia aquifolium', 'mahonia, oregon grape', multistem, { crop: 130, size: [1.5, 1.4, 2.6], ...wood, ...tipped, leaf: ['holly', 9], organ: ['plume', 9, '#f5d223', '#e0b01a'], foliage: LEAVES.dark, grammar: small }),
  plant('Erica carnea', 'heather, heath, bruyere', mound, { crop: 420, size: [0.3, 0.55, 0.4], ...wood, leaf: ['tuft', 1.6], organ: ['plume', 5, '#d07ab8', '#a04f88'], grammar: { ...tips('F(0.3)K', 26), iterations: 5 }, mood: 'dawn' }),
];

export const WOODY_SHRUBS: readonly Variety[] = [
  plant('Buxus sempervirens', 'boxwood, box, buis', multistem, { size: [1.2, 1.25, 4], ...tight, hints: ['bush', 'shrub', 'hedge', 'thicket', 'topiary', 'buisson', 'arbuste', 'haie'], leaf: ['round', 2], foliage: LEAVES.deep, grammar: { iterations: 8 } }),
  plant('Ilex aquifolium', 'holly, houx', oval, { size: [9, 5, 30], crown: 'cone', leaf: ['holly', 8], twig: TWIGS.fruit, organ: ['cluster', 4, '#c8201e', '#7a1412'], foliage: LEAVES.dark, bark: BARKS.grey, skin: 'smooth', mood: 'studio' }),
  plant('Pyracantha coccinea', 'firethorn, pyracantha, buisson ardent', multistem, { size: [2.8, 2.6, 5], ...wood, twig: TWIGS.mixed, leaf: ['ovate', 4], organ: ['cluster', 6, '#f0601c', '#e8301e'], foliage: LEAVES.dark }),
  plant('Cotoneaster horizontalis', 'cotoneaster', multistem, { size: [0.75, 1.9, 2.2], ...wood, crown: 'umbrella', clear: 0, twig: TWIGS.mixed, leaf: ['round', 1.2], organ: ['berry', 0.9, '#d8281e', '#8a1a12'], foliage: LEAVES.dark, grammar: { axiom: '[&(56)F(0.6)X]/(74)[&(66)F(0.6)X]/(74)[&(48)F(0.6)X]/(74)[&(62)F(0.6)X]/(74)[&(52)F(0.6)X]/(74)[&(24)F(0.4)X]' } }),
  plant('Berberis thunbergii', 'barberry, epine vinette, berberis', multistem, { size: [1.3, 1.5, 2], ...wood, twig: TWIGS.mixed, leaf: ['round', 2.2], organ: ['berry', 0.9, '#d8281e', '#8a1a12'], foliage: LEAVES.purple, grammar: { iterations: 6 } }),
  plant('Cornus alba', 'red dogwood, red twig dogwood, cornouiller blanc', fountain, { size: [2.2, 2.2, 2.4], ...arching, leaf: ['ovate', 8], bark: ['#7a0f16', '#e02a2a'], foliage: LEAVES.lime, organ: ['corymb', 4, '#f4f2ea', '#c8d0e0'], grammar: { ...arched('K', 1) } }),
  plant('Euonymus alatus', 'burning bush, spindle, fusain', multistem, { size: [2.2, 2.5, 3.4], ...wood, leaf: ['ovate', 5], foliage: ['#8a1420', '#e82a3a', '#f0704a'] }),
  plant('Photinia fraseri', 'photinia', multistem, { size: [3.4, 2.9, 7], ...wood, crown: 'round', clear: 0.06, leaf: ['oblong', 10], foliage: ['#2a4a22', '#c8402a', '#f08a4a'], grammar: { iterations: 7 } }),
  plant('Prunus spinosa', 'blackthorn, sloe, prunellier', multistem, { size: [3.2, 3.1, 7], ...wood, twig: TWIGS.bloom, leaf: ['ovate', 3], organ: ['blossom', 1.9, '#f8f6f0', '#e8d88a'], bark: ['#1a1414', '#4a3a3a'], form: { angleJitter: 0.6 }, mood: 'dawn' }),
  plant('Camellia sinensis', 'tea, tea bush, theier', multistem, { size: [1.1, 1.3, 3], ...tight, crown: 'dome', leaf: ['serrate', 6], foliage: LEAVES.deep, grammar: { iterations: 6 } }),
  plant('Laurus nobilis', 'bay laurel, bay, laurier sauce, laurier', oval, { size: [6, 3.4, 18], crown: 'cone', leaf: ['ovate', 8], foliage: LEAVES.dark, bark: BARKS.grey, skin: 'smooth', mood: 'studio' }),
  plant('Artemisia tridentata', 'sagebrush, armoise', multistem, { size: [1.2, 1.4, 5], ...wood, leaf: ['lanceolate', 3], foliage: ['#5a6a5a', '#a8b8a0', '#d8e0c0'], bark: BARKS.grey, skin: 'fibrous', form: { angleJitter: 0.6 }, mood: 'goldenHour' }),
];
