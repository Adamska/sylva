import { habit, ring } from './varieties';

const stem = { barkDark: '#27401f', barkLight: '#6d9a45' };
const wood = { barkDark: '#2b2118', barkLight: '#6f5a41' };
const greens = { leafDeep: '#1f4d1c', leafBright: '#74b244', subsurface: '#b9dc55', organ: '#f3d2dc', organCore: '#e8b83a', glow: 0 };
const herb = { ...stem, ...greens };

export const HERB_HABITS = {
  clump: habit(
    '[&(9)S]/(137.5)[&(20)F(0.3)S]/(137.5)[&(6)F(0.15)S]/(137.5)[&(24)S]/(137.5)[&(15)F(0.4)S]',
    [['S', '[&(24)L(0.7)]/(150)[&(34)L(0.6)]/(100)F(1.2)^(3)F(1.1)^(3)F(1)K']],
    [2, 30, 0.62, 0.9, -0.04],
    [0.035, 1, 0.12, 'sword', 1.5],
    herb,
    'dawn',
    { posed: true },
  ),
  stalk: habit('F(0.9)AF(0.9)&(38)F(0.6)K', [['A', 'F[&(64)F(0.3)L]/(137.5)&(3)A']], [8, 30, 0.36, 0.9, -0.05], [0.07, 0.9, 0.1, 'ovate', 0.6], herb, 'goldenHour', { posed: true }),
  tuft: habit(
    ring([10, 26, 17, 34, 7, 30], 'A'),
    [['A', 'F[&(48)L]/(137.5)F[&(52)L][&(30)\\(40)F[&(50)L]F(0.8)K]/(137.5)[&(24)F(0.7)F(0.6)K]/(137.5)^(5)F(1.1)F(0.9)K']],
    [2, 30, 0.44, 0.86, 0.04],
    [0.03, 0.92, 0.14, 'lanceolate', 0.22],
    herb,
    'dawn',
    { posed: true },
  ),
  shrub: habit(
    '[&(16)A]/(118)[&(24)A]/(127)[&(12)A]/(115)[&(28)A]',
    [
      ['A', 'FLL[+(32)/(40)AK]/(137.5)[-(28)AK]'],
      ['K', ''],
    ],
    [5, 30, 0.46, 0.72, 0.06],
    [0.075, 0.9, 0.34, 'ovate', 0.2],
    { ...wood, ...greens },
    'studio',
  ),
  spire: habit(
    ring([8, 18, 12, 24, 15, 5], 'S'),
    [
      ['S', 'F[&(50)L]/(137.5)F[&(56)L]/(137.5)F[&(60)L]/(137.5)F(1.2)P'],
      ['P', 'F(0.12)[&(74)K]/(137.5)F(0.12)[&(74)K]/(137.5)F(0.12)[&(74)K]/(137.5)P'],
    ],
    [8, 30, 0.4, 0.9, -0.03],
    [0.028, 1, 0.12, 'lanceolate', 0.3],
    herb,
    'dawn',
    { posed: true },
  ),
  spray: habit(
    'F(0.7)AB',
    [
      ['A', 'F[&(56)L]/(137.5)&(3)A'],
      ['B', '[&(42)F(0.9)^(14)F(0.5)K]/(120)[&(50)F(0.8)^(18)F(0.4)K]/(120)[&(36)F(1)^(10)F(0.5)K]F(0.6)K'],
    ],
    [8, 30, 0.36, 0.88, -0.04],
    [0.05, 0.9, 0.12, 'lanceolate', 0.5],
    herb,
    'studio',
    { posed: true },
  ),
} as const;
