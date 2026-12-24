import { habit, ring } from '../varieties';
import { BARKS, LEAVES, paint } from './palettes';

const desert = paint(BARKS.cactus, LEAVES.succulent, '#f6f1e4', '#f0c63a');
const column = 'F(1.2)F(1.1)F(1)F(0.9)K';

export const ARID_HABITS = {
  rosette: habit(
    'F(0.3)ABK',
    [
      ['A', ring([8, 18, 28, 38, 48, 58, 14, 34, 52], 'L(0.8)')],
      ['B', ring([60, 68, 76, 84, 72, 80, 88, 64, 78, 86], 'L')],
      ['K', ''],
    ],
    [1, 30, 0.2, 0.9, 0],
    [0.09, 1, 0.14, 'sword', 0.7],
    desert,
    'moonlit',
    { posed: true },
  ),
  spiked: habit(
    'F(0.3)ABF(1.4)F(1.2)F(1)K',
    [
      ['A', ring([8, 18, 28, 38, 48, 58, 14, 34, 52], 'L(0.8)')],
      ['B', ring([60, 68, 76, 84, 72, 80, 88, 64, 78, 86], 'L')],
    ],
    [1, 30, 0.3, 0.9, 0],
    [0.07, 1, 0.14, 'sword', 0.8],
    desert,
    'goldenHour',
    { posed: true },
  ),
  barrel: habit(
    `F(2.6)${ring([98, 98, 98, 98, 98, 98, 98], 'P', 51)}`,
    [['P', 'f(0.12)^(80)K']],
    [1, 30, 0.3, 0.93, 0],
    [0.46, 1, 0.04, 'needle', 0.06],
    paint(BARKS.cactus, LEAVES.succulent, '#f2d12e', '#d99a1a'),
    'goldenHour',
    { barkStyle: 'ribbed', organShape: 'poppy', organSize: 0.14 },
  ),
  columns: habit(
    '[&(3)A]/(97)[&(18)f(0.7)^(16)A]/(131)[&(14)f(0.5)^(12)A]/(110)[&(20)f(0.8)^(18)A]/(125)[&(10)f(0.4)^(8)A]',
    [['A', column]],
    [1, 30, 0.5, 0.94, -0.03],
    [0.14, 0.97, 0.12, 'needle', 0.06],
    desert,
    'goldenHour',
    { barkStyle: 'ribbed', organShape: 'poppy', organSize: 0.16 },
  ),
  pads: habit(
    'F(0.2)[&(6)P]/(150)[&(22)f(0.2)P]',
    [['P', 'LF(0.9)[^(10)f(0.05)K][\\(64)+(32)P]/(26)[-(28)P][+(58)f(0.06)K]'], ['K', 'K']],
    [5, 30, 0.5, 0.9, 0],
    [0.06, 0.94, 0.3, 'paddle', 40],
    paint(BARKS.cactus, ['#2a5a34', '#6aa85a', '#8ab86a'], '#e8a01e', '#c8401a'),
    'goldenHour',
    { barkStyle: 'smooth', organShape: 'berry', organSize: 0.14 },
  ),
  jade: habit(
    'F(0.8)[&(40)A]/(120)[&(46)A]/(120)[&(36)A]F(0.4)A',
    [
      ['A', 'F[+(36)A]/(137.5)[-(32)A]&(6)B'],
      ['B', 'F(0.4)[&(40)L][^(40)L]/(90)F(0.4)[&(40)L][^(40)L]/(90)F(0.4)[&(30)L][^(30)L]L'],
    ],
    [7, 30, 0.2, 0.74, -0.04],
    [0.11, 0.86, 0.24, 'fleshy', 5],
    paint(BARKS.grey, LEAVES.deep),
    'studio',
  ),
} as const;
