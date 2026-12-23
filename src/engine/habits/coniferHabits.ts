import type { Palette } from '@/types/botany';
import { habit, type Template } from '../varieties';
import { BARKS, LEAVES, paint } from './palettes';

interface Tiering {
  bole: number;
  pitch: number;
  internode: number;
  reach: number;
  iterations: number;
  step: number;
  tropism: number;
  girth: number;
  decay: number;
  needle: number;
  palette: Palette;
}

function conifer({ bole, pitch, internode, reach, iterations, step, tropism, girth, decay, needle, palette }: Tiering): Template {
  const whorl = [4, -2, 6, 0, -5].map((offset) => `[&(${pitch + offset})B]`).join('/(72)');
  const tree = habit(
      `F(${bole})A`,
      [
        ['A', `F(${internode})${whorl}/(37)A`],
        ['B', `F(${reach})L[+(42)C][-(42)C][&(70)K]/(8)B`],
        ['C', 'F(0.6)LC'],
        ['K', ''],
      ],
      [iterations, 40, step, 0.6, tropism],
      [girth, decay, 0.14, 'needle', needle],
      palette,
      'studio',
  );
  return { ...tree, form: { ...tree.form, organShape: 'cone', organSize: 0.085 } };
}

const tier = (pitches: readonly number[], bud: string, roll: number) => pitches.map((pitch) => `[&(${pitch})L${bud}]`).join(`/(${roll})`);
const forest = paint(BARKS.red, LEAVES.dark, '#7a4f2e', '#4a2f1c');

export const CONIFER_HABITS = {
  spruce: conifer({ bole: 1, pitch: 84, internode: 0.7, reach: 0.62, iterations: 9, step: 0.34, tropism: 0.26, girth: 0.13, decay: 0.62, needle: 0.19, palette: forest }),
  fir: conifer({ bole: 0.9, pitch: 76, internode: 0.7, reach: 0.44, iterations: 9, step: 0.36, tropism: -0.22, girth: 0.12, decay: 0.6, needle: 0.17, palette: paint(BARKS.grey, LEAVES.blue, '#7a5a3a', '#4a3220') }),
  cedar: conifer({
    bole: 1.6,
    pitch: 88,
    internode: 1.2,
    reach: 1,
    iterations: 7,
    step: 0.34,
    tropism: 0.02,
    girth: 0.2,
    decay: 0.7,
    needle: 0.14,
    palette: paint(BARKS.grey, LEAVES.blue, '#8a6a4a', '#5a3f2a'),
  }),
  larch: conifer({
    bole: 1.4,
    pitch: 80,
    internode: 0.9,
    reach: 0.8,
    iterations: 8,
    step: 0.34,
    tropism: 0.12,
    girth: 0.12,
    decay: 0.62,
    needle: 0.13,
    palette: paint(BARKS.red, LEAVES.lime, '#8a5a3a', '#5a3a22'),
  }),
  giant: conifer({ bole: 5, pitch: 72, internode: 0.9, reach: 0.42, iterations: 9, step: 0.36, tropism: 0.06, girth: 0.34, decay: 0.6, needle: 0.14, palette: forest }),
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
    paint(['#2b2620', '#8a8274'], ['#0e2a1b', '#2f6a3c', '#9ac46a'], '#7a5a3a', '#4a3220'),
    'studio',
    { barkStyle: 'plated' },
  ),
  whorled: habit(
    'F(1.6)A',
    [
      ['A', 'F(1.3)[&(78)B]/(72)[&(82)B]/(72)[&(76)B]/(72)[&(84)B]/(72)[&(80)B]/(36)A'],
      ['B', 'F(0.5)LL/(137.5)LB'],
    ],
    [9, 40, 0.36, 0.62, -0.3],
    [0.16, 0.86, 0.1, 'scale', 0.26],
    forest,
    'studio',
  ),
} as const;
