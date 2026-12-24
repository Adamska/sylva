import type { Species } from './botany';

export interface SpeciesPreset {
  id: string;
  species: Species;
}

export const DESERT_AGAVE: SpeciesPreset = {
  id: 'desert-agave',
  species: {
    name: 'Desert Agave',
    latin: 'Agave deserti',
    grammar: {
      axiom: 'F(1.3)A',
      rules: [
        { symbol: 'A', successor: '[&(5)BL(0.55)]/(137.5)[&(8)BL(0.6)]/(137.5)[&(11)BL(0.65)]/(137.5)[&(14)BL(0.7)]/(137.5)F(0.1)A' },
        { symbol: 'B', successor: '&(9.5)B' },
        { symbol: 'L', successor: 'L' },
      ],
      iterations: 8,
      angleDeg: 137.5 / 2,
      stepLength: 0.26,
      radiusScale: 0.8,
      tropismGravity: 0,
    },
    form: { trunkRadius: 0.2, lengthDecay: 1, angleJitter: 0.1, leafShape: 'sword', leafSize: 2.2, organShape: 'blossom', organSize: 0.12, barkStyle: 'smooth', ground: 'sand' },
    palette: {
      barkDark: '#3a3527',
      barkLight: '#8d8667',
      leafDeep: '#2f5c57',
      leafBright: '#9fc7ae',
      subsurface: '#d9f08a',
      organ: '#ead86c',
      organCore: '#c98f2a',
      glow: 0,
    },
    mood: 'moonlit',
    seed: 733,
  },
};
