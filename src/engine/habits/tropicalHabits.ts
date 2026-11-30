import { habit, ring } from '../varieties';
import { BARKS, LEAVES, paint } from './palettes';

const crown = (pitches: readonly number[]) => ring(pitches, 'L');

export const potted = (extras: string, leaf = 'L') => [
  { symbol: 'S', successor: `F(1.2)F(1)^(8)F(0.8)&(46)${leaf}` },
  { symbol: 'T', successor: extras },
];
const FULL_CROWN = [14, 34, 54, 72, 88, 102, 116, 46, 80, 126, 26] as const;
const tropic = paint(BARKS.palm, LEAVES.tropic, '#d9a441', '#8a5a22');
const jungle = paint(BARKS.stem, LEAVES.tropic, '#e8d24a', '#b0c04a');

export const TROPICAL_HABITS = {
  palm: habit(
    'F(1.2)&(4)F(1.2)&(3)F(1.2)^(5)F(1.2)^(4)F(1.2)F(0.4)DCE',
    [
      ['C', crown(FULL_CROWN)],
      ['E', crown([20, 62, 94, 40, 108, 76, 132, 50, 86, 120])],
      ['D', '[&(118)f(0.3)K]/(120)[&(128)f(0.3)K]/(120)[&(110)f(0.3)K]'],
    ],
    [1, 30, 0.6, 0.9, 0.04],
    [0.13, 1, 0.12, 'frond', 1.9],
    tropic,
    'studio',
    { barkStyle: 'ringed', organShape: 'cluster', organSize: 0.3 },
  ),
  fanpalm: habit(
    'F(1.1)F(1.1)F(1.1)F(1)F(0.4)DC',
    [
      ['C', ring([10, 34, 56, 76, 94, 44, 84, 110, 24], 'F(0.5)L')],
      ['D', '[&(118)f(0.3)K]/(120)[&(128)f(0.3)K]/(120)[&(110)f(0.3)K]'],
    ],
    [1, 30, 0.6, 0.9, 0],
    [0.15, 0.9, 0.12, 'palmate', 1],
    tropic,
    'studio',
    { barkStyle: 'ringed', organShape: 'cluster', organSize: 0.2 },
  ),
  cycad: habit(
    'F(0.5)F(0.4)F(0.3)CK',
    [['C', crown([24, 40, 56, 68, 80, 92, 104, 48, 74, 30, 62])]],
    [1, 30, 0.5, 0.9, 0],
    [0.24, 1, 0.1, 'frond', 1.4],
    paint(BARKS.brown, LEAVES.dark, '#c98a3a', '#8a5a22'),
    'studio',
    { barkStyle: 'plated', organShape: 'cone', organSize: 0.4 },
  ),
  treefern: habit(
    'F(1)^(3)F(1)&(5)F(1)^(2)F(1)F(0.5)C',
    [['C', crown([30, 46, 60, 74, 86, 98, 52, 80, 38, 66, 92])]],
    [1, 30, 0.6, 0.9, 0],
    [0.1, 1, 0.14, 'frond', 1.8],
    paint(BARKS.brown, LEAVES.fresh),
    'dawn',
    { barkStyle: 'fibrous' },
  ),
  banana: habit(
    'F(1)F(1)F(0.8)C[&(96)F(0.5)F(0.5)K]',
    [['C', ring([10, 28, 46, 60, 74, 36, 66, 20, 54], 'F(0.4)L')]],
    [1, 30, 0.6, 0.92, 0.2],
    [0.16, 0.9, 0.14, 'oblong', 1.9],
    jungle,
    'studio',
    { barkStyle: 'smooth', organShape: 'cluster', organSize: 0.34 },
  ),
  traveller: habit(
    'F(1.2)F(1.2)F(1)C',
    [['C', [-78, -62, -47, -32, -16, 0, 16, 32, 47, 62, 78].map((yaw) => `[+(${yaw})F(1.6)L]`).join('')]],
    [1, 30, 0.6, 0.9, 0],
    [0.16, 1, 0.04, 'oblong', 1.3],
    jungle,
    'studio',
    { barkStyle: 'ringed' },
  ),
  dragon: habit(
    'F(1.8)/(30)F(0.8)[&(40)X]/(120)[&(46)X]/(120)[&(36)X]',
    [
      ['X', `FF${ring([28, 50, 72, 40, 62, 84], 'L')}[+(34)X]/(137.5)[-(30)X]`],
      ['L', ''],
    ],
    [5, 30, 0.34, 0.78, -0.1],
    [0.24, 0.92, 0.2, 'sword', 0.42],
    paint(BARKS.grey, LEAVES.blue),
    'studio',
  ),
  yucca: habit(
    'F(1.4)F(0.8)[&(44)X]/(150)[&(52)X]/(100)F(0.7)[&(30)X]F(0.4)C',
    [
      ['X', 'F(1.2)F(0.9)^(20)F(0.6)[&(60)F(0.5)C]F(0.4)C'],
      ['C', ring([20, 44, 66, 86, 104, 54, 34, 76, 96], 'L') + 'F(0.3)K'],
    ],
    [2, 30, 0.44, 0.84, -0.14],
    [0.2, 0.9, 0.3, 'sword', 0.46],
    paint(BARKS.grey, LEAVES.succulent, '#f4f1dc', '#d9d0a0'),
    'studio',
    { barkStyle: 'fibrous', organShape: 'bell', organSize: 0.16 },
  ),
  houseplant: habit(
    `${ring([8, 22, 34, 16, 28], 'S')}T`,
    potted(`/(137.5)${ring([40, 12], 'S')}`).map(({ symbol, successor }) => [symbol, successor] as const),
    [2, 30, 0.34, 0.9, 0.06],
    [0.035, 1, 0.3, 'split', 0.8],
    jungle,
    'studio',
    { barkStyle: 'smooth' },
  ),
} as const;
