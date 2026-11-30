import { HABITS, LEAVES, potted } from '../habits';
import { plant, type Variety } from '../varieties';

const { clump, spray, spire, basal, houseplant, stalk } = HABITS;
const straps = (pitches: readonly number[]) => pitches.map((pitch) => `[&(${pitch})L]`).join('/(137.5)');

export const BULBS: readonly Variety[] = [
  plant('Tulipa gesneriana', 'tulip, tulipe', clump, { organ: ['tulip', 0.4, '#d8263f', '#2b2a1c'], leaf: ['oblong', 0.8], foliage: LEAVES.blue }),
  plant('Crocus vernus', 'crocus', clump, { organ: ['tulip', 0.3, '#8a5fd0', '#f2a01e'], leaf: ['linear', 0.5], grammar: { stepLength: 0.2 } }),
  plant('Crocus sativus', 'saffron, safran', clump, { organ: ['lily', 0.26, '#a87ad8', '#e8401e'], leaf: ['linear', 0.5], grammar: { stepLength: 0.2 } }),
  plant('Narcissus pseudonarcissus', 'daffodil, narcissus, jonquil, jonquille, narcisse', clump, { organ: ['trumpet', 0.34, '#f6d83a', '#f08a1c'], leaf: ['linear', 1.1] }),
  plant('Iris germanica', 'iris', clump, { organ: ['iris', 0.4, '#6a4fc8', '#f3c93c'] }),
  plant('Hippeastrum hybridum', 'amaryllis', clump, { organ: ['lily', 0.5, '#d8322f', '#f3d98a'], leaf: ['oblong', 1], grammar: { axiom: '[&(20)L]/(180)[&(24)L]/(90)[&(30)L(0.8)]/(180)[&(28)L(0.8)]F(1.3)F(1.2)F(1)[&(70)K]/(120)[&(74)K]/(120)[&(66)K]', rules: [], stepLength: 0.4 }, form: { trunkRadius: 0.05 } }),
  plant('Allium giganteum', 'allium, ornamental onion, ail d ornement', clump, { organ: ['pompom', 0.34, '#9a63c9', '#7a4aa8'], leaf: ['linear', 0.9], foliage: LEAVES.blue }),
  plant('Agapanthus africanus', 'agapanthus, agapanthe', clump, { organ: ['pompom', 0.36, '#5f7fe6', '#3f55b8'], leaf: ['linear', 1.2] }),
  plant('Galanthus nivalis', 'snowdrop, perce neige', clump, { organ: ['bell', 0.18, '#f4f6ee', '#8fbf5a'], leaf: ['linear', 0.5], grammar: { stepLength: 0.2 }, foliage: LEAVES.blue }),
  plant('Zantedeschia aethiopica', 'calla, arum, calla lily', houseplant, { organ: ['calla', 0.4, '#f6f3ea', '#f0c040'], leaf: ['heart', 0.5], foliage: LEAVES.deep, grammar: { rules: potted('/(137.5)[&(4)F(1.6)F(1.4)K]/(137.5)[&(12)F(1.5)F(1.2)K]/(137.5)[&(9)F(1.7)F(1.3)K]'), stepLength: 0.26 } }),
  plant('Anthurium andraeanum', 'anthurium, flamingo flower', houseplant, { organ: ['calla', 0.3, '#d8262f', '#f0d060'], leaf: ['heart', 0.44], foliage: LEAVES.dark, grammar: { rules: potted('/(137.5)[&(14)F(1.6)F(1.2)&(40)K]/(137.5)[&(24)F(1.5)F(1.1)&(40)K]/(137.5)[&(19)F(1.7)F(1)&(40)K]'), stepLength: 0.24 } }),
  plant('Spathiphyllum wallisii', 'peace lily, spathiphyllum', houseplant, { organ: ['calla', 0.3, '#f8f6ee', '#e8e0a0'], leaf: ['oblong', 0.6], foliage: LEAVES.dark, grammar: { rules: potted('/(137.5)[&(40)S]/(137.5)[&(4)F(1.8)F(1.5)K]/(137.5)[&(10)F(1.7)F(1.4)K]'), stepLength: 0.24 } }),
  plant('Cyclamen persicum', 'cyclamen', basal, { organ: ['lily', 0.2, '#d94f9a', '#7a1f55'], leaf: ['heart', 0.22], foliage: ['#1f3a2a', '#5a8a6a', '#d8e0d0'], grammar: { stepLength: 0.18 } }),
  plant('Hyacinthus orientalis', 'hyacinth, jacinthe', spire, { organ: ['star', 0.12, '#6f7fe8', '#f0e6a0'], leaf: ['linear', 0.6], grammar: { axiom: '[&(8)S]/(137.5)[&(18)S]/(137.5)[&(12)S]', iterations: 7 } }),
  plant('Muscari armeniacum', 'grape hyacinth, muscari', clump, { organ: ['spike', 0.2, '#3f4fc8', '#6a7ae8'], leaf: ['linear', 0.5], grammar: { stepLength: 0.24 } }),
  plant('Gladiolus hortulanus', 'gladiolus, glaieul', spire, { organ: ['lily', 0.22, '#e8527a', '#f5d98a'], leaf: ['sword', 0.7], grammar: { axiom: '[&(6)S]/(137.5)[&(14)S]/(137.5)[&(10)S]', rules: [{ symbol: 'S', successor: 'F[&(20)L]/(180)F[&(24)L]/(180)F(1.2)P' }, { symbol: 'P', successor: 'F(0.3)[&(64)K]/(8)F(0.3)[&(64)K]/(8)P' }] } }),
  plant('Freesia refracta', 'freesia', spray, { organ: ['trumpet', 0.14, '#f6d83a', '#f08a1c'], leaf: ['linear', 0.6], grammar: { stepLength: 0.26 } }),
  plant('Lilium candidum', 'lily, lys, lis', spray, { organ: ['lily', 0.44, '#f6f1e4', '#d9731a'] }),
  plant('Lilium lancifolium', 'tiger lily, lis tigre', spray, { organ: ['lily', 0.4, '#f0701c', '#3a1a12'], grammar: { rules: [{ symbol: 'A', successor: 'F[&(56)L]/(137.5)&(3)A' }, { symbol: 'B', successor: '[&(42)F(0.9)&(60)F(0.3)K]/(120)[&(50)F(0.8)&(60)F(0.3)K]/(120)[&(36)F(1)&(60)F(0.3)K]F(0.6)&(70)F(0.3)K' }] } }),
  plant('Hemerocallis fulva', 'daylily, hemerocalle', clump, { organ: ['lily', 0.4, '#f08a1c', '#c8401a'], leaf: ['linear', 1.2] }),
  plant('Phalaenopsis amabilis', 'orchid, orchidee', spray, { organ: ['orchid', 0.34, '#f0d9f2', '#c2338f'], leaf: ['oblong', 0.5], foliage: LEAVES.deep, grammar: { axiom: '[&(70)L]/(180)[&(74)L]/(90)[&(66)L(0.8)]/(180)[&(72)L(0.8)]F(0.7)B', rules: [{ symbol: 'B', successor: 'F(1.2)&(14)F(1)[&(60)K]&(16)F(0.6)[/(180)&(60)K]&(14)F(0.6)[&(60)K]&(12)F(0.5)[/(180)&(60)K]F(0.4)K' }], iterations: 1 } }),
  plant('Cypripedium calceolus', 'ladys slipper, lady slipper, sabot de venus', clump, { organ: ['orchid', 0.3, '#f5d223', '#7a2a3a'], leaf: ['oblong', 0.5] }),
  plant('Convallaria majalis', 'lily of the valley, muguet', basal, { organ: ['bell', 0.08, '#f6f6ee', '#b8d48a'], leaf: ['oblong', 0.5], grammar: { axiom: 'F(0.1)[&(14)L]/(180)[&(18)L][&(8)F(1)&(14)F(0.3)[&(100)K]F(0.3)[&(100)K]F(0.3)[&(100)K]F(0.3)[&(100)K]F(0.2)[&(100)K]]', rules: [] } }),
  plant('Kniphofia uvaria', 'red hot poker, torch lily, tritoma', clump, { organ: ['spike', 0.34, '#f0501c', '#f5d02a'], leaf: ['linear', 1.2] }),
  plant('Fritillaria imperialis', 'crown imperial, fritillaire imperiale', stalk, { organ: ['bell', 0.24, '#f0701c', '#e8c02a'], leaf: ['lanceolate', 0.4], grammar: { axiom: 'F(0.9)AF(1.2)[&(100)K]/(72)[&(104)K]/(72)[&(96)K]/(72)[&(102)K]/(72)[&(98)K]F(0.1)C', rules: [{ symbol: 'A', successor: 'F[&(64)F(0.3)L]/(137.5)&(3)A' }, { symbol: 'C', successor: straps([14, 30, 46, 22, 38, 54, 8]) }], iterations: 5 } }),
  plant('Fritillaria meleagris', 'snakes head fritillary, fritillaire pintade', clump, { organ: ['bell', 0.26, '#7a2a5a', '#d8a8c8'], leaf: ['linear', 0.6], grammar: { stepLength: 0.3 } }),
  plant('Eremurus robustus', 'foxtail lily, lis des steppes', clump, { organ: ['spike', 0.6, '#f5b86a', '#f8e0b0'], leaf: ['linear', 1.1], grammar: { rules: [{ symbol: 'S', successor: '[&(24)L(0.7)]/(150)[&(34)L(0.6)]/(100)F(1.6)F(1.5)F(1.4)K' }] } }),
  plant('Nerine bowdenii', 'nerine', clump, { organ: ['lily', 0.2, '#f06aa8', '#f8d0e0'], leaf: ['linear', 0.8], grammar: { rules: [{ symbol: 'S', successor: '[&(24)L(0.7)]/(150)[&(34)L(0.6)]/(100)F(1.2)^(3)F(1.1)^(3)F(1)[&(60)K]/(90)[&(64)K]/(90)[&(58)K]/(90)[&(62)K]' }] } }),
  plant('Polianthes tuberosa', 'tuberose, tubereuse', spire, { organ: ['star', 0.14, '#f8f6ee', '#f0e0b0'], leaf: ['linear', 0.6] }),
  plant('Scilla siberica', 'squill, scille', clump, { organ: ['star', 0.14, '#3f6fe0', '#c8d8f8'], leaf: ['linear', 0.4], grammar: { stepLength: 0.2 } }),
  plant('Anemone coronaria', 'anemone', basal, { organ: ['poppy', 0.22, '#d8283a', '#1c1a2a'], leaf: ['frond', 0.24] }),
  plant('Ranunculus asiaticus', 'ranunculus, renoncule', basal, { organ: ['rose', 0.2, '#f5a02a', '#3a5a2a'], leaf: ['lobed', 0.2] }),
  plant('Paeonia suffruticosa', 'tree peony, pivoine arbustive', HABITS.shrub, { organ: ['lotus', 0.34, '#e84a7a', '#f5d02a'], leaf: ['lobed', 0.18], grammar: { iterations: 4 } }),
];
