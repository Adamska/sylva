import type { Palette } from '@/types/botany';

type Pair = readonly [string, string];
type Trio = readonly [string, string, string];

export const BARKS = {
  brown: ['#231b15', '#77634c'],
  grey: ['#3a3a36', '#a09c8e'],
  red: ['#3a1f16', '#a05a3a'],
  pale: ['#5f574c', '#d6d0c2'],
  white: ['#34332f', '#e6e3d8'],
  cherry: ['#2a1614', '#7a4a42'],
  palm: ['#2e2419', '#8c7654'],
  stem: ['#27401f', '#6d9a45'],
  cane: ['#3c4a1c', '#a6b44c'],
  cactus: ['#24482c', '#5f9a5a'],
} as const satisfies Record<string, Pair>;

export const LEAVES = {
  fresh: ['#2c5a26', '#93c552', '#dfe45a'],
  deep: ['#1f4d24', '#5f9a45', '#b6d65a'],
  dark: ['#12352b', '#3f7a52', '#a6c96a'],
  blue: ['#1f3f3a', '#5f9a8a', '#b0d9b0'],
  grey: ['#4a5f4a', '#a9b89a', '#d9e0a8'],
  lime: ['#3a6a2a', '#a6d25a', '#e8f06a'],
  tropic: ['#1f5a2c', '#6fbf4a', '#d0ea5c'],
  gold: ['#6a7a1e', '#d2d24a', '#f0e85a'],
  russet: ['#7a2416', '#e0622e', '#f0a03a'],
  purple: ['#3a1a2e', '#8a3a5a', '#d06a7a'],
  succulent: ['#2f5c57', '#9fc7ae', '#d9f08a'],
} as const satisfies Record<string, Trio>;

export function paint(bark: Pair, leaves: Trio, organ = '#f3d2dc', organCore = '#e8b83a'): Palette {
  return { barkDark: bark[0], barkLight: bark[1], leafDeep: leaves[0], leafBright: leaves[1], subsurface: leaves[2], organ, organCore, glow: 0 };
}
