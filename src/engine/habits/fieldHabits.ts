import { habit, ring } from '../varieties';
import { BARKS, LEAVES, paint } from './palettes';

const herb = paint(BARKS.stem, LEAVES.fresh);
const straw = paint(['#6a5a22', '#c9b05a'], ['#5a6a22', '#b0b44a', '#e8e08a'], '#d9c27a', '#a08a4a');
const TUSSOCK = [4, 12, 20, 28, 36, 44, 16, 32, 8, 24, 40] as const;

export const trailing = (lift: number): readonly [string, readonly (readonly [string, string])[]] => [
  '[&(86)R]/(62)[&(88)A]/(55)[&(85)A]/(66)[&(87)R]/(58)[&(88)A]/(61)[&(85)R]/(30)[&(80)A]',
  [
    ['R', `F(0.7)[^(76)F(0.45)&(66)L]F(0.7)[^(70)F(0.4)&(60)L]F(0.6)[^(87)f(${lift})K]A`],
    ['A', 'F(0.6)[^(76)F(0.45)&(66)L]+(20)F(0.6)[^(68)\\(60)F(0.5)&(60)L][+(54)B]-(26)F(0.6)[^(70)/(60)F(0.45)&(60)L][-(50)B]A'],
    ['B', 'F(0.5)[^(72)F(0.4)&(60)L]-(22)F(0.5)[^(66)\\(40)F(0.35)&(60)L]+(14)B'],
  ],
];

export const trailed = (lift: number) => {
  const [axiom, rules] = trailing(lift);
  return { axiom, rules: rules.map(([symbol, successor]) => ({ symbol, successor })) };
};

export const FIELD_HABITS = {
  herb: habit('S', [['S', 'FK']], [2, 30, 0.4, 0.72, 0.01], [0.03, 1, 0.1, 'lanceolate', 0.3], herb, 'dawn', { posed: true }),
  basal: habit(
    'F(0.1)AB',
    [
      ['A', ring([58, 66, 74, 82, 62, 70, 78, 86, 54, 68], 'L')],
      ['B', '[&(6)F(1)F(0.9)K]/(137.5)[&(14)F(0.8)F(0.7)K]/(137.5)[&(10)F(0.9)F(0.6)K]'],
    ],
    [1, 30, 0.3, 0.9, -0.04],
    [0.03, 1, 0.12, 'ovate', 0.4],
    herb,
    'dawn',
    { posed: true },
  ),
  umbel: habit(
    'F(1.2)[&(60)L]/(137.5)F(1.1)[&(60)L]/(137.5)F(1)[&(50)L]/(137.5)F(0.9)U',
    [
      ['U', ring([30, 50, 38, 56, 26, 46, 60, 34, 52], 'F(0.7)V', 40) + 'F(0.6)V'],
      ['V', ring([40, 46, 36, 50, 42], 'F(0.22)K', 72) + 'F(0.2)K'],
    ],
    [2, 30, 0.36, 0.84, -0.03],
    [0.04, 0.9, 0.1, 'frond', 0.5],
    herb,
    'dawn',
    { posed: true },
  ),
  grass: habit(
    'F(0.08)ABC',
    [
      ['A', ring(TUSSOCK, 'L')],
      ['B', ring([10, 26, 42, 18, 34, 6, 30, 22, 38, 14], 'L(0.8)', 100)],
      ['C', '[&(5)F(1.4)F(1.2)F(1)K]/(140)[&(12)F(1.3)F(1.1)K]/(110)[&(9)F(1.5)F(1.1)K]'],
    ],
    [1, 30, 0.32, 0.9, 0.1],
    [0.02, 1, 0.14, 'linear', 1.3],
    straw,
    'goldenHour',
  ),
  reed: habit(
    '[&(3)S]/(100)[&(9)f(0.5)^(6)S]/(130)[&(7)f(0.4)^(5)S]/(110)[&(11)f(0.6)^(8)S]/(120)[&(5)f(0.3)^(3)S]',
    [['S', '[&(10)L]/(180)[&(14)L(0.9)]/(90)[&(8)L(1.1)]F(1.4)F(1.3)F(1.2)F(0.5)K']],
    [1, 30, 0.44, 0.92, 0.02],
    [0.024, 1, 0.1, 'linear', 2],
    paint(BARKS.stem, LEAVES.deep, '#5a3a22', '#3a2416'),
    'dawn',
  ),
  cornstalk: habit(
    'F(1)A',
    [['A', 'F[&(52)L][&(40)\\(90)f(0.1)K]/(180)F[&(50)L]/(180)A']],
    [4, 30, 0.34, 0.94, 0],
    [0.05, 1, 0.08, 'oblong', 1.1],
    paint(BARKS.stem, LEAVES.lime, '#e8c83a', '#8ab04a'),
    'goldenHour',
    { posed: true },
  ),
  vine: habit(
    '[&(4)f(0.2)A]/(72)[&(6)f(0.3)A]/(72)[&(3)f(0.2)A]/(72)[&(7)f(0.3)A]/(72)[&(5)f(0.2)A]',
    [
      ['A', 'F(0.8)[&(66)L]/(100)+(16)F(0.8)[&(60)L][&(74)f(0.2)K]/(100)-(16)[&(56)B]F(0.6)[&(64)L]A'],
      ['B', 'F(0.5)L[+(46)F(0.3)L]F(0.4)L[-(46)F(0.3)LK]&(12)B'],
    ],
    [8, 30, 0.34, 0.94, -0.5],
    [0.028, 0.94, 0.12, 'heart', 10],
    herb,
    'dawn',
    { posed: true },
  ),
  trellis: habit(
    'F(1.2)&(4)F(1)^(6)F(0.9)[&(86)A]/(180)[&(88)A]/(90)[&(30)S]',
    [
      ['A', 'F(0.36)[^(64)/(24)S][&(70)f(0.3)K]F(0.36)[^(70)\\(24)S]A'],
      ['S', 'F(0.32)[+(50)F(0.2)L][&(60)F(0.2)L]/(90)F(0.32)[-(50)F(0.2)L][&(60)F(0.2)L]&(7)S'],
    ],
    [7, 30, 0.4, 0.62, 0],
    [0.05, 0.92, 0.09, 'maple', 14],
    paint(['#3a2a1c', '#7a6248'], LEAVES.fresh),
    'goldenHour',
    { barkStyle: 'fibrous', posed: true },
  ),
  creeper: habit(...trailing(1), [6, 30, 0.3, 0.92, 0], [0.025, 0.98, 0.14, 'maple', 14], herb, 'goldenHour', { posed: true }),
  aquatic: habit(
    'F(0.04)AB[F(0.5)K]',
    [
      ['A', ring([88, 89, 87, 88, 89, 87, 88], 'f(1.4)L', 51)],
      ['B', ring([88, 87, 89, 88, 87], 'f(3.4)L(0.9)', 72) + '[&(18)F(0.5)K]'],
    ],
    [1, 30, 0.2, 0.9, 0],
    [0.02, 1, 0.1, 'pad', 0.62],
    paint(BARKS.stem, LEAVES.deep, '#f6f3ea', '#f1c84a'),
    'dawn',
    { posed: true },
  ),
  marsh: habit(
    'F(0.04)AB',
    [
      ['A', ring([24, 42, 52, 32, 47, 18], 'F(1.3)F(1.1)&(46)L')],
      ['B', '[&(4)F(1.6)F(1.4)F(1)K]/(137.5)[&(12)F(1.5)F(1.2)K]/(60)[&(88)f(4.2)L(0.8)]/(115)[&(88)f(5)L(0.7)]/(128)[&(88)f(4.6)L(0.9)]'],
    ],
    [1, 30, 0.36, 0.9, 0],
    [0.03, 1, 0.12, 'pad', 0.7],
    paint(BARKS.stem, LEAVES.blue, '#f3a6c4', '#f1c84a'),
    'dawn',
    { posed: true },
  ),
  fern: habit(
    'F(0.1)AB',
    [
      ['A', ring([20, 32, 44, 56, 26, 38, 50, 62, 14], 'L')],
      ['B', ring([30, 46, 58, 40, 52, 66, 24], 'L(0.8)')],
    ],
    [1, 30, 0.2, 0.9, 0],
    [0.03, 1, 0.1, 'frond', 1.1],
    paint(BARKS.stem, LEAVES.fresh),
    'studio',
    { posed: true },
  ),
  bromeliad: habit(
    'F(0.05)ABF(0.6)F(0.5)K',
    [
      ['A', ring([14, 24, 34, 44, 54, 20, 40, 30, 50], 'L(0.8)')],
      ['B', ring([60, 68, 76, 64, 72, 80, 58, 70], 'L')],
    ],
    [1, 30, 0.3, 0.9, 0],
    [0.05, 1, 0.12, 'sword', 0.7],
    paint(BARKS.stem, LEAVES.tropic, '#e8324f', '#f5cf3d'),
    'studio',
    { posed: true },
  ),
} as const;
