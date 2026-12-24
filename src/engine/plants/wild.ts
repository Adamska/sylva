import { BARKS, blades, HABITS, leafy, LEAVES, patch, rosette, solo, spired, sprays, trailed, trio } from '../habits';
import { plant, ring, type Variety } from '../varieties';

const { herb, grass, vine, creeper, aquatic, marsh, fern, multistem } = HABITS;
const climber = { crown: 'column', clear: 0 } as const;
const water = { form: { ground: 'water' } } as const;
const meadow = (leaves: number, heads: number) => patch(`${leafy(leaves, 0.55, 46)}${sprays(heads)}`);
const tussock = (plumes: string) => ({
  axiom: 'F(0.03)ADBC',
  rules: [
    { symbol: 'A', successor: blades(4, 12, 20, 28, 36, 44, 16, 32, 8, 24, 40, 50) },
    { symbol: 'D', successor: blades(18, 34, 6, 42, 26, 10, 54, 30, 14, 38, 22, 47) },
    { symbol: 'B', successor: blades(9, 31, 45, 21, 37, 13, 52, 27, 5, 41, 17, 33) },
    { symbol: 'C', successor: plumes },
  ],
  iterations: 1,
});
const jungle = (fruit = '[&(74)f(0.2)K]') => ({
  rules: [
    { symbol: 'A', successor: `F(0.7)[&(66)L][/(180)&(62)L]/(100)+(16)F(0.7)[&(60)L]${fruit}/(100)-(16)[&(56)B]F(0.6)[&(64)L][/(180)&(60)L]A` },
    { symbol: 'B', successor: 'F(0.4)L[+(46)F(0.3)L]F(0.4)L[-(46)F(0.3)LK]&(12)B' },
  ],
});

export const WILDFLOWERS: readonly Variety[] = [
  plant('Taraxacum officinale', 'dandelion, pissenlit', herb, { size: [0.24, 0.36, 0.32], leaf: ['lobed', 17], organ: ['mum', 4.6, '#f7d21e', '#e0a81a'], grammar: rosette([62, 74, 50, 80, 68, 40, 77, 56, 71, 84, 60, 46], [4, 14, 24, 9, 19], 'F(1)F(0.9)^(8)K', 'F(0.05)') }),
  plant('Taraxacum erythrospermum', 'dandelion clock, blowball, aigrette', herb, { size: [0.28, 0.34, 0.3], leaf: ['lobed', 16], organ: ['puff', 5, '#f4f4ee', '#c8c0a8'], grammar: rosette([62, 74, 50, 80, 68, 40, 77, 56, 71, 84, 60, 46], [4, 14, 24, 9, 19], 'F(1)F(0.9)^(8)K', 'F(0.05)') }),
  plant('Trifolium pratense', 'clover, trefle', herb, { size: [0.32, 0.36, 0.22], leaf: ['trifoliate', 5.5], organ: ['globe', 3, '#e08ab8', '#c05f90'], grammar: patch('[&(40)F(0.8)&(30)L]/(120)[&(28)F(1)&(40)L]/(130)F(0.8)[&(46)F(0.5)&(20)L]/(180)F(0.7)[&(40)F(0.4)&(20)L]F(0.5)K') }),
  plant('Cirsium vulgare', 'thistle, chardon', herb, { size: [1.25, 0.7, 1.3], leaf: ['holly', 22], organ: ['thistle', 6, '#b05fd0', '#5a7a3a'], foliage: LEAVES.grey, grammar: trio(`X${sprays(3, 0.4, 32, 0.6)}`, [['X', leafy(7, 0.34, 54)]], 0.5, 2) }),
  plant('Ranunculus acris', 'buttercup, bouton d or', herb, { size: [0.55, 0.45, 0.24], leaf: ['lobed', 7], organ: ['poppy', 3, '#f5d223', '#d99a1a'], grammar: patch(`[&(44)F(0.7)&(30)L]/(140)[&(30)F(0.9)&(36)L]F(1)${sprays(3, 0.4, 30)}`) }),
  plant('Daucus carota carota', 'queen annes lace, wild carrot, carotte sauvage', herb, { size: [0.95, 0.6, 0.45], leaf: ['frond', 15], organ: ['corymb', 10, '#f8f6f0', '#e8e0d0'], grammar: meadow(4, 2) }),
  plant('Achillea millefolium', 'yarrow, achillee', herb, { size: [0.6, 0.45, 0.32], leaf: ['frond', 11], organ: ['corymb', 8.5, '#f6f3ea', '#f0e0a0'], grammar: patch(`${leafy(6, 0.36, 46)}F(0.5)K`) }),
  plant('Heracleum mantegazzianum', 'giant hogweed, hogweed, berce', herb, { size: [3, 2.1, 6.5], leaf: ['lobed', 95], organ: ['corymb', 52, '#f8f6f0', '#e0e8c0'], grammar: solo(`X${sprays(3, 0.4, 34)}`, [['X', '[&(62)F(0.4)L]/(137)[&(48)F(0.5)L]/(137)[&(56)F(0.4)L]F(1)[&(50)F(0.3)L(0.8)]/(137)F(0.8)[&(48)F(0.2)L(0.6)]/(137)']]) }),
  plant('Solidago canadensis', 'goldenrod, verge d or', herb, { size: [1.2, 0.75, 0.5], leaf: ['lanceolate', 10], organ: ['plume', 13, '#f0c81e', '#d8a01a'], grammar: patch('XXDDF(0.1)K(0.7)', [['X', leafy(7, 0.2, 48)], ['D', 'F(0.14)[&(56)F(0.12)K]/(137)F(0.14)[&(50)F(0.1)K]/(137)F(0.13)[&(46)F(0.08)K(0.85)]/(137)']], 1, 3) }),
  plant('Chamaenerion angustifolium', 'fireweed, willowherb, epilobe', herb, { size: [1.4, 0.6, 0.6], leaf: ['lanceolate', 12], organ: ['blossom', 3.4, '#d84a9a', '#f0c0e0'], grammar: spired(`${leafy(8, 0.2, 52)}`, 4, 2, 70, 0.11, 'F(0.08)') }),
  plant('Urtica dioica', 'nettle, ortie', herb, { size: [1, 0.55, 0.45], leaf: ['serrate', 9.5], organ: ['plume', 4, '#a8b86a', '#8a9a4a'], foliage: LEAVES.deep, pendent: true, grammar: patch('F(0.3)XXXF(0.2)[&(20)L(0.6)][^(20)L(0.6)]', [['X', 'F(0.24)[&(54)L][^(54)L]/(90)[&(50)K]F(0.24)[&(54)L][^(54)L]/(90)[&(50)K]']], 1, 3) }),
  plant('Leontopodium nivale', 'edelweiss', herb, { size: [0.15, 0.19, 0.2], leaf: ['lanceolate', 4.6], organ: ['star', 5, '#f4f2e6', '#e8c84a'], foliage: LEAVES.grey, grammar: patch(`${blades(58, 72, 44)}${leafy(4, 0.4, 40, 'L(0.7)')}F(0.3)&(18)K`) }),
  plant('Gentiana acaulis', 'gentian, gentiane', herb, { size: [0.1, 0.17, 0.24], leaf: ['ovate', 4.2], organ: ['funnel', 3.6, '#2f4fd0', '#1f2f8a'], grammar: patch(`${blades(60, 72, 50, 80)}F(0.5)&(14)K`, [], 1.7) }),
  plant('Centaurea cyanus', 'cornflower, bleuet', herb, { size: [0.7, 0.42, 0.24], leaf: ['lanceolate', 10], organ: ['thistle', 4.4, '#3f6fe0', '#2c2f8a'], foliage: LEAVES.grey, grammar: meadow(4, 2) }),
  plant('Cichorium intybus', 'chicory, chicoree', herb, { size: [0.95, 0.55, 0.4], leaf: ['lanceolate', 10], organ: ['daisy', 4, '#8fa8f0', '#5f7ad0'], grammar: patch('[&(60)L]/(137)[&(46)L]/(137)[&(70)L]DDF(0.3)K', [['D', 'F(0.5)[&(70)F(0.05)K][&(50)L(0.4)]/(137)F(0.5)[&(40)F(0.6)&(30)K]/(137)F(0.4)[&(74)F(0.05)K]/(137)']], 1, 3) }),
  plant('Myosotis sylvatica', 'forget me not, myosotis', herb, { size: [0.26, 0.3, 0.2], leaf: ['ovate', 4.4], organ: ['corymb', 3, '#6fa8f0', '#f5d94a'], grammar: meadow(2, 3) }),
  plant('Hyacinthoides non-scripta', 'bluebell, jacinthe des bois, clochette', herb, { size: [0.36, 0.34, 0.32], leaf: ['linear', 28], organ: ['bell', 2.5, '#5f7fe6', '#3f4fb0'], pendent: true, grammar: patch(`${blades(18, 34, 48, 26)}F(1)F(0.9)&(10)DD&(20)F(0.1)K(0.6)`, [['D', '&(9)F(0.16)[+(60)&(20)F(0.06)K]F(0.15)[-(60)&(20)F(0.06)K]&(9)F(0.14)[+(56)&(20)F(0.06)K(0.85)]']], 1, 3) }),
  plant('Primula vulgaris', 'primrose, primevere', herb, { size: [0.13, 0.25, 0.28], leaf: ['ovate', 11], organ: ['blossom', 3.6, '#f6e68a', '#f0b429'], grammar: rosette([62, 74, 50, 80, 68, 56, 84, 44], [5, 17, 28, 11, 23, 34], 'F(0.8)F(0.7)^(14)K') }),
  plant('Viola odorata', 'violet, violette', herb, { size: [0.12, 0.19, 0.2], leaf: ['heart', 4.8], organ: ['pansy', 2.6, '#6b3fc4', '#f5c531'], grammar: rosette([54, 66, 40, 72, 48, 60, 30, 76, 44, 58, 68, 20], [6, 20, 32, 13, 27], 'F(1)F(0.9)K', 'F(0.9)&(30)') }),
  plant('Dipsacus fullonum', 'teasel, cardere', herb, { size: [1.7, 0.8, 1.5], leaf: ['lanceolate', 26], organ: ['cone', 7.5, '#b89ad0', '#8a7a4a'], foliage: LEAVES.grey, grammar: trio('X[&(30)F(0.9)^(24)F(0.8)^(8)K][^(30)F(0.9)&(24)F(0.8)K]F(1.2)F(0.9)K', [['X', 'F(0.7)[&(50)L][^(50)L]/(90)F(0.8)[&(48)L][^(48)L]/(90)F(0.7)[&(44)L(0.8)][^(44)L(0.8)]/(90)']], 0.45, 2) }),
  plant('Caltha palustris', 'marsh marigold, kingcup, populage', herb, { size: [0.36, 0.46, 0.6], leaf: ['pad', 9.5], organ: ['poppy', 4.6, '#f5d223', '#e8a01a'], foliage: LEAVES.deep, ...water, grammar: patch('[&(48)F(0.8)&(30)L]/(120)[&(34)F(1)&(40)L]/(120)[&(62)F(0.7)&(16)L]/(60)F(0.9)[&(60)L(0.6)][&(26)F(0.5)K]/(140)[&(30)F(0.6)K]F(0.7)K', [], 0.8) }),
  plant('Filipendula ulmaria', 'meadowsweet, reine des pres', herb, { size: [1.05, 0.55, 0.45], leaf: ['pinnate', 18], organ: ['corymb', 9, '#f6f0d8', '#e8dca8'], grammar: patch(`${leafy(4, 0.6, 46)}[&(26)F(0.5)K(0.7)]F(0.7)K`) }),
];

export const WILD: readonly Variety[] = [
  plant('Cortaderia selloana', 'pampas grass, herbe de la pampa', grass, { size: [2.6, 2.5, 1.2], hints: ['grass', 'herbe', 'prairie', 'meadow'], organ: ['plume', 58, '#f4eedc', '#d9c8a0'], leaf: ['linear', 175], foliage: LEAVES.grey, grammar: tussock('[&(4)N]/(137)[&(12)N]/(137)[&(20)N]/(137)[&(8)N]/(137)[&(16)N]/(137)[&(24)N]/(137)[&(2)N]'.replaceAll('N', 'F(2)F(2)K')) }),
  plant('Pennisetum setaceum', 'fountain grass, herbe aux ecouvillons', grass, { size: [0.95, 1.2, 0.28], leaf: ['linear', 76], organ: ['plume', 22, '#c88ab0', '#8a5a7a'], foliage: ['#4a2a3a', '#8a5a6a', '#c88a9a'], grammar: tussock(ring([6, 22, 36, 14, 29], 'F(1)&(10)F(0.9)&(14)K', 137)) }),
  plant('Festuca glauca', 'blue fescue, fetuque bleue', grass, { size: [0.32, 0.44, 0.12], leaf: ['linear', 25], organ: ['plume', 6, '#c8c08a', '#a8a06a'], foliage: ['#3a5a6a', '#8ab4c8', '#c8e0e8'], mood: 'studio', grammar: tussock(ring([6, 22, 34, 14, 28], 'F(1)F(1)K', 137)) }),
  plant('Miscanthus sinensis', 'miscanthus, silver grass, eulalie', grass, { size: [2.1, 1.6, 0.8], leaf: ['linear', 115], organ: ['tassel', 30, '#e8dcd0', '#c8a8a0'], foliage: LEAVES.fresh, grammar: tussock(ring([3, 13, 21, 8, 17, 25, 11], 'F(1.4)F(1.3)K', 137)) }),
  plant('Phragmites australis', 'reed, roseau', herb, { size: [2.6, 1.5, 0.9], leaf: ['linear', 42], organ: ['tassel', 30, '#a88a7a', '#7a5a4a'], foliage: ['#4a6a2a', '#b0c96a', '#e8e88a'], ...water, grammar: patch('XXF(0.4)&(12)K', [['X', `${Array.from({ length: 5 }, () => 'F(0.4)[&(38)L]').join('/(180)')}/(180)`]], 1.2, 3) }),
  plant('Typha latifolia', 'cattail, bulrush, massette, quenouille', herb, { size: [2.1, 1.2, 1.2], leaf: ['linear', 165], organ: ['spike', 19, '#6a3f22', '#3a2416'], foliage: LEAVES.deep, ...water, grammar: patch(`${blades(5, 11, 16, 8, 13)}F(1.2)F(1.1)F(1)K`, [], 1.2) }),
  plant('Cyperus papyrus', 'papyrus', herb, { size: [2.3, 1.5, 1.7], leaf: ['linear', 34], foliage: LEAVES.lime, ...water, grammar: patch('F(1.6)F(1.5)F(1.4)HI', [['H', blades(12, 34, 56, 76, 92, 24, 46, 66, 84, 102, 18, 60)], ['I', blades(28, 50, 72, 40, 88, 62, 8, 98, 80, 20, 54, 70)]], 1, 3) }),
  plant('Equisetum hyemale', 'horsetail, prele', herb, { size: [0.95, 0.5, 0.8], leaf: ['linear', 3], organ: ['cone', 3, '#7a6a3a', '#4a3a22'], bark: ['#1f4a2a', '#5a9a4a'], skin: 'jointed', foliage: LEAVES.deep, form: { woody: false }, ...{ grammar: patch('[&(1)C]/(40)[&(80)f(0.24)^(78)C(1)]/(120)[&(80)f(0.3)^(77)C]/(110)[&(80)f(0.2)^(79)C]', [['C', 'F(1)F(1)F(1)F(0.9)K']], 1, 3) } }),
  plant('Nymphaea alba', 'water lily, waterlily, nenuphar', aquatic, { size: [0.14, 1.7, 0.5], leaf: ['pad', 24], organ: ['lotus', 14, '#f6f3ea', '#f1c84a'], grammar: { axiom: 'F(0.04)AB[&(20)F(0.5)K]', rules: [{ symbol: 'A', successor: ring([88, 89, 87, 88, 89, 87], 'f(1.5)L', 60) }, { symbol: 'B', successor: `/(30)${ring([88, 87, 89, 88, 87, 88, 89], 'f(3)L(0.9)', 51)}/(20)[&(84)f(2.2)^(66)F(0.4)K]` }] } }),
  plant('Nelumbo nucifera', 'lotus', marsh, { size: [1.25, 1.9, 0.9], leaf: ['pad', 52], organ: ['lotus', 23, '#f3a6c4', '#f1c84a'] }),
  plant('Victoria amazonica', 'giant water lily, victoria, nenuphar geant', aquatic, { size: [0.3, 5.4, 3], leaf: ['pad', 165], organ: ['lotus', 34, '#f8f0f4', '#e86a9a'], foliage: ['#1f4a2a', '#5a9a4a', '#a8284a'], grammar: { rules: [{ symbol: 'A', successor: ring([88, 89, 87, 88, 89], 'f(2.4)L', 72) }, { symbol: 'B', successor: '/(36)[&(88)f(4.6)L(0.8)]/(144)[&(88)f(4.7)L(0.9)]/(110)[&(88)f(4.5)L(0.7)][&(18)F(0.5)K]' }] } }),
  plant('Iris pseudacorus', 'yellow flag, flag iris, iris des marais', herb, { size: [1.1, 0.7, 1], leaf: ['sword', 78], organ: ['iris', 10, '#f5d223', '#b8782a'], ...water, grammar: patch('[+(6)L][-(8)L][+(15)L(0.85)][-(18)L(0.8)]F(1)F(1)F(0.9)[&(24)F(0.3)K(0.8)]F(0.6)K') }),
  plant('Pteridium aquilinum', 'bracken, fougere aigle', fern, { size: [1.15, 1.6, 0.6], leaf: ['frond', 74], foliage: LEAVES.deep, grammar: { ...patch('[&(10)F(1)F(0.9)Q]/(150)[&(22)F(0.8)F(0.8)Q]', [['Q', '[&(30)L][&(46)+(64)L(0.75)][&(46)-(64)L(0.75)]']], 0.9, 3) } }),
  plant('Matteuccia struthiopteris', 'ostrich fern, lady fern, fougere plume', fern, { size: [1.15, 1.2, 3], leaf: ['frond', 118], foliage: LEAVES.lime, grammar: { axiom: 'F(0.05)AB', rules: [{ symbol: 'A', successor: blades(14, 20, 24, 17, 22, 27, 12, 25, 15) }, { symbol: 'B', successor: blades(32, 38, 34, 41, 30, 44, 36, 48) }] } }),
  plant('Asplenium scolopendrium', 'harts tongue fern, scolopendre', fern, { size: [0.36, 0.58, 0.5], leaf: ['sword', 40], foliage: LEAVES.fresh }),
  plant('Hedera helix', 'ivy, lierre', vine, { size: [2.5, 1, 1.4], ...climber, leaf: ['maple', 7], foliage: LEAVES.dark, bark: BARKS.brown, grammar: jungle('[&(74)F(0.2)LL]'), form: { organSize: 0.01 }, mood: 'studio' }),
  plant('Parthenocissus quinquefolia', 'virginia creeper, vigne vierge', vine, { size: [3, 1.5, 1.8], ...climber, leaf: ['palmate', 14], foliage: ['#7a1420', '#d8302a', '#f0703a'], bark: BARKS.brown, grammar: jungle('[&(74)F(0.2)LL]') }),
  plant('Lonicera periclymenum', 'honeysuckle, chevrefeuille', vine, { crop: 100, size: [2.8, 1.4, 1.6], ...climber, leaf: ['ovate', 6.5], organ: ['funnel', 5, '#f8e8a0', '#f08a8a'], bark: BARKS.brown, grammar: jungle() }),
  plant('Ipomoea purpurea', 'morning glory, ipomee, volubilis', vine, { crop: 44, size: [2.4, 1, 0.7], ...climber, leaf: ['heart', 9.5], organ: ['funnel', 7, '#5a4fe0', '#f0d0f0'], foliage: LEAVES.deep, grammar: jungle() }),
  plant('Campsis radicans', 'trumpet vine, bignone', vine, { crop: 52, size: [3.4, 1.8, 3], ...climber, leaf: ['pinnate', 22], organ: ['funnel', 8.5, '#f0602a', '#f5c02a'], bark: BARKS.brown, grammar: jungle() }),
  plant('Clematis jackmanii', 'clematis, clematite', vine, { crop: 48, size: [2.4, 1.2, 0.8], ...climber, leaf: ['trifoliate', 10], organ: ['blossom', 13, '#7a4fd0', '#f0e08a'], grammar: jungle() }),
  plant('Passiflora caerulea', 'passionflower, passion flower, passiflore', vine, { crop: 26, size: [2.6, 1.2, 1], ...climber, leaf: ['palmate', 12], organ: ['passion', 9, '#f0eef6', '#6a4fd0'], grammar: jungle() }),
  plant('Lathyrus odoratus', 'sweet pea, pois de senteur', vine, { crop: 70, size: [1.8, 0.75, 0.45], ...climber, leaf: ['pinnate', 9], organ: ['pea', 4.6, '#e88ac8', '#f8e0f0'], foliage: LEAVES.blue, grammar: jungle() }),
  plant('Tropaeolum majus', 'nasturtium, capucine', creeper, { crop: 34, size: [0.34, 1, 0.5], leaf: ['pad', 7.5], organ: ['funnel', 6.4, '#f0701c', '#e8281e'], foliage: LEAVES.lime, grammar: { ...trailed(0.2), rules: trailed(0.2).rules.map((rule) => (rule.symbol === 'A' ? { ...rule, successor: rule.successor.replace('[+(54)B]', '[^(64)F(0.6)K][+(54)B]') } : rule)) } }),
  plant('Dionaea muscipula', 'venus flytrap, dionee, attrape mouche', herb, { size: [0.13, 0.16, 0.16], leaf: ['holly', 7.5], foliage: ['#3a6a2a', '#9ac84a', '#e84a5a'], organ: ['blossom', 1.8, '#f8f6f0', '#c8e0a0'], grammar: rosette([62, 74, 50, 80, 68, 40, 77, 56, 71, 84, 46, 30], [5], 'F(1)F(1)[&(50)F(0.2)K]/(130)[&(46)F(0.2)K]F(0.2)K') }),
  plant('Sarracenia flava', 'pitcher plant, trumpet pitcher, sarracenie', herb, { size: [0.62, 0.44, 0.5], leaf: ['sword', 30], organ: ['pitcher', 52, '#b8d84a', '#a8283a'], grammar: solo('F(0.12)[&(6)K]/(137)[&(28)K(0.85)]/(137)[&(17)K]/(137)[&(38)K(0.75)]/(137)[&(12)K(0.92)]/(137)[&(32)K(0.65)]/(137)[&(44)K(0.7)][&(40)L]/(137)[&(56)L]/(137)[&(48)L]') }),
  plant('Nepenthes rajah', 'nepenthes, monkey cup', vine, { crop: 16, size: [1.7, 1.1, 1], ...climber, leaf: ['oblong', 26], organ: ['pitcher', 24, '#a8283a', '#b8c84a'], foliage: LEAVES.tropic, grammar: jungle('[&(80)F(0.4)K]') }),
  plant('Viscum album', 'mistletoe, gui', multistem, { crop: 170, size: [0.85, 0.95, 2], crown: 'round', clear: 0.02, leaf: ['oblong', 5], organ: ['berry', 1.1, '#f4f4e8', '#d8d8c0'], bark: BARKS.stem, skin: 'smooth', foliage: ['#4a6a2a', '#a8b85a', '#d8e08a'], form: { woody: true }, twig: 'F(0.6)[&(34)F(0.4)LLK]/(180)[&(34)F(0.4)LLK]/(90)W', grammar: { iterations: 6 } }),
];
