import type { LightingMood } from '@/types/botany';

type Position = readonly [number, number, number];

export interface MoodLights<Tint> {
  backdrop: Tint;
  halo: Tint;
  keyColor: Tint;
  keyIntensity: number;
  keyPosition: Position;
  backColor: Tint;
  backIntensity: number;
  backPosition: Position;
  skyColor: Tint;
  groundColor: Tint;
  rimColor: Tint;
  exposure: number;
  aurora: number;
}

export interface MoodPreset extends MoodLights<string> {
  label: string;
}

export const MOODS: Record<LightingMood, MoodPreset> = {
  goldenHour: {
    label: 'Gold',
    backdrop: '#07070a',
    halo: '#6b3a16',
    keyColor: '#ffe6c8',
    keyIntensity: 2.1,
    keyPosition: [4.5, 5.2, 5.5],
    backColor: '#ffb765',
    backIntensity: 2.8,
    backPosition: [-3.2, 2.6, -6.5],
    skyColor: '#3a4660',
    groundColor: '#231810',
    rimColor: '#ffb873',
    exposure: 1.05,
    aurora: 0,
  },
  studio: {
    label: 'Studio',
    backdrop: '#08090b',
    halo: '#3a3f47',
    keyColor: '#fff3e2',
    keyIntensity: 2.1,
    keyPosition: [5, 6.5, 4.5],
    backColor: '#dbe8ff',
    backIntensity: 2.2,
    backPosition: [-4, 4.2, -6],
    skyColor: '#3b4049',
    groundColor: '#16171b',
    rimColor: '#f4f7ff',
    exposure: 1,
    aurora: 0,
  },
  moonlit: {
    label: 'Moon',
    backdrop: '#05070c',
    halo: '#1d3358',
    keyColor: '#a9c1ff',
    keyIntensity: 1.5,
    keyPosition: [-4.5, 6.5, 4],
    backColor: '#d9f1ff',
    backIntensity: 2.4,
    backPosition: [3.5, 3.4, -6.5],
    skyColor: '#16223d',
    groundColor: '#07090f',
    rimColor: '#9cc0ff',
    exposure: 1.1,
    aurora: 0.5,
  },
  abyssal: {
    label: 'Abyss',
    backdrop: '#030509',
    halo: '#0a2f55',
    keyColor: '#63d6e0',
    keyIntensity: 1.1,
    keyPosition: [3.5, 6, 5],
    backColor: '#7a63ff',
    backIntensity: 1.7,
    backPosition: [-3, 3, -6.5],
    skyColor: '#0a1c38',
    groundColor: '#03040a',
    rimColor: '#5ee6ff',
    exposure: 1.15,
    aurora: 0.9,
  },
  dawn: {
    label: 'Dawn',
    backdrop: '#08070b',
    halo: '#5a3550',
    keyColor: '#ffe7dc',
    keyIntensity: 2,
    keyPosition: [-4.2, 5.4, 5.2],
    backColor: '#ffbfd8',
    backIntensity: 2.5,
    backPosition: [3.4, 2.8, -6.5],
    skyColor: '#4a5576',
    groundColor: '#1f1a24',
    rimColor: '#ffd6ea',
    exposure: 1.05,
    aurora: 0,
  },
  aurora: {
    label: 'Aurora',
    backdrop: '#050b1c',
    halo: '#1c4263',
    keyColor: '#f1f5ff',
    keyIntensity: 2.3,
    keyPosition: [-5, 5.6, 4.4],
    backColor: '#c2e8ff',
    backIntensity: 2.7,
    backPosition: [4.8, 5.4, -5.4],
    skyColor: '#27465c',
    groundColor: '#0a1a26',
    rimColor: '#a6ecff',
    exposure: 1.08,
    aurora: 1,
  },
};
