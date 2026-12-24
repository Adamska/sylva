import type { LeafShape } from '@/types/botany';
import { habit, type Template } from '../varieties';
import { BARKS, LEAVES, paint } from './palettes';

type Rules = readonly (readonly [string, string])[];

const tier = (pitches: readonly number[], bud: string, roll: number) => pitches.map((pitch) => `[&(${pitch})L${bud}]`).join(`/(${roll})`);
const whorl = (pitch: number, count: number, bud = 'B') => Array.from({ length: count }, (_, arm) => `[&(${pitch + ((arm * 5) % 9) - 4})L${bud}]`).join(`/(${Math.round(360 / count)})`);
const leader = (reach: number, nodes: number) => `F(${Math.round((100 * reach) / nodes) / 100})LL/(70)`.repeat(nodes);
const forest = paint(BARKS.red, LEAVES.dark, '#7a4f2e', '#4a2f1c');

function conifer(axiom: string, rules: Rules, tropism: number, leaf: LeafShape, iterations = 9, decay = 0.7): Template {
  const tree = habit(axiom, [...rules, ['K', '']], [iterations, 40, 0.5, 0.6, tropism], [0.14, decay, 0.13, leaf, 5], forest, 'studio', { barkStyle: 'plated', organShape: 'cone', organSize: 8 });
  return { ...tree, palette: { ...tree.palette } };
}

const FAN: Rules = [
  ['B', 'F(0.4)L[+(46)C][-(46)C]/(4)B'],
  ['C', 'F(0.42)L[+(44)D][-(44)D][&(80)K]C'],
  ['D', 'F(0.36)LD'],
];
const COMB: Rules = [
  ['B', 'F(0.42)L[+(58)&(26)C][-(58)&(26)C]^(3)B'],
  ['C', 'F(0.42)L[+(40)&(16)D][-(40)&(16)D][&(80)K]C'],
  ['D', 'F(0.4)LD'],
];
const TUFTS: Rules = [
  ['B', 'F(0.6)[+(42)C][-(42)C]/(8)B'],
  ['C', 'F(0.5)L[+(44)D][-(44)D][&(80)K]C'],
  ['D', 'F(0.34)LD'],
];

export const TUFT_TWIG = 'F(0.45)LL/(137.5)[&(48)F(0.4)L]F(0.35)L/(137.5)[&(44)F(0.4)L]W';

export const CONIFER_HABITS = {
  spruce: conifer('F(0.3)A', [['A', `F(0.36)${whorl(84, 2, 'C')}/(83)F(0.4)${whorl(80, 6)}/(31)LA`], ...COMB], 0.12, 'spray'),
  fir: conifer('F(0.6)A', [['A', `F(0.4)${whorl(76, 2, 'C')}/(83)F(0.42)${whorl(78, 6)}/(31)LA`], ...FAN], -0.06, 'spray'),
  cedar: conifer('F(1.8)A', [['A', `${leader(1.3, 3)}${whorl(82, 5)}/(37)LA`], ['B', 'F(0.9)[+(46)C][-(46)C]/(4)B'], ['C', 'F(0.6)LL[+(44)D][-(44)D]L[&(20)K]/(4)C'], ['D', 'F(0.34)LLD']], 0, 'tuft', 8, 0.8),
  larch: conifer('F(1.2)A', [['A', `${leader(0.8, 2)}${whorl(78, 5)}/(37)LA`], ['B', 'F(0.5)L[+(48)&(18)C][-(48)&(18)C]B'], ['C', 'F(0.45)L[+(40)&(10)D][-(40)&(10)D]C'], ['D', 'F(0.36)LD']], 0.16, 'tuft'),
  giant: conifer('F(4.4)A', [['A', `F(0.5)${whorl(74, 3, 'C')}/(53)F(0.5)${whorl(82, 5)}/(31)LA`], ...FAN], 0.02, 'spray'),
  pine: conifer('F(1.4)A', [['A', `${leader(1, 2)}${whorl(70, 5)}/(37)LA`], ...TUFTS], -0.12, 'tuft'),
  tiered: conifer('F(1)A', [['A', `${leader(1.2, 3)}${whorl(86, 6)}/(28)LA`], ['B', 'F(0.5)L[+(56)D][-(56)D]B'], ['D', 'F(0.36)LD']], -0.04, 'spray', 9, 0.84),
  nordmann: habit(
    'F(0.22)AF(0.1)L',
    [
      ['A', `F(0.34)L${tier([68, 74], 'S', 137)}/(83)F(0.36)L${tier([74, 80, 72, 78, 76, 82], 'B', 60)}/(31)A`],
      ['B', 'F(0.4)L[+(48)C][-(48)C]/(4)B'],
      ['C', 'F(0.42)L[+(46)D][-(46)D]C'],
      ['D', 'F(0.36)LD'],
      ['S', 'F(0.34)L[+(50)D][-(50)D]S'],
    ],
    [9, 40, 0.6, 0.6, -0.08],
    [0.16, 0.7, 0.12, 'spray', 0.215],
    paint(['#2b2620', '#8a8274'], ['#22482c', '#548756', '#a9cb74'], '#7a5a3a', '#4a3220'),
    'studio',
    { barkStyle: 'plated' },
  ),
  whorled: habit(
    'F(4)A',
    [
      ['A', 'F(0.8)[&(82)B]/(72)[&(88)B]/(72)[&(78)B]/(72)[&(90)B]/(72)[&(84)B]/(36)A'],
      ['B', 'F(0.5)LL[+(50)C]/(180)F(0.5)LL[+(50)C]/(90)B'],
      ['C', 'F(0.45)LLC'],
    ],
    [9, 40, 0.36, 0.62, -0.16],
    [0.16, 0.86, 0.1, 'spray', 5],
    forest,
    'studio',
    { barkStyle: 'ringed' },
  ),
} as const;
