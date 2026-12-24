import { LIMB_STRIDE } from '@/engine/limbPlan';
import { isCactus } from '@/engine/spineBuilder';
import { isWoody, type LeafShape, type PlantForm } from '@/types/botany';

export interface LimbTraits {
  count: number;
  metre: number;
  pace: Float32Array;
  yield: Float32Array;
  damping: Float32Array;
  limit: Float32Array;
  vogel: number;
}

const TAU = Math.PI * 2;
const USUAL_TREE = 9;
const USUAL_HERB = 0.5;
const SLIM_TRUNK = 45;
const SLIM_LIMB = 60;
const SLIM_HERB = 60;
const SLIM_STRAND = 35;
const FAN_CROWNS: ReadonlySet<LeafShape> = new Set(['palm', 'fanpalm']);
const CONIFER: ReadonlySet<LeafShape> = new Set(['spray', 'tuft', 'cypress', 'needle', 'scale']);
const CALM_HERTZ = 0.36;
const BRISK_SHARE = 0.42;
const FOLIAGE_DRAG = 0.13;
const SWAY_GAIN = 1.8;
const BOUGH_GAIN = 2.8;
const PLIANT_LIMIT = 1.15;
const BOUGH_LIMIT = 0.42;
const STRAND_LIMIT = 0.7;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const statureOf = (form: PlantForm) => form.stature ?? (isWoody(form) ? USUAL_TREE : USUAL_HERB);

const mooreHertz = (metres: number, diameter: number) => 0.0948 + (3.4317 * diameter * 100) / (metres * metres);
const pendulumHertz = (metres: number) => 0.61 / Math.sqrt(metres);

export function traitLimbs(table: Float32Array, form: PlantForm, height: number): LimbTraits {
  const count = table.length / LIMB_STRIDE;
  const stature = statureOf(form);
  const metre = stature / height;
  const woody = isWoody(form);
  const cactus = isCactus(form);
  const palm = woody && FAN_CROWNS.has(form.leafShape);
  const conifer = CONIFER.has(form.leafShape);
  const cane = form.barkStyle === 'jointed';
  const pace = new Float32Array(count);
  const give = new Float32Array(count);
  const damping = new Float32Array(count);
  const limit = new Float32Array(count).fill(PLIANT_LIMIT);

  for (let limb = 0; limb < count; limb++) {
    const o = limb * LIMB_STRIDE;
    const length = Math.max(0.01, table[o + 6] * metre);
    const diameter = Math.max(0.0005, table[o + 7] * 2 * metre);
    const slimness = length / diameter;
    const stem = table[o + 8] < 0;
    const hanging = !stem && woody && table[o + 4] < -0.2 && slimness > SLIM_STRAND;

    if (cactus) {
      pace[limb] = TAU * clamp(mooreHertz(length, diameter), 0.5, 3.5);
      give[limb] = 0.006;
      damping[limb] = 0.12;
    } else if (!woody) {
      pace[limb] = TAU * clamp(1.15 / Math.sqrt(length), 0.55, stem ? 3.2 : 4.5);
      give[limb] = clamp((stem ? 0.27 : 0.2) * Math.sqrt(slimness / SLIM_HERB), 0.05, 0.62);
      damping[limb] = 0.13;
    } else if (stem) {
      pace[limb] = TAU * clamp(mooreHertz(length, diameter) * (palm ? 0.65 : 1), 0.16, 3);
      give[limb] = clamp((cane ? 0.075 : 0.04) * (slimness / SLIM_TRUNK) ** 0.7, 0.008, 0.17);
      damping[limb] = palm ? 0.04 : conifer ? 0.07 : 0.085;
    } else if (hanging) {
      pace[limb] = TAU * clamp(pendulumHertz(length), 0.22, 1.6);
      give[limb] = conifer ? 0.09 : 0.46;
      damping[limb] = 0.1;
      limit[limb] = STRAND_LIMIT;
    } else {
      const allometric = mooreHertz(stature, stature / SLIM_TRUNK) * 1.4 * Math.sqrt(stature / length);
      pace[limb] = TAU * clamp(Math.sqrt(allometric * mooreHertz(length, diameter)), 0.4, 4.2);
      give[limb] = clamp(0.1 * Math.sqrt(slimness / SLIM_LIMB), 0.035, 0.24) * (conifer ? 0.75 : 1);
      damping[limb] = 0.11;
      limit[limb] = BOUGH_LIMIT;
    }
  }
  for (let limb = 0; limb < count; limb++) {
    const hertz = pace[limb] / TAU;
    if (hertz > CALM_HERTZ) pace[limb] = TAU * CALM_HERTZ * (hertz / CALM_HERTZ) ** BRISK_SHARE;
    damping[limb] += FOLIAGE_DRAG;
    if (!cactus) give[limb] *= woody && table[limb * LIMB_STRIDE + 8] >= 0 ? BOUGH_GAIN : SWAY_GAIN;
  }
  return { count, metre, pace, yield: give, damping, limit, vogel: cactus ? 2 : conifer || !woody ? 1.15 : 1.35 };
}
