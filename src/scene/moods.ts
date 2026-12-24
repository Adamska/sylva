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
  fill: number;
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
    keyIntensity: 2.9,
    keyPosition: [6.6, 5.4, 2.6],
    backColor: '#ffb765',
    backIntensity: 3.0,
    backPosition: [-3.2, 2.6, -6.5],
    skyColor: '#3a4660',
    groundColor: '#231810',
    rimColor: '#ffb873',
    exposure: 1.05,
    fill: 1.3,
    aurora: 0,
  },
  studio: {
    label: 'Studio',
    backdrop: '#08090b',
    halo: '#3a3f47',
    keyColor: '#fff3e2',
    keyIntensity: 3.1,
    keyPosition: [6.2, 6, 2.5],
    backColor: '#dbe8ff',
    backIntensity: 2.7,
    backPosition: [-4, 4.2, -6],
    skyColor: '#3b4049',
    groundColor: '#16171b',
    rimColor: '#f4f7ff',
    exposure: 1,
    fill: 1.5,
    aurora: 0,
  },
  moonlit: {
    label: 'Moon',
    backdrop: '#05070c',
    halo: '#1d3358',
    keyColor: '#a9c1ff',
    keyIntensity: 2.6,
    keyPosition: [-1.2, 6, 5.9],
    backColor: '#d9f1ff',
    backIntensity: 2.7,
    backPosition: [3.5, 3.4, -6.5],
    skyColor: '#16223d',
    groundColor: '#07090f',
    rimColor: '#9cc0ff',
    exposure: 1.1,
    fill: 1.6,
    aurora: 0.5,
  },
  abyssal: {
    label: 'Abyss',
    backdrop: '#030509',
    halo: '#0a2f55',
    keyColor: '#63d6e0',
    keyIntensity: 2.2,
    keyPosition: [5.6, 5.8, 2.5],
    backColor: '#7a63ff',
    backIntensity: 1.7,
    backPosition: [-3, 3, -6.5],
    skyColor: '#0a1c38',
    groundColor: '#03040a',
    rimColor: '#5ee6ff',
    exposure: 1.15,
    fill: 1.5,
    aurora: 0.9,
  },
  dawn: {
    label: 'Dawn',
    backdrop: '#08070b',
    halo: '#5a3550',
    keyColor: '#ffe7dc',
    keyIntensity: 3.2,
    keyPosition: [-0.7, 5.4, 6.6],
    backColor: '#ffbfd8',
    backIntensity: 2.8,
    backPosition: [3.4, 2.8, -6.5],
    skyColor: '#4a5576',
    groundColor: '#1f1a24',
    rimColor: '#ffd6ea',
    exposure: 1.05,
    fill: 1.8,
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
    fill: 1.7,
    aurora: 1,
  },
};
