import { FESTIVE_WORDS } from '../descriptors';
import { BARKS, HABITS, LEAVES, TUFT_TWIG } from '../habits';
import { plant, type Variety } from '../varieties';

const { pine, highcrown, umbrella, gnarled, multistem, spruce, fir, nordmann, cedar, larch, giant, tiered, whorled, columnar, oval, oak } = HABITS;

const cone = (length: number) => ({ organ: ['cone', length, '#7a4f2e', '#4a2f1c'] }) as const;
const tufted = { twig: TUFT_TWIG, skin: 'plated', mood: 'studio' } as const;
const scaly = { twig: 'F(0.4)LL/(137.5)[&(38)F(0.35)LL]F(0.4)LL/(137.5)[&(34)F(0.3)LL]W', skin: 'fibrous', mood: 'studio' } as const;

export const CONIFERS: readonly Variety[] = [
  plant('Pinus sylvestris', 'pine, scots pine, pin', highcrown, { size: [25, 11, 60], crown: 'dome', clear: 0.5, hints: ['conifer', 'evergreen', 'conifere'], leaf: ['tuft', 6], ...tufted, ...cone(5), foliage: ['#33524a', '#7d9f84', '#b9d09a'], bark: ['#4a2a1a', '#c8763a'] }),
  plant('Pinus cembra', 'swiss pine, alpine pine, arolla, pin cembro', pine, { size: [18, 7, 60], crown: 'oval', clear: 0.08, leaf: ['tuft', 8], ...cone(7), foliage: ['#2e5042', '#729a76', '#b4ce8c'], bark: BARKS.grey }),
  plant('Pinus nigra', 'black pine, pin noir', pine, { size: [30, 11, 75], crown: 'oval', clear: 0.28, leaf: ['tuft', 13], ...cone(7), foliage: ['#254530', '#58835a', '#a2c070'], bark: ['#2a2a28', '#8a8478'] }),
  plant('Pinus pinea', 'stone pine, umbrella pine, pin parasol', umbrella, { size: [20, 15, 80], crown: 'umbrella', clear: 0.6, leaf: ['tuft', 14], ...tufted, ...cone(12), foliage: LEAVES.deep, bark: ['#4a2a1a', '#b8703a'], grammar: { axiom: 'F(4.4)/(40)F(1.2)[&(44)X]/(72)[&(50)X]/(72)[&(40)X]/(72)[&(48)X]/(72)[&(42)X]/(36)[&(20)X]' } }),
  plant('Pinus strobus', 'white pine, pin blanc', tiered, { size: [38, 14, 95], crown: 'oval', clear: 0.2, leaf: ['tuft', 10], organ: ['cone', 15, '#7a5a3a', '#4a3a28'], foliage: LEAVES.blue, bark: BARKS.grey }),
  plant('Pinus longaeva', 'bristlecone pine, pin de bristlecone', gnarled, { size: [9, 8, 130], leaf: ['tuft', 3], twig: TUFT_TWIG, ...cone(8), foliage: LEAVES.dark, bark: ['#6a5a48', '#d9c8a8'], skin: 'fibrous', form: { angleJitter: 0.7 }, grammar: { iterations: 7 } }),
  plant('Pinus mugo', 'mugo pine, dwarf pine, pin mugo', multistem, { size: [3, 4, 12], crown: 'dome', clear: 0.02, leaf: ['tuft', 6], ...tufted, ...cone(4), foliage: LEAVES.deep, bark: BARKS.red }),
  plant('Picea abies', 'spruce, epicea', spruce, { size: [40, 10, 75], crown: 'cone', clear: 0.04, leaf: ['spray', 12], ...cone(14), foliage: ['#24482c', '#588650', '#a2c668'], bark: ['#3a2418', '#8a5f43'], skin: 'flaky' }),
  plant('Picea pungens', 'blue spruce, epicea bleu', fir, { size: [22, 7.5, 50], crown: 'cone', clear: 0.03, leaf: ['spray', 12], ...cone(9), foliage: ['#2a4a52', '#7aa2ac', '#c0dcd8'], bark: BARKS.grey }),
  plant('Abies alba', 'fir, sapin', fir, { size: [45, 11, 95], crown: 'cone', clear: 0.12, leaf: ['spray', 12], organ: ['cone', 13, '#7a5a4a', '#4a3a2a'], foliage: ['#2a4d38', '#608c62', '#aac87a'], bark: BARKS.grey, skin: 'smooth' }),
  plant('Abies nordmanniana', 'nordmann fir, caucasian fir, sapin de nordmann', nordmann),
  plant('Abies nordmanniana', 'christmas tree, xmas tree, sapin de noel, arbre de noel, decorated fir, decorated tree, sapin decore', nordmann, { hints: ['christmas', 'xmas', 'noel', ...FESTIVE_WORDS], foliage: ['#17482c', '#43945a', '#a8d890'], form: { decorated: true }, mood: 'aurora' }),
  plant('Pseudotsuga menziesii', 'douglas fir, sapin de douglas', spruce, { size: [60, 13, 140], crown: 'cone', clear: 0.2, leaf: ['spray', 12], ...cone(8), foliage: LEAVES.dark, bark: ['#3a2418', '#8a5a40'], skin: 'furrowed', grammar: { axiom: 'F(1.6)A' } }),
  plant('Tsuga canadensis', 'hemlock, pruche', spruce, { size: [25, 10, 70], crown: 'cone', clear: 0.05, leaf: ['spray', 9], ...cone(2), foliage: LEAVES.deep, bark: ['#3a2a20', '#7a5f4a'], skin: 'furrowed', grammar: { tropismGravity: 0.3 } }),
  plant('Cedrus libani', 'cedar, cedre', cedar, { size: [30, 26, 170], crown: 'dome', clear: 0.14, leaf: ['tuft', 3], ...cone(9), foliage: ['#245246', '#5f947a', '#aecf90'], bark: BARKS.grey }),
  plant('Cedrus deodara', 'deodar, deodar cedar, cedre de l himalaya', cedar, { size: [38, 16, 110], crown: 'cone', clear: 0.05, leaf: ['tuft', 5], ...cone(10), foliage: ['#33524a', '#82a690', '#c4dab4'], bark: BARKS.grey, grammar: { tropismGravity: 0.2 } }),
  plant('Larix decidua', 'larch, meleze', larch, { size: [35, 9, 80], crown: 'cone', clear: 0.12, leaf: ['tuft', 3], ...cone(3.5), foliage: ['#3a6428', '#92ba50', '#dbe468'], bark: ['#3a2418', '#9a6448'] }),
  plant('Sequoia sempervirens', 'redwood, coast redwood, sequoia', giant, { size: [90, 17, 450], crown: 'cone', clear: 0.34, leaf: ['spray', 10], ...cone(2.5), foliage: LEAVES.deep, bark: ['#3a1f16', '#9a5638'], skin: 'fibrous' }),
  plant('Sequoiadendron giganteum', 'giant sequoia, sequoia geant', giant, { size: [80, 21, 720], crown: 'column', clear: 0.3, leaf: ['cypress', 10], ...cone(6), foliage: ['#28564a', '#5f946e', '#aecf88'], bark: ['#4a2416', '#b8683a'], skin: 'fibrous' }),
  plant('Metasequoia glyptostroboides', 'dawn redwood, metasequoia', fir, { size: [35, 9, 110], crown: 'cone', clear: 0.08, leaf: ['spray', 10], ...cone(2.5), foliage: LEAVES.lime, bark: BARKS.red, skin: 'fibrous' }),
  plant('Taxodium distichum', 'bald cypress, swamp cypress, cypres chauve', fir, { size: [33, 13, 170], crown: 'oval', clear: 0.2, leaf: ['spray', 10], ...cone(3), foliage: LEAVES.russet, bark: BARKS.red, skin: 'fibrous', form: { ground: 'water' } }),
  plant('Cupressus sempervirens', 'cypress, italian cypress, cypres', columnar, { size: [20, 2.6, 45], crown: 'column', clear: 0.02, leaf: ['cypress', 8], ...scaly, ...cone(3), foliage: ['#264430', '#587a50', '#94aa62'], bark: BARKS.grey, grammar: { axiom: 'F(0.1)[&(36)X]/(120)[&(42)X]/(120)[&(38)X]T' } }),
  plant('Cupressus macrocarpa', 'monterey cypress, cypres de lambert', gnarled, { size: [20, 19, 150], crown: 'umbrella', clear: 0.35, leaf: ['cypress', 8], ...scaly, foliage: LEAVES.dark, bark: BARKS.grey, form: { angleJitter: 0.5 } }),
  plant('Thuja occidentalis', 'thuja, arborvitae', columnar, { size: [14, 4, 45], crown: 'cone', clear: 0.02, leaf: ['cypress', 8], ...scaly, foliage: LEAVES.deep, bark: BARKS.red, grammar: { axiom: 'F(0.1)[&(36)X]/(120)[&(42)X]/(120)[&(38)X]T' } }),
  plant('Juniperus communis', 'juniper, genevrier', columnar, { size: [4.5, 1.5, 14], crown: 'column', clear: 0.01, leaf: ['spray', 4], ...scaly, foliage: LEAVES.blue, grammar: { axiom: 'F(0.06)[&(36)X]/(120)[&(42)X]/(120)[&(38)X]T' } }),
  plant('Taxus baccata', 'yew, if', oak, { size: [14, 12, 130], crown: 'dome', clear: 0.1, leaf: ['spray', 6], twig: 'F(0.5)LL/(137.5)[&(46)F(0.4)LLK]F(0.45)LL/(137.5)[&(42)F(0.4)LL]W', organ: ['berry', 1, '#d8281e', '#8a1a12'], foliage: ['#264428', '#557a46', '#9cb45e'], bark: BARKS.red, skin: 'flaky' }),
  plant('Araucaria araucana', 'monkey puzzle, araucaria, desespoir des singes', whorled, { size: [32, 12, 100], crown: 'dome', clear: 0.42, foliage: ['#28482c', '#5a8450', '#a2c06a'], bark: BARKS.grey }),
  plant('Araucaria heterophylla', 'norfolk pine, norfolk island pine, pin de norfolk', tiered, { size: [45, 14, 110], crown: 'cone', clear: 0.06, leaf: ['cypress', 10], foliage: LEAVES.deep, bark: BARKS.grey, skin: 'ringed' }),
  plant('Wollemia nobilis', 'wollemi pine, pin de wollemi', tiered, { size: [32, 6, 80], crown: 'column', clear: 0.06, leaf: ['spray', 16], foliage: LEAVES.deep, bark: ['#2a1c14', '#5a4030'], skin: 'papery', grammar: { tropismGravity: 0.08 } }),
  plant('Sciadopitys verticillata', 'parasol pine, pin parasol du japon', pine, { size: [20, 6, 50], crown: 'cone', clear: 0.04, leaf: ['tuft', 11], ...cone(8), foliage: LEAVES.deep, bark: BARKS.red, skin: 'fibrous' }),
  plant('Pinus ponderosa', 'ponderosa pine, pin ponderosa', pine, { size: [45, 10, 120], crown: 'oval', clear: 0.36, leaf: ['tuft', 20], ...cone(11), foliage: LEAVES.deep, bark: ['#5a2a14', '#d08a48'], grammar: { axiom: 'F(3.4)A' } }),
  plant('Pinus halepensis', 'aleppo pine, pin d alep', gnarled, { size: [16, 12, 60], crown: 'dome', clear: 0.38, leaf: ['tuft', 9], ...tufted, ...cone(9), foliage: LEAVES.lime, bark: BARKS.grey, form: { angleJitter: 0.45 } }),
  plant('Cryptomeria japonica', 'japanese cedar, sugi, cryptomeria', fir, { size: [42, 9, 140], crown: 'cone', clear: 0.16, leaf: ['cypress', 8], ...cone(2), foliage: LEAVES.deep, bark: BARKS.red, skin: 'fibrous' }),
];
