import { FESTIVE_WORDS } from '../descriptors';
import { BARKS, HABITS, LEAVES } from '../habits';
import { plant, type Variety } from '../varieties';

const { pine, highcrown, umbrella, gnarled, layered, spruce, fir, nordmann, cedar, larch, giant, whorled, columnar, oval, oak, mound } = HABITS;

export const CONIFERS: readonly Variety[] = [
  plant('Pinus sylvestris', 'pine, scots pine, pin', highcrown, { hints: ['conifer', 'evergreen', 'conifere'], bark: ['#4a2a1a', '#c8763a'], skin: 'plated', mood: 'studio' }),
  plant('Pinus cembra', 'swiss pine, arolla, pin cembro', pine, { skin: 'plated' }),
  plant('Pinus nigra', 'black pine, pin noir', pine, { foliage: ['#0f2a22', '#2f6a4a', '#8ab86a'], bark: ['#2a2a28', '#8a8478'], skin: 'plated', grammar: { stepLength: 0.38 }, form: { leafSize: 0.24 } }),
  plant('Pinus pinea', 'stone pine, umbrella pine, pin parasol', umbrella, { leaf: ['needle', 0.3], foliage: LEAVES.dark, bark: ['#4a2a1a', '#b8703a'], skin: 'plated', mood: 'studio' }),
  plant('Pinus strobus', 'white pine, pin blanc', layered, { leaf: ['needle', 0.24], foliage: LEAVES.blue, bark: BARKS.grey, skin: 'plated', grammar: { iterations: 7 } }),
  plant('Pinus longaeva', 'bristlecone pine, pin de bristlecone', gnarled, { leaf: ['needle', 0.14], foliage: LEAVES.dark, bark: ['#6a5a48', '#d9c8a8'], skin: 'fibrous', form: { trunkRadius: 0.3, angleJitter: 0.6 }, grammar: { iterations: 5 } }),
  plant('Pinus mugo', 'mugo pine, dwarf pine, pin mugo', mound, { leaf: ['needle', 0.26], foliage: LEAVES.deep, bark: BARKS.red, form: { trunkRadius: 0.06 }, grammar: { stepLength: 0.26, iterations: 6 } }),
  plant('Picea abies', 'spruce, epicea', spruce),
  plant('Picea pungens', 'blue spruce, epicea bleu', spruce, { foliage: ['#2a4a52', '#7aaab4', '#c0dcd8'], bark: BARKS.grey, skin: 'plated', grammar: { tropismGravity: 0.06 } }),
  plant('Abies alba', 'fir, sapin', fir, { organ: ['cone', 0.09, '#7a5a8a', '#4a3a5a'] }),
  plant('Abies nordmanniana', 'nordmann fir, caucasian fir, sapin de nordmann', nordmann),
  plant('Abies nordmanniana', 'christmas tree, xmas tree, sapin de noel, arbre de noel, decorated fir, decorated tree, sapin decore', nordmann, { hints: ['christmas', 'xmas', 'noel', ...FESTIVE_WORDS], foliage: ['#113623', '#33784a', '#9ccf86'], form: { decorated: true }, mood: 'aurora' }),
  plant('Pseudotsuga menziesii', 'douglas fir, sapin de douglas', fir, { foliage: LEAVES.dark, bark: BARKS.red, skin: 'furrowed', grammar: { axiom: 'F(2.6)A', tropismGravity: 0.1 }, form: { trunkRadius: 0.18 } }),
  plant('Tsuga canadensis', 'hemlock, pruche', spruce, { foliage: LEAVES.deep, form: { leafSize: 0.11 }, grammar: { tropismGravity: 0.42 } }),
  plant('Cedrus libani', 'cedar, cedre', cedar),
  plant('Cedrus deodara', 'deodar, deodar cedar, cedre de l himalaya', cedar, { foliage: LEAVES.grey, grammar: { tropismGravity: 0.34, iterations: 8 }, form: { lengthDecay: 0.64 } }),
  plant('Larix decidua', 'larch, meleze', larch),
  plant('Sequoia sempervirens', 'redwood, coast redwood, sequoia', giant, { skin: 'fibrous' }),
  plant('Sequoiadendron giganteum', 'giant sequoia, sequoia geant', giant, { skin: 'fibrous', bark: ['#4a2416', '#b8683a'], form: { trunkRadius: 0.46, leafSize: 0.12 }, grammar: { axiom: 'F(4)A' } }),
  plant('Metasequoia glyptostroboides', 'dawn redwood, metasequoia', fir, { leaf: ['frond', 0.2], foliage: LEAVES.lime, bark: BARKS.red, skin: 'fibrous', form: { trunkRadius: 0.17 } }),
  plant('Taxodium distichum', 'bald cypress, swamp cypress, cypres chauve', fir, { leaf: ['frond', 0.18], foliage: LEAVES.russet, bark: BARKS.red, skin: 'fibrous', form: { trunkRadius: 0.24 }, grammar: { tropismGravity: 0.04 } }),
  plant('Cupressus sempervirens', 'cypress, italian cypress, cypres', columnar, { leaf: ['scale', 0.22], foliage: ['#0f2a1e', '#2f5a3a', '#6a8a4a'], bark: BARKS.grey, skin: 'fibrous', mood: 'studio' }),
  plant('Cupressus macrocarpa', 'monterey cypress, cypres de lambert', gnarled, { leaf: ['scale', 0.16], foliage: LEAVES.dark, bark: BARKS.grey, skin: 'fibrous', grammar: { tropismGravity: 0.14 }, form: { angleJitter: 0.5, trunkRadius: 0.26 } }),
  plant('Thuja occidentalis', 'thuja, arborvitae', oval, { leaf: ['scale', 0.19], foliage: LEAVES.deep, bark: BARKS.red, skin: 'fibrous', grammar: { stepLength: 0.26 }, mood: 'studio' }),
  plant('Juniperus communis', 'juniper, genevrier', columnar, { leaf: ['needle', 0.2], foliage: LEAVES.blue, skin: 'fibrous', grammar: { stepLength: 0.22 }, mood: 'studio' }),
  plant('Taxus baccata', 'yew, if', oak, { leaf: ['needle', 0.2], twig: 'F(0.5)LL/(137.5)+(16)F(0.5)LL/(137.5)-(12)F(0.3)LKW', organ: ['berry', 0.05, '#d8281e', '#8a1a12'], foliage: ['#0f2a1e', '#2f5a3a', '#7a9a4a'], bark: BARKS.red, skin: 'flaky', form: { angleJitter: 0.3 } }),
  plant('Araucaria araucana', 'monkey puzzle, araucaria, desespoir des singes', whorled),
  plant('Araucaria heterophylla', 'norfolk pine, norfolk island pine, pin de norfolk', cedar, { foliage: LEAVES.deep, bark: BARKS.grey, form: { leafSize: 0.12, lengthDecay: 0.6 }, grammar: { axiom: 'F(1)A', iterations: 8, tropismGravity: -0.1 } }),
  plant('Wollemia nobilis', 'wollemi pine, pin de wollemi', whorled, { leaf: ['frond', 0.34], foliage: LEAVES.deep, bark: ['#2a1c14', '#5a4030'], grammar: { tropismGravity: 0.1 } }),
  plant('Sciadopitys verticillata', 'parasol pine, pin parasol du japon', fir, { foliage: LEAVES.deep, form: { leafSize: 0.24 }, grammar: { tropismGravity: 0 } }),
  plant('Pinus ponderosa', 'ponderosa pine, pin ponderosa', highcrown, { leaf: ['needle', 0.34], foliage: LEAVES.deep, bark: ['#5a2a14', '#e0903a'], skin: 'plated', form: { trunkRadius: 0.22 }, mood: 'studio' }),
  plant('Pinus halepensis', 'aleppo pine, pin d alep', gnarled, { leaf: ['needle', 0.26], foliage: LEAVES.lime, bark: BARKS.grey, skin: 'plated', grammar: { iterations: 7 }, form: { angleJitter: 0.4 } }),
  plant('Cryptomeria japonica', 'japanese cedar, sugi, cryptomeria', fir, { leaf: ['scale', 0.16], foliage: LEAVES.deep, bark: BARKS.red, skin: 'fibrous', form: { trunkRadius: 0.17 }, grammar: { tropismGravity: 0.14 } }),
];
