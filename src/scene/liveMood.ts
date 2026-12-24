import { Color } from 'three';
import { MOODS, type MoodLights, type MoodPreset } from './moods';

type Triple = [number, number, number];
export interface LiveMood extends MoodLights<Color> {
  keyPosition: Triple;
  backPosition: Triple;
}

const TINTS = ['backdrop', 'halo', 'keyColor', 'backColor', 'skyColor', 'groundColor', 'rimColor'] as const;
const LEVELS = ['keyIntensity', 'backIntensity', 'exposure', 'aurora'] as const;
const SETTLE_SECONDS = 0.55;
const LOWEST_SUN = 0.14;
const HIGHEST_SUN = 1.45;
const EMBER = new Color('#ff7a2e');
const NOON = new Color('#ffffff');

function create(preset: MoodPreset): LiveMood {
  return {
    backdrop: new Color(preset.backdrop),
    halo: new Color(preset.halo),
    keyColor: new Color(preset.keyColor),
    keyIntensity: preset.keyIntensity,
    keyPosition: [...preset.keyPosition],
    backColor: new Color(preset.backColor),
    backIntensity: preset.backIntensity,
    backPosition: [...preset.backPosition],
    skyColor: new Color(preset.skyColor),
    groundColor: new Color(preset.groundColor),
    rimColor: new Color(preset.rimColor),
    exposure: preset.exposure,
    aurora: preset.aurora,
  };
}

const goal = create(MOODS.goldenHour);
export const liveMood = create(MOODS.goldenHour);
let primed = false;

function aim(target: MoodPreset, daylight: number): void {
  const lean = (daylight - 0.5) * 2;
  const low = Math.max(0, -lean);
  const high = Math.max(0, lean);
  for (const tint of TINTS) goal[tint].set(target[tint]);
  goal.keyColor.lerp(EMBER, low * 0.55).lerp(NOON, high * 0.35);
  goal.halo.lerp(EMBER, low * 0.3);
  goal.skyColor.multiplyScalar(1 + 0.5 * high - 0.45 * low);
  goal.keyIntensity = target.keyIntensity * (1 + 0.2 * high - 0.3 * low);
  goal.backIntensity = target.backIntensity * (1 + 0.25 * low);
  goal.exposure = target.exposure;
  goal.aurora = target.aurora;

  const [x, y, z] = target.keyPosition;
  const distance = Math.hypot(x, y, z);
  const elevation = Math.min(HIGHEST_SUN, Math.max(LOWEST_SUN, Math.atan2(y, Math.hypot(x, z)) + lean * 0.55));
  const azimuth = Math.atan2(z, x) + lean * 0.5;
  goal.keyPosition[0] = Math.cos(elevation) * Math.cos(azimuth) * distance;
  goal.keyPosition[1] = Math.sin(elevation) * distance;
  goal.keyPosition[2] = Math.cos(elevation) * Math.sin(azimuth) * distance;
  for (let axis = 0; axis < 3; axis++) goal.backPosition[axis] = target.backPosition[axis];
}

export function cutMood(): void {
  primed = false;
}

export function stepMood(target: MoodPreset, daylight: number, delta: number): void {
  aim(target, daylight);
  const blend = primed ? 1 - Math.exp(-delta / SETTLE_SECONDS) : 1;
  primed = true;
  for (const tint of TINTS) liveMood[tint].lerp(goal[tint], blend);
  for (const level of LEVELS) liveMood[level] += (goal[level] - liveMood[level]) * blend;
  for (let axis = 0; axis < 3; axis++) {
    liveMood.keyPosition[axis] += (goal.keyPosition[axis] - liveMood.keyPosition[axis]) * blend;
    liveMood.backPosition[axis] += (goal.backPosition[axis] - liveMood.backPosition[axis]) * blend;
  }
}
