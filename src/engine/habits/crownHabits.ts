import { habit, ring } from '../varieties';
import { BARKS, LEAVES, paint } from './palettes';

export const TWIGS = {
  leafy: 'F(0.5)L/(137.5)[&(50)F(0.4)LL]F(0.45)L/(137.5)[&(46)F(0.35)LL]W',
  airy: 'F(0.6)L/(137.5)F(0.5)L[&(48)F(0.4)L]W',
  bloom: 'F(0.3)KK/(137.5)[&(50)F(0.35)KK]F(0.3)KK/(137.5)[&(44)F(0.3)KL]W',
  mixed: 'F(0.45)LL/(137.5)[&(50)F(0.4)LLK]F(0.45)LL/(137.5)[&(46)F(0.35)LL]W',
  fruit: 'F(0.45)LL/(137.5)[&(50)F(0.35)LL]F(0.45)LL/(137.5)[&(46)F(0.3)LLK]W',
  crowned: 'F(0.45)LL/(137.5)[&(50)F(0.4)LL]F(0.4)LL/(137.5)[&(44)F(0.4)LLF(0.15)K]W',
  hanging: 'F(0.6)L/(137.5)F(0.6)L/(137.5)F(0.6)L/(137.5)W',
  tassel: 'F(0.5)L/(137.5)[&(50)F(0.4)LK]F(0.45)L/(137.5)[&(46)F(0.35)LL]W',
} as const;

const LIMB = 'F(0.9)[+(40)Y]/(48)F(0.8)[-(42)Y]/(36)X';
const SHORT_LIMB = 'F(0.6)[+(40)Y]/(48)F(0.5)[-(42)Y]/(36)X';
const BOUGH = 'F(0.7)[+(44)W]/(64)F(0.6)[-(42)W]/(52)Y';

export const cane = (flower: string, bend = 5.5) => `F&(${bend})[\\(64)&(55)L][/(64)&(55)L]${flower}[/(180)&(50)L]A`;

export const wand = (tip: string, bend = 5.5) =>
  `F&(${bend})[\\(66)&(44)F(0.7)LLF(0.6)L${tip}][/(66)&(50)F(0.6)LLF(0.5)L${tip}][/(180)&(46)F(0.6)LLF(0.5)L${tip}]LA`;

const CANES = 'F(0.5)[&(4)A]/(150)[&(16)F(0.3)A]/(137)[&(26)A]';
export const arched = (tip: string, bend?: number) => ({ rules: [{ symbol: 'A', successor: wand(tip, bend) }, { symbol: 'B', successor: CANES }] });

export const sprouting = (sprout: string, spread = 34) => `FL[&(${spread})A]/(137.5)LL[&(${spread - 4})A]/(90)L${sprout}`;

const woodland = paint(BARKS.brown, LEAVES.fresh);
const tree = (axiom: string, leader: string, numbers: readonly [number, number, number, number, number], [decay, jitter]: readonly [number, number], limb = LIMB, bough = BOUGH) =>
  habit(axiom, [['T', leader], ['X', limb], ['Y', bough], ['W', TWIGS.leafy]], numbers, [0.1, decay, jitter, 'ovate', 8], woodland, 'studio');

export const CROWN_HABITS = {
  dome: tree('F(2.4)[&(66)X]/(137.5)F(0.5)[&(62)X]/(137.5)F(0.6)T', 'F(0.9)[&(60)X]/(137.5)F(0.8)[&(52)X]/(110)[&(10)T]', [8, 30, 0.3, 0.7, -0.05], [0.9, 0.36], SHORT_LIMB),
  oak: tree('F(1.6)[&(76)X]/(137.5)F(0.3)[&(70)X]/(137.5)&(4)F(0.4)T', 'F(0.6)[&(68)X]/(137.5)F(0.6)[&(58)X]/(110)[&(14)T]', [8, 30, 0.3, 0.7, -0.03], [0.9, 0.55]),
  oval: tree('F(2.2)[&(62)X]/(120)[&(58)X]/(120)[&(64)X]/(50)T', 'F(0.9)[&(60)X]/(137.5)F(0.9)[&(56)X]/(137.5)T', [8, 30, 0.3, 0.66, -0.08], [0.84, 0.3], 'F(0.46)[+(42)Y]/(48)F(0.42)[-(42)Y]/(36)X', 'F(0.5)[+(44)W]/(64)F(0.45)[-(42)W]/(52)Y'),
  column: tree('F(0.7)[&(24)X]/(137.5)T', 'F(0.8)[&(30)X]/(137.5)F(0.8)[&(26)X]/(137.5)T', [8, 30, 0.3, 0.64, -0.3], [0.8, 0.22], 'F(0.5)[+(30)Y]/(48)F(0.45)[-(30)Y]/(36)X', 'F(0.45)[+(36)W]/(64)F(0.4)[-(36)W]/(52)Y'),
  vase: tree(`F(2)/(30)F(0.8)${ring([30, 36, 28, 40, 24], 'X', 74)}/(40)[&(8)X]`, 'F', [8, 30, 0.34, 0.68, 0.06], [0.88, 0.28], 'F(1.1)[+(30)Y]/(60)F(1)[-(32)Y]/(48)X'),
  layered: tree('F(1.6)T', `F(1.3)${ring([84, 78, 88, 80], 'X', 90)}/(47)T`, [7, 30, 0.34, 0.64, 0.02], [0.8, 0.2], 'F(0.7)L[+(46)Y]F(0.7)L[-(46)Y]X', 'F(0.6)LL[+(44)W]F(0.5)LL[-(44)W]Y'),
  multistem: tree(ring([14, 24, 8, 32, 20], 'F(0.7)X', 74), 'F', [8, 30, 0.3, 0.7, -0.02], [0.88, 0.4], 'F(1)[&(38)Y]/(137.5)F(0.9)[&(42)Y]/(137.5)X'),
  gnarled: tree('F(0.9)+(18)F(0.7)-(28)/(60)F(0.6)T', 'F(0.5)[&(60)X]/(137.5)F(0.4)[&(50)X]/(110)[&(26)T]', [8, 30, 0.3, 0.72, 0], [0.88, 0.6]),
  highcrown: tree('F(4.2)/(30)F(2)T', 'F(0.6)[&(74)X]/(137.5)F(0.5)[&(60)X]/(110)[&(12)T]', [7, 30, 0.3, 0.66, -0.06], [0.86, 0.42]),
  mound: habit(
    ring([10, 30, 48, 22, 40, 56, 6, 52], 'A', 137),
    [
      ['A', sprouting('', 30)],
      ['L', 'L'],
    ],
    [6, 30, 0.2, 0.74, 0.02],
    [0.05, 0.86, 0.3, 'ovate', 4],
    woodland,
    'studio',
  ),
  fountain: habit(
    ring([8, 24, 14, 32, 11, 20, 5, 28], 'B'),
    [
      ['A', wand('K')],
      ['B', CANES],
    ],
    [9, 30, 0.26, 0.76, 0.1],
    [0.034, 0.96, 0.22, 'lanceolate', 6],
    woodland,
    'dawn',
  ),
} as const;
