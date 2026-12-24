import { BARKS, HABITS, LEAVES, patch, TWIGS } from '../habits';
import { plant, ring, type Variety } from '../varieties';
import type { Grammar } from '@/types/botany';

const { agave, rosette, spiked, barrel, columns, pads, jade, cactus, dragon, yucca, umbrella, bottle, multistem, fountain, mound, basal } = HABITS;
const stone = ['#5a5a50', '#b0ac98'] as const;
const pale = ['#6a6458', '#cfc8b4'] as const;
const SPINES = {
  gold: ['#a8781e', '#f0d070', '#f8e8a0'],
  pale: ['#8a7a5a', '#e8dcc0', '#f4ecd8'],
  dark: ['#4a3a2a', '#9a8464', '#c8b48a'],
  white: ['#c8c4b8', '#ffffff', '#ffffff'],
} as const;
const green = { form: { woody: false } } as const;

type Tier = readonly [count: number, from: number, to: number, scale: number];

const spiral = ([count, from, to, scale]: Tier) =>
  `${ring(Array.from({ length: count }, (_, index) => Math.round(from + ((to - from) * index) / Math.max(1, count - 1))), scale === 1 ? 'L' : `L(${scale})`, 137)}/(137)`;

const whorled = (tiers: readonly Tier[], tail = '', extra: Grammar['rules'] = []): Partial<Grammar> => ({
  axiom: `F(0.03)${'ABD'.slice(0, tiers.length)}${tail}`,
  rules: [...tiers.map((tier, index) => ({ symbol: 'ABD'[index], successor: spiral(tier) })), ...extra],
  iterations: 1,
});

const canes = (inner: string, outer: string, cane: string, extra: Grammar['rules'] = [], iterations = 3): Partial<Grammar> => ({
  axiom: 'F(0.04)AB',
  rules: [{ symbol: 'A', successor: inner }, { symbol: 'B', successor: outer }, { symbol: 'C', successor: cane }, ...extra],
  iterations,
});

export const ARID: readonly Variety[] = [
  plant('Agave americana', 'agave, century plant, desert agave', agave, { hints: ['succulent', 'rosette', 'succulente'] }),
  plant('Agave victoriae-reginae', 'queen victoria agave, agave royale', rosette, { size: [0.3, 0.45, 4], leaf: ['sword', 21], foliage: ['#1f3f34', '#5f8f7a', '#e8f0e0'], mood: 'studio', grammar: whorled([[10, 4, 34, 0.62], [10, 38, 60, 0.85], [13, 62, 88, 1]]) }),
  plant('Agave parryi', 'flowering agave, agave en fleur', spiked, { size: [5, 1.5, 9], leaf: ['sword', 72], organ: ['globe', 32, '#e8d84a', '#b8a82a'], foliage: ['#4a6a6a', '#9ab8b0', '#d8e8d8'], grammar: whorled([[10, 6, 44, 0.75], [13, 48, 84, 1]], 'F(1.6)F(1.6)F(1.2)XXXF(0.3)K', [{ symbol: 'X', successor: '[&(72)F(0.62)^(44)F(0.2)K]/(137)F(0.2)[&(68)F(0.56)^(40)F(0.2)K]/(137)F(0.2)[&(64)F(0.46)^(36)F(0.18)K(0.9)]/(137)F(0.2)' }]) }),
  plant('Aloe vera', 'aloe, aloe vera, aloes', rosette, { size: [0.95, 0.75, 1.6], leaf: ['sword', 50], foliage: ['#2f5f3a', '#7fbf7a', '#d0f08a'], organ: ['plume', 26, '#f0a02a', '#e8d04a'], grammar: whorled([[8, 4, 26, 0.72], [11, 30, 66, 1]], '[&(6)F(1)F(0.9)F(0.4)K]') }),
  plant('Aloidendron dichotomum', 'quiver tree, kokerboom, arbre a carquois', dragon, { size: [6, 4.6, 80], crown: 'dome', clear: 0.42, leaf: ['sword', 32], bark: ['#8a7a58', '#e8dcb8'], skin: 'flaky', foliage: LEAVES.succulent, mood: 'goldenHour' }),
  plant('Dracaena cinnabari', 'dragon blood tree, dragonnier de socotra', umbrella, { size: [7, 8, 62], crown: 'umbrella', clear: 0.6, leaf: ['sword', 46], bark: stone, skin: 'smooth', foliage: LEAVES.dark, grammar: { axiom: 'F(2.8)/(40)F(1)[&(56)A]/(72)[&(62)A]/(72)[&(52)A]/(72)[&(60)A]/(72)[&(58)A]/(36)[&(26)A]/(180)[&(30)A]', rules: [{ symbol: 'A', successor: `F^(8)F${ring([20, 42, 60, 78, 30, 52, 70, 88], 'L', 137)}[+(30)A]/(180)[-(30)A]` }, { symbol: 'L', successor: '' }], iterations: 6 } }),
  plant('Dracaena draco', 'dragon tree, dragonnier', dragon, { size: [9, 8.5, 120], crown: 'umbrella', clear: 0.45, leaf: ['sword', 54] }),
  plant('Yucca brevifolia', 'joshua tree, arbre de josue', yucca, { hints: ['desert'], size: [7, 5, 46], leaf: ['sword', 27], organ: ['globe', 28, '#f4f1dc', '#d9d0a0'], crop: 9 }),
  plant('Yucca filamentosa', 'yucca', spiked, { size: [1.75, 1.2, 2.6], leaf: ['sword', 60], organ: ['bell', 5.5, '#f6f3e4', '#e8e0b0'], foliage: LEAVES.deep, grammar: { axiom: 'F(0.03)ABF(1.2)F(1)PPPPPPPF(0.1)K', rules: [{ symbol: 'A', successor: spiral([10, 4, 38, 0.85]) }, { symbol: 'B', successor: spiral([13, 42, 84, 1]) }, { symbol: 'P', successor: 'F(0.13)[&(68)F(0.24)[+(40)f(0.08)K]KF(0.14)K]/(137)F(0.13)[&(68)F(0.22)[-(40)f(0.08)K]KF(0.14)K]/(137)' }], iterations: 1 } }),
  plant('Carnegiea gigantea', 'cactus, saguaro, cierge', cactus, { size: [11, 5, 52], leaf: ['needle', 5], foliage: SPINES.pale, organ: ['poppy', 22, '#f6f1e4', '#f0c63a'] }),
  plant('Stenocereus thurberi', 'organ pipe cactus, cactus tuyau d orgue', columns, { size: [5, 3.8, 15], leaf: ['needle', 1.6], foliage: SPINES.dark, organ: ['poppy', 9, '#f3dce4', '#f0c63a'], grammar: canes(ring([6, 30, 52, 20, 42, 60, 34], 'C', 137), ring([36, 56, 64, 16, 48, 62], 'C(0.9)', 137), 'F(0.3)^(14)F(0.3)^(12)F(0.4)^(8)F(0.8)^(4)F(1.8)F(1.6)K', [], 2) }),
  plant('Cephalocereus senilis', 'old man cactus, cactus vieillard', columns, { size: [2.6, 1, 22], leaf: ['needle', 12], foliage: SPINES.white, bark: ['#a09a8c', '#f4f2ea'], ...green, organ: ['poppy', 8, '#f0c8b8', '#f0c63a'], grammar: { axiom: '[&(2)A]/(97)[&(80)f(0.7)^(77)A]/(131)[&(80)f(0.6)^(76)B]', rules: [{ symbol: 'A', successor: 'F(1.2)F(1.2)F(1.6)K' }, { symbol: 'B', successor: 'F(1)F(1.2)' }] } }),
  plant('Echinocactus grusonii', 'barrel cactus, golden barrel, coussin de belle mere', barrel, { size: [0.85, 0.85, 84], leaf: ['needle', 5], foliage: SPINES.gold, organ: ['poppy', 6.5, '#f2d12e', '#d99a1a'] }),
  plant('Opuntia ficus-indica', 'prickly pear, opuntia, figuier de barbarie', pads, { crop: 46, size: [2, 2, 5], leaf: ['paddle', 46], organ: ['egg', 8.5, '#e8701e', '#c8301a'] }),
  plant('Schlumbergera truncata', 'christmas cactus, cactus de noel', fountain, { size: [0.17, 0.56, 0.35], leaf: ['paddle', 7], organ: ['lily', 6, '#e8328a', '#f8d0e0'], bark: BARKS.cactus, skin: 'smooth', foliage: ['#2a5a34', '#5a9a4a', '#8ab86a'], grammar: canes(ring([8, 26, 44, 18, 36, 54, 62], 'C', 137), ring([30, 50, 14, 40, 58, 22, 66], 'C', 137), 'XX[+(26)XX&(10)LFK][-(24)XLF]XX&(8)LFK', [{ symbol: 'X', successor: 'LF&(14)' }]) }),
  plant('Euphorbia ingens', 'candelabra tree, euphorbia, euphorbe candelabre', cactus, { size: [7, 5.6, 42], leaf: ['needle', 1.4], foliage: SPINES.dark, organ: ['berry', 2, '#e8d84a', '#c8a82a'], grammar: { axiom: 'F(1)F(0.8)AF(0.4)/(36)BF(0.5)Y', rules: [{ symbol: 'A', successor: ring([74, 78, 70, 76, 72], 'X', 72) }, { symbol: 'B', successor: ring([60, 64, 56, 62, 58], 'X', 72) }, { symbol: 'X', successor: 'F(0.7)^(40)F(0.3)^(24)Z[&(48)F(0.3)^(40)Z][+(46)F(0.3)-(38)Z][-(46)F(0.3)+(38)Z]' }, { symbol: 'Y', successor: `${ring([30, 34, 28, 32], 'F(0.4)^(22)Z', 90)}Z` }, { symbol: 'Z', successor: 'F(0.9)F(0.8)F(0.6)K' }], iterations: 4, radiusScale: 0.8 } }),
  plant('Fouquieria splendens', 'ocotillo', fountain, { size: [4.6, 3.6, 4], leaf: ['ovate', 4.5], organ: ['plume', 24, '#e8301e', '#f0602a'], bark: ['#4a4a38', '#a89a7a'], skin: 'ribbed', foliage: LEAVES.fresh, mood: 'goldenHour', grammar: canes(ring([4, 13, 22, 30, 9, 18, 26], 'C', 137), ring([34, 15, 24, 38, 7, 28, 20], 'C(0.9)', 137), 'XXXXXXXXK', [{ symbol: 'X', successor: 'F(0.3)L/(137)F(0.3)L/(137)&(1)' }]) }),
  plant('Adenium obesum', 'desert rose, rose du desert, adenium', bottle, { crop: 60, size: [1.3, 1.25, 24], crown: 'dome', clear: 0.3, leaf: ['oblong', 9], organ: ['trumpet', 7, '#e8328a', '#f8e0e8'], bark: stone, skin: 'smooth', foliage: LEAVES.deep, grammar: { axiom: 'F(1)F(0.6)[&(52)A]/(72)[&(60)A]/(72)[&(46)A]/(72)[&(56)A]/(72)[&(64)A]/(30)[&(14)A]', rules: [{ symbol: 'A', successor: 'FLLLK[+(38)A]/(137)[-(32)^(14)A]' }, { symbol: 'L', successor: '' }, { symbol: 'K', successor: '' }], iterations: 5 } }),
  plant('Brachychiton rupestris', 'bottle tree, arbre bouteille', bottle, { size: [13, 9.5, 210], crown: 'round', clear: 0.42, leaf: ['lanceolate', 11], bark: stone, skin: 'furrowed', foliage: LEAVES.deep }),
  plant('Echeveria elegans', 'echeveria', rosette, { size: [0.09, 0.17, 1.6], leaf: ['fleshy', 8], foliage: ['#4a7a7a', '#9ac8c0', '#f0b8c8'], mood: 'studio', grammar: whorled([[10, 4, 34, 0.55], [10, 38, 62, 0.82], [13, 64, 86, 1]]) }),
  plant('Sempervivum tectorum', 'houseleek, hens and chicks, joubarbe', rosette, { size: [0.08, 0.26, 1.2], leaf: ['fleshy', 5], foliage: ['#3a5a3a', '#8ab87a', '#c84a5a'], mood: 'studio', grammar: patch('ABD', [['A', spiral([10, 4, 36, 0.55])], ['B', spiral([10, 40, 62, 0.8])], ['D', spiral([12, 64, 86, 1])]], 0.26, 3) }),
  plant('Crassula ovata', 'jade plant, crassula, arbre de jade', jade, { size: [1, 0.95, 8], crown: 'dome', clear: 0.12, leaf: ['fleshy', 5] }),
  plant('Sansevieria trifasciata', 'snake plant, sansevieria, langue de belle mere', rosette, { size: [0.85, 0.5, 1.4], leaf: ['sword', 78], foliage: ['#1f3f2a', '#5a8a4a', '#e8e06a'], mood: 'studio', grammar: patch(ring([4, 9, 13, 7], 'L', 137), [], 0.03) }),
  plant('Welwitschia mirabilis', 'welwitschia', basal, { size: [0.5, 2.8, 30], leaf: ['oblong', 135], foliage: ['#3a4a2a', '#8a9a5a', '#c8c88a'], organ: ['cone', 6.5, '#c8603a', '#8a3a22'], bark: BARKS.brown, skin: 'fibrous', mood: 'studio', ...green, grammar: { axiom: '/(80)F(0.14)ABD', rules: [{ symbol: 'A', successor: '[&(70)L]/(24)[&(78)L(0.8)]/(316)[&(74)L(0.9)]/(200)[&(72)L]/(26)[&(78)L(0.7)]/(310)[&(74)L(0.85)]' }, { symbol: 'B', successor: `/(70)${ring([34, 50, 40, 56, 46], 'F(0.5)^(12)F(0.4)K', 72)}` }, { symbol: 'D', successor: ring([12, 24, 18], 'F(0.6)F(0.4)K', 120) }], iterations: 1, radiusScale: 0.5 } }),
  plant('Parkinsonia florida', 'palo verde', multistem, { crop: 900, size: [7, 7, 30], crown: 'dome', clear: 0.18, twig: TWIGS.mixed, leaf: ['frond', 5], bark: ['#3a5a2a', '#8ab85a'], skin: 'smooth', form: { woody: true }, organ: ['blossom', 2.4, '#f5d223', '#e88a1a'], mood: 'goldenHour' }),
  plant('Delosperma cooperi', 'ice plant, delosperma, ficoide', mound, { crop: 70, size: [0.14, 0.42, 0.35], crown: 'dome', clear: 0, leaf: ['needle', 3], organ: ['daisy', 4.6, '#e03aa8', '#f8f0d8'], foliage: LEAVES.succulent, grammar: { rules: [{ symbol: 'A', successor: 'F(1.1)L[&(32)A]/(137.5)LL[&(28)A]/(90)L[&(30)F(0.2)K]' }, { symbol: 'L', successor: 'L' }], iterations: 5 } }),
  plant('Lithops karasmontana', 'lithops, living stones, pierres vivantes', basal, { size: [0.03, 0.16, 0.4], organ: ['berry', 2.8, '#b8a890', '#8a7a6a'], mood: 'goldenHour', grammar: { axiom: 'A/(80)[&(90)f(0.34)A]/(110)[&(90)f(0.38)A]/(120)[&(90)f(0.36)A]/(60)[&(90)f(0.64)A]/(150)[&(90)f(0.6)A]', rules: [{ symbol: 'A', successor: '^(90)f(0.17)^(90)[f(0.075)K][&(180)f(0.075)K]' }], iterations: 1 } }),
  plant('Echinocereus triglochidiatus', 'hedgehog cactus, claret cup, cactus herisson', columns, { size: [0.32, 0.5, 8], leaf: ['needle', 3], foliage: SPINES.pale, organ: ['poppy', 6.5, '#e0283a', '#f5d02a'], grammar: patch('F(0.5)F(1.1)[&(98)f(0.1)^(80)K]/(150)[&(98)f(0.12)^(70)K]', [], 0.62) }),
  plant('Lophophora williamsii', 'peyote', barrel, { size: [0.055, 0.1, 9.5], leaf: ['needle', 0.5], foliage: SPINES.white, organ: ['daisy', 2.8, '#f0a8c8', '#f5e08a'], bark: ['#2f5a57', '#8fb7a8'], mood: 'moonlit' }),
  plant('Opuntia microdasys', 'bunny ears cactus, oreilles de lapin', pads, { crop: 7, size: [0.5, 0.55, 1.4], leaf: ['paddle', 13], organ: ['poppy', 4.5, '#f5e04a', '#e8a01a'], foliage: ['#3a6a2a', '#8ab84a', '#c8d87a'] }),
  plant('Euphorbia tirucalli', 'firesticks, pencil cactus, euphorbe crayon', multistem, { size: [2.4, 1.9, 7], crown: 'dome', clear: 0.12, leaf: ['needle', 13], bark: ['#c8602a', '#f5c04a'], skin: 'smooth', foliage: ['#c8502a', '#f5903a', '#f5c04a'], mood: 'goldenHour' }),
  plant('Euphorbia milii', 'crown of thorns, epine du christ', multistem, { crop: 170, size: [0.9, 0.85, 2], crown: 'dome', clear: 0.12, twig: TWIGS.crowned, leaf: ['ovate', 4.6], organ: ['blossom', 2.8, '#e8283a', '#f5d02a'], bark: BARKS.grey, skin: 'ribbed', grammar: { iterations: 6 } }),
  plant('Beaucarnea recurvata', 'ponytail palm, elephant foot, pied d elephant', bottle, { size: [3.6, 2.4, 58], leaf: ['linear', 105], bark: pale, skin: 'plated', foliage: LEAVES.deep, mood: 'studio', grammar: { axiom: 'F(0.8)F(0.7)F(0.6)F(0.5)[&(34)F(0.5)^(20)F(0.4)AB]/(150)[&(30)F(0.6)^(20)F(0.3)AB]/(110)F(0.6)F(0.3)AB', rules: [{ symbol: 'A', successor: spiral([13, 6, 62, 1]) }, { symbol: 'B', successor: spiral([13, 66, 128, 1]) }], iterations: 1, radiusScale: 0.55 } }),
  plant('Selenicereus undatus', 'dragon fruit, pitaya, fruit du dragon', fountain, { size: [1.9, 2.2, 7], leaf: ['needle', 0.8], foliage: SPINES.dark, organ: ['egg', 13, '#e0287a', '#6ab84a'], bark: BARKS.cactus, skin: 'ribbed', grammar: { axiom: 'F(1)F(1)F(1)F(0.6)AB', rules: [{ symbol: 'A', successor: ring([10, 34, 56, 22, 46, 66, 30], 'C', 137) }, { symbol: 'B', successor: ring([42, 60, 18, 52, 38, 70], 'C(0.9)', 137) }, { symbol: 'C', successor: 'F(0.6)&(20)F(0.6)&(22)F(0.6)[+(24)F(0.6)&(20)F(0.6)&(14)F(0.4)K]&(20)F(0.6)&(16)F(0.5)&(10)F(0.4)K' }], iterations: 2 } }),
];
