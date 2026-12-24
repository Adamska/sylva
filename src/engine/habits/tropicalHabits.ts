import { habit, ring } from '../varieties';
import { BARKS, LEAVES, paint } from './palettes';

const crown = (pitches: readonly number[]) => ring(pitches, 'L', 137);

export const potted = (extras: string, tilt = 52) => [
  { symbol: 'S', successor: `F(1.2)F(1)^(8)F(0.8)&(${tilt})L` },
  { symbol: 'T', successor: extras },
];
const FULL_CROWN = [14, 34, 54, 72, 88, 102, 116, 46, 80, 126, 26, 62, 96] as const;
const tropic = paint(BARKS.palm, LEAVES.tropic, '#d9a441', '#8a5a22');
const jungle = paint(BARKS.stem, LEAVES.tropic, '#e8d24a', '#b0c04a');

export const TROPICAL_HABITS = {
  palm: habit(
    'F(1.2)&(4)F(1.2)&(3)F(1.2)^(5)F(1.2)^(4)F(1.2)F(0.4)DCE',
    [
      ['C', crown(FULL_CROWN)],
      ['E', crown([20, 62, 94, 40, 108, 76, 132, 50, 86, 120, 8, 30, 68])],
      ['D', '[&(118)f(0.3)K]/(120)[&(128)f(0.3)K]/(120)[&(110)f(0.3)K]'],
    ],
    [1, 30, 0.6, 0.9, 0.04],
    [0.13, 1, 0.12, 'palm', 1.9],
    tropic,
    'studio',
    { barkStyle: 'ringed', organShape: 'cluster', organSize: 0.3 },
  ),
  fanpalm: habit(
    'F(1.1)F(1.1)F(1.1)F(1)F(0.4)DCE',
    [
      ['C', ring([10, 26, 42, 56, 68, 80, 92, 104, 34, 74, 98], 'M')],
      ['M', 'F(0.7)L'],
      ['E', ring([18, 50, 86, 62, 110, 38, 96, 116, 76, 122, 6], 'M')],
      ['D', '[&(118)f(0.3)K]/(120)[&(128)f(0.3)K]/(120)[&(110)f(0.3)K]'],
    ],
    [2, 30, 0.6, 0.5, 0],
    [0.15, 0.9, 0.12, 'fanpalm', 150],
    tropic,
    'studio',
    { barkStyle: 'ringed', organShape: 'cluster', organSize: 0.4, posed: true },
  ),
  cycad: habit(
    'F(0.5)F(0.4)F(0.3)CK',
    [
      ['C', crown([24, 40, 56, 68, 80, 92, 104, 48, 74, 30, 62]) + '/(50)D'],
      ['D', crown([16, 34, 50, 64, 76, 88, 98, 44, 58, 70, 84])],
    ],
    [2, 30, 0.5, 0.9, 0],
    [0.24, 1, 0.1, 'palm', 1.4],
    paint(BARKS.brown, LEAVES.dark, '#c98a3a', '#8a5a22'),
    'studio',
    { barkStyle: 'plated', organShape: 'cone', organSize: 0.4 },
  ),
  treefern: habit(
    'F(1)^(3)F(1)&(5)F(1)^(2)F(1)F(0.5)C',
    [
      ['C', crown([30, 46, 60, 74, 86, 98, 52, 80, 38, 66]) + '/(60)D'],
      ['D', crown([92, 22, 56, 84, 70, 40, 64])],
    ],
    [2, 30, 0.6, 0.9, 0],
    [0.1, 1, 0.14, 'frond', 1.8],
    paint(BARKS.brown, LEAVES.fresh),
    'dawn',
    { barkStyle: 'fibrous' },
  ),
  banana: habit(
    'F(1)F(1)F(0.8)C[&(70)F(0.5)&(40)F(0.4)&(50)F(0.3)&(14)H]',
    [
      ['C', ring([8, 22, 36, 50, 64, 78, 30, 58, 72, 16], 'M')],
      ['M', 'F(0.35)L'],
      ['H', 'JF(0.09)/(30)JF(0.09)/(20)JF(0.09)/(30)JF(0.09)/(20)JF(0.09)/(30)JF(0.09)JF(0.3)'],
      ['J', ring([112, 112, 112, 112, 112, 112, 112], 'K', 51)],
    ],
    [3, 30, 0.6, 0.92, 0.2],
    [0.16, 0.9, 0.14, 'oblong', 1.9],
    jungle,
    'studio',
    { barkStyle: 'smooth', organShape: 'pod', organSize: 0.34, posed: true },
  ),
  traveller: habit(
    'F(1.2)F(1.2)F(1)C',
    [['C', [-78, -62, -47, -32, -16, 0, 16, 32, 47, 62, 78].map((yaw) => `[+(${yaw})F(1.6)L]`).join('')]],
    [1, 30, 0.6, 0.9, 0],
    [0.16, 1, 0.04, 'oblong', 1.3],
    jungle,
    'studio',
    { barkStyle: 'ringed', posed: true },
  ),
  dragon: habit(
    'F(1.8)/(30)F(0.8)[&(40)X]/(120)[&(46)X]/(120)[&(36)X]',
    [
      ['X', `FF${ring([18, 34, 48, 60, 72, 84, 96, 40, 66, 90], 'L', 137)}[+(34)X]/(137.5)[-(30)X]`],
      ['L', ''],
    ],
    [6, 30, 0.34, 0.78, -0.1],
    [0.24, 0.92, 0.2, 'sword', 0.42],
    paint(BARKS.grey, LEAVES.blue),
    'studio',
  ),
  yucca: habit(
    'F(1.6)F(0.8)/(20)[&(42)X]/(130)[&(50)X]/(120)[&(38)X]/(60)F(0.6)[&(26)X]/(180)[&(22)X]',
    [
      ['X', 'F(0.7)^(10)HH[+(40)Y]/(100)^(6)HH[-(38)Y]/(90)HHC'],
      ['Y', 'F(0.3)^(12)HHH[&(34)HHC]/(80)HHC'],
      ['H', `F(0.17)${ring([74, 92, 108, 80, 98, 116], 'L', 137)}/(50)`],
      ['C', `${ring([12, 26, 40, 54, 66, 78, 90, 34, 60], 'L', 137)}F(0.2)K`],
    ],
    [4, 30, 0.44, 0.66, -0.06],
    [0.2, 0.9, 0.3, 'sword', 0.46],
    paint(BARKS.grey, LEAVES.succulent, '#f4f1dc', '#d9d0a0'),
    'studio',
    { barkStyle: 'fibrous', organShape: 'bell', organSize: 0.16 },
  ),
  cane: habit(
    '[&(3)S]/(97)[&(80)f(0.5)^(72)S]/(131)[&(80)f(0.4)^(74)S]/(110)[&(80)f(0.6)^(70)S]/(125)[&(80)f(0.3)^(75)S]',
    [['S', `F(1.2)F(1.1)F(0.8)${crown([12, 28, 44, 60, 74, 88, 52])}`]],
    [1, 30, 0.44, 0.92, 0.02],
    [0.03, 1, 0.12, 'palm', 170],
    paint(BARKS.cane, LEAVES.lime),
    'studio',
    { barkStyle: 'jointed' },
  ),
  houseplant: habit(
    `${ring([8, 22, 34, 16, 28], 'S')}T`,
    potted(`/(137.5)${ring([40, 12], 'S')}`).map(({ symbol, successor }) => [symbol, successor] as const),
    [2, 30, 0.34, 0.9, 0.06],
    [0.035, 1, 0.1, 'split', 0.8],
    jungle,
    'studio',
    { barkStyle: 'smooth', posed: true },
  ),
} as const;
