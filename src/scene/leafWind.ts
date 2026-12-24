import { bladeProfile } from '@/engine/leafBuilder';
import { isCactus } from '@/engine/spineBuilder';
import { isFestive, isFruit, isWoody, type LeafShape, type OrganShape, type PlantForm } from '@/types/botany';
import { statureOf } from './windTraits';

type Motion = [beat: number, onset: number, twist: number, bow: number];

interface LeafWind {
  leaf: Motion;
  organ: Motion;
  grip: [gain: number, hinge: number];
}

const TAU = Math.PI * 2;
const TWIGLET = 0.24;
const QUIVER = 1.9;
const STILL: Motion = [6, 9, 0, 0];
const NEEDLED: ReadonlySet<LeafShape> = new Set(['spray', 'tuft', 'cypress', 'needle', 'scale']);
const RIGID: ReadonlySet<LeafShape> = new Set(['pad', 'fleshy']);
const BLADES: Partial<Record<LeafShape, readonly [twist: number, bow: number]>> = {
  sword: [0.1, 0.32],
  linear: [0.3, 1.25],
  palm: [0.24, 1.15],
  frond: [0.26, 0.95],
  fanpalm: [0.3, 0.8],
  paddle: [0.3, 0.3],
  oblong: [0.42, 0.55],
  split: [0.34, 0.45],
  polyp: [0.3, 0.4],
  holly: [0.28, 0.25],
};
const NODDING: ReadonlySet<OrganShape> = new Set(['bell', 'tassel', 'cluster', 'pod', 'puff', 'plume']);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const bladeHertz = (metres: number) => clamp(1.9 * (0.1 / metres) ** 0.55, 0.3, 5);

function leafMotion(form: PlantForm, metre: number): Motion {
  if (isCactus(form) || RIGID.has(form.leafShape)) return STILL;
  const length = Math.max(0.01, form.leafSize * metre);
  if (isFestive(form)) return [TAU * 1.5, 2.5, 0.07, 0.05];
  if (NEEDLED.has(form.leafShape)) return [TAU * bladeHertz(clamp(length, 0.05, TWIGLET)), 2.4, 0.13, 0.14];
  const succulent = form.leafShape === 'sword' && form.ground === 'sand';
  if (succulent) return [TAU * bladeHertz(length), 6, 0.02, 0.02];
  const [twist, bow] = BLADES[form.leafShape] ?? [0.66, 0.62];
  const quiver = form.quiver ?? 0;
  const own = form.sprig ? Math.min(TWIGLET, length) : length;
  return [TAU * bladeHertz(own) * (1 + (QUIVER - 1) * quiver), 2.1 - 1.4 * quiver, twist * (1 + 0.35 * quiver), bow];
}

function organMotion(form: PlantForm, metre: number): Motion {
  if (isCactus(form)) return [10, 5, 0.05, 0.05];
  const size = Math.max(0.01, form.organSize * metre);
  if (isFruit(form.organShape)) return [TAU * clamp(0.5 / Math.sqrt(2.5 * size), 0.6, 2.6), 3, 0.12, isWoody(form) ? 0.4 : 0.15];
  const nodding = NODDING.has(form.organShape);
  return [TAU * clamp(2 * (0.06 / size) ** 0.4, 0.7, 4), 2.2, nodding ? 0.4 : 0.26, nodding ? 0.8 : 0.42];
}

export function traitLeaves(form: PlantForm, height: number): LeafWind {
  const metre = statureOf(form) / height;
  const { flutter, splayDeg } = bladeProfile(form);
  return { leaf: leafMotion(form, metre), organ: organMotion(form, metre), grip: [1 / Math.max(0.001, flutter), splayDeg > 0 ? 1 : 0] };
}
