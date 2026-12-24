import { DESERT_AGAVE } from '@/types/presets';
import { CROWN_HABITS, TWIGS } from './habits/crownHabits';
import { habit, ring, type Template } from './varieties';

const greens = { leafDeep: '#2c5a26', leafBright: '#93c552', subsurface: '#dfe45a', organ: '#f3d2dc', organCore: '#e8b83a', glow: 0 };
const brown = { barkDark: '#231b15', barkLight: '#77634c' };
const woodland = { ...brown, ...greens };
const agave = DESERT_AGAVE.species;

const graft = (host: Template, twig: string): Template => ({ ...host, grammar: { ...host.grammar, rules: host.grammar.rules.map((rule) => (rule.symbol === 'W' ? { ...rule, successor: twig } : rule)) } });

const weeping = (axiom: string, twig: string): Template =>
  habit(
    axiom,
    [
      ['X', 'F(1)[+(36)Y]/(60)F(0.9)[-(38)Y]/(44)X'],
      ['Y', 'F(0.7)[+(44)W]/(60)F(0.6)[-(44)W]/(50)Y'],
      ['W', twig],
    ],
    [8, 28, 0.3, 0.66, 0.42],
    [0.2, 0.9, 0.24, 'lanceolate', 11],
    woodland,
    'goldenHour',
  );

const orchard = habit(
  'F(1.3)/(40)F(0.5)T',
  [
    ['T', 'F(0.5)[&(58)X]/(137.5)F(0.4)[&(46)X]/(110)[&(16)T]'],
    ['X', 'F(0.9)[+(40)Y]/(48)F(0.8)[-(42)Y]/(36)X'],
    ['Y', 'F(0.6)[+(44)W]/(64)F(0.5)[-(42)W]/(52)Y'],
    ['W', TWIGS.fruit],
  ],
  [8, 30, 0.3, 0.7, 0.03],
  [0.16, 0.88, 0.42, 'serrate', 8],
  woodland,
  'dawn',
);

export const TREE_HABITS = {
  broadleaf: CROWN_HABITS.dome,
  orchard,
  cherry: { ...graft(orchard, TWIGS.bloom), form: { ...orchard.form, barkStyle: 'banded' } } as Template,
  willow: weeping('F(2)/(40)F(0.9)[&(34)X]/(128)[&(46)X]/(115)F(0.5)[&(30)X]/(131)[&(44)X]/(120)[&(12)X]', TWIGS.hanging),
  cascade: weeping('F(2)/(40)F(0.7)[&(40)X]/(128)[&(52)X]/(115)F(0.4)[&(36)X]/(131)[&(48)X]/(120)[&(14)X]', 'F(0.45)KK/(137.5)F(0.45)KK/(137.5)F(0.45)KKL/(137.5)W'),
  agave: { grammar: agave.grammar, form: agave.form, palette: agave.palette, mood: agave.mood },
  coral: habit(
    'F(1.1)A',
    [
      ['A', 'FL[&(38)/(18)A][^(34)\\(42)A]/(92)[+(30)A]'],
      ['L', ''],
    ],
    [7, 27, 0.62, 0.74, -0.14],
    [0.17, 0.86, 0.3, 'polyp', 0.085],
    { barkDark: '#0b1f33', barkLight: '#2b6f8f', leafDeep: '#0f5fa8', leafBright: '#3fe9ff', subsurface: '#ff4fc8', organ: '#ff7ad9', organCore: '#ffe36a', glow: 0.85 },
    'abyssal',
    { barkStyle: 'smooth' },
  ),
  bush: habit('[&(16)A]/(118)[&(24)A]/(127)[&(12)A]/(115)[&(28)A]', [['A', 'FLL[+(32)/(40)A]/(137.5)[-(28)A]']], [6, 30, 0.46, 0.72, 0.08], [0.07, 0.9, 0.34, 'ovate', 5], { ...woodland, barkDark: '#2b2118', barkLight: '#6f5a41' }, 'studio'),
  bamboo: habit(
    '[&(2)S]/(97)[&(80)f(0.7)^(78)S]/(131)[&(80)f^(77)S]/(110)[&(80)f(0.8)^(78)S]/(125)[&(80)f^(77)S]',
    [
      ['S', 'F(1.5)F(1.5)F(1.4)N'],
      ['N', 'F[&(58)T]/(140)F(0.95)[&(52)T]/(133)&(2)N'],
      ['T', 'F(0.7)LL[+(38)F(0.5)LLL]F(0.6)LL[-(38)F(0.5)LLL]F(0.5)LLL'],
    ],
    [9, 40, 0.48, 0.9, 0.1],
    [0.045, 0.92, 0.16, 'lanceolate', 10],
    { ...woodland, barkDark: '#3c4a1c', barkLight: '#a6b44c', leafDeep: '#2d5f25', leafBright: '#a4d25a', subsurface: '#eef06a' },
    'studio',
    { barkStyle: 'jointed' },
  ),
  columnar: CROWN_HABITS.column,
  umbrella: habit(
    `F(2.6)/(40)F(0.6)${ring([56, 62, 52, 60, 58], 'X', 72)}/(30)F(0.4)${ring([34, 40], 'X', 180)}[&(6)X]`,
    [
      ['X', 'F(1.1)[+(34)Y]&(7)F(1)[-(36)Y]&(7)X'],
      ['Y', 'F(0.8)[+(42)W]&(4)F(0.7)[-(42)W]&(4)Y'],
      ['W', 'F(0.5)LL[+(44)F(0.4)LL]F(0.4)L[-(44)F(0.4)LL]W'],
    ],
    [8, 30, 0.34, 0.7, -0.12],
    [0.19, 0.88, 0.3, 'frond', 6],
    { ...woodland, barkDark: '#2a2016', barkLight: '#8a6f4e' },
    'goldenHour',
  ),
  bottle: habit(
    `F(5)${ring([62, 74, 56, 68, 78, 50], 'X', 63)}/(20)F(0.4)[&(34)X]/(180)[&(26)X]`,
    [
      ['X', 'F(1.1)[+(40)Y]/(80)F(0.8)[-(44)Y]/(70)X'],
      ['Y', 'F(0.7)[+(46)W]/(80)F(0.5)[-(46)W]/(70)Y'],
      ['W', 'F(0.4)L/(137.5)[&(46)F(0.3)LL]W'],
    ],
    [7, 30, 0.34, 0.6, -0.04],
    [0.5, 0.82, 0.5, 'palmate', 12],
    { ...woodland, barkDark: '#3a2c22', barkLight: '#9a8266' },
    'goldenHour',
  ),
  birch: habit(
    'F(1.6)T',
    [
      ['T', 'F(0.9)[&(50)X]/(137.5)F(0.8)[&(46)X]/(137.5)&(2)T'],
      ['X', 'F(0.5)[+(38)Y]/(70)F(0.45)[-(38)Y]/(50)X'],
      ['Y', 'F(0.45)[&(44)W]/(137.5)F(0.4)[&(44)W]/(137.5)Y'],
      ['W', 'F(0.6)L/(137.5)F(0.55)LL/(137.5)F(0.55)L/(137.5)W'],
    ],
    [8, 30, 0.32, 0.62, 0.16],
    [0.1, 0.84, 0.28, 'serrate', 5],
    { ...woodland, barkDark: '#34332f', barkLight: '#e6e3d8' },
    'dawn',
    { barkStyle: 'papery' },
  ),
  cactus: habit(
    'F(1.2)F(1.1)F(0.5)A/(150)F(0.6)B/(100)F(0.6)C/(120)F(1.1)F(1)F(0.9)F(0.6)K',
    [
      ['A', '[&(80)F(0.7)^(40)F(0.4)^(38)F(1.1)F(1)F(0.7)K]'],
      ['B', '[&(82)F(0.6)^(42)F(0.4)^(38)F(1)F(0.8)K]'],
      ['C', '[&(80)F(0.65)^(42)F(0.4)^(36)F(0.7)F(0.5)K]'],
    ],
    [1, 30, 0.5, 0.93, -0.02],
    [0.2, 0.96, 0.08, 'needle', 1],
    { ...greens, barkDark: '#24482c', barkLight: '#5f9a5a', organ: '#f6f1e4', organCore: '#f0c63a' },
    'goldenHour',
    { barkStyle: 'ribbed', organShape: 'poppy', organSize: 0.16, ground: 'sand' },
  ),
} as const;
