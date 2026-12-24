import type { Grammar } from '@/types/botany';
import { ring } from '../varieties';

type Extra = readonly (readonly [symbol: string, successor: string])[];

const spell = (rules: Extra) => rules.map(([symbol, successor]) => ({ symbol, successor }));
const short = (value: number) => String(Math.round(value * 100) / 100);

export const patch = (ramet: string, extra: Extra = [], spread = 1, iterations = 2): Partial<Grammar> => ({
  axiom: '[&(2)S]RR',
  rules: spell([['R', [0.9, 0.5, 0.72].map((away, index) => `/(${50 + index * 7})[&(80)f(${short(away * spread)})^(${76 - index})S]`).join('')], ['S', ramet], ...extra]),
  iterations,
});

export const trio = (ramet: string, extra: Extra = [], spread = 0.5, iterations = 1): Partial<Grammar> => ({
  axiom: `[&(3)S]/(100)[&(80)f(${short(spread)})^(73)S]/(130)[&(80)f(${short(spread * 0.8)})^(74)S]`,
  rules: spell([['S', ramet], ...extra]),
  iterations,
});

export const solo = (ramet: string, extra: Extra = [], iterations = 2): Partial<Grammar> => ({ axiom: 'S', rules: spell([['S', ramet], ...extra]), iterations });

export const blades = (...pitches: readonly number[]) => ring(pitches, 'L', 137);

export const leafy = (count: number, gap = 0.6, pitch = 50, bud = 'L') => `${Array.from({ length: count }, (_, index) => `F(${gap})[&(${pitch + (index % 3) * 3})${bud}]`).join('/(137)')}/(137)`;

export const sprays = (count: number, gap = 0.4, pitch = 36, reach = 0.7) =>
  `${Array.from({ length: count }, (_, index) => `F(${gap})[&(${pitch + (index % 2) * 6})F(${reach})^(16)F(${short(reach * 0.8)})&(${index % 2 ? 34 : 24})K]`).join('/(137)')}/(137)F(0.6)&(22)K`;

export const rosette = (pitches: readonly number[], scapes: readonly number[], stalk = 'F(1)F(0.9)K', petiole = ''): Partial<Grammar> => ({
  axiom: 'F(0.03)AB',
  rules: spell([['A', ring(pitches, 'M', 137)], ['M', `${petiole}L`], ['B', ring(scapes, 'N', 137)], ['N', stalk]]),
  iterations: 2,
});

export const spike = (stem: string, full: number, middle: number, pitch = 72, gap = 0.12, bud = ''): Extra => {
  const tier = (steep: number, room: number, scale: number) => Array.from({ length: 3 }, () => `F(${short(room)})[&(${steep})${bud}K(${scale})]/(137)`).join('');
  return [
    ['S', `${stem}${'X'.repeat(full)}${'Y'.repeat(middle)}Z`],
    ['X', tier(pitch, gap, 1)],
    ['Y', tier(pitch - 8, gap * 0.85, 0.76)],
    ['Z', `${tier(pitch - 20, gap * 0.7, 0.48)}F(${short(gap * 0.6)})K(0.3)`],
  ];
};

export const spired = (stem: string, full: number, middle: number, pitch?: number, gap?: number, bud?: string, spread = 1): Partial<Grammar> => {
  const [[, ramet], ...rest] = spike(stem, full, middle, pitch, gap, bud);
  return patch(ramet, rest, spread, 3);
};
