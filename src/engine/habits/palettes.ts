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
  fresh: ['#24481c', '#6f9c3e', '#cfd84e'],
  deep: ['#1b3f1c', '#4d7f36', '#a9c94e'],
  dark: ['#12301f', '#356544', '#93b85a'],
  blue: ['#1f3f38', '#578a78', '#a8cfa4'],
  grey: ['#4a5f4a', '#a9b89a', '#d9e0a8'],
  lime: ['#2f5a22', '#88b244', '#dbe45a'],
  tropic: ['#1a4c22', '#579c38', '#bfdc50'],
  gold: ['#76701a', '#d8bc34', '#f2dc5a'],
  russet: ['#7a2416', '#e0622e', '#f0a03a'],
  purple: ['#3a1a2e', '#8a3a5a', '#d06a7a'],
  succulent: ['#2f5c57', '#9fc7ae', '#d9f08a'],
} as const satisfies Record<string, Trio>;

export function paint(bark: Pair, leaves: Trio, organ = '#f3d2dc', organCore = '#e8b83a'): Palette {
  return { barkDark: bark[0], barkLight: bark[1], leafDeep: leaves[0], leafBright: leaves[1], subsurface: leaves[2], organ, organCore, glow: 0 };
}
