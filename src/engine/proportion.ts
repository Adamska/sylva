import { isFruit, MOLD_SECTORS, type Grammar, type LeafShape, type OrganShape, type PlantForm } from '@/types/botany';
import { CLEARANCE, shapeCrown, type CrownShape, type Sample } from './crownShapes';
import { sectorAt } from './crownMold';
import { clampParameter } from './grammarOps';
import { LEAF_PROFILES } from './leafBuilder';
import { expandGrammar } from './lsystem';
import { SPUR_SHARE } from './organBuilder';
import { STAGE_ENVELOPE } from './stage';
import { rawSkeleton } from './skeleton';
import { ORGAN_NODE, type Skeleton } from './turtle';

export interface Measure {
  height: number;
  width: number;
  girth: number;
  leaf: number;
  organ: number;
  crown?: CrownShape;
  clear?: number;
  crop?: number;
}

const SPRIGGED: ReadonlySet<LeafShape> = new Set(['lanceolate', 'ovate', 'lobed', 'round', 'palmate', 'heart', 'maple', 'fan', 'pinnate', 'serrate', 'oblong', 'holly', 'trifoliate']);
const CARD_SHARE: Partial<Record<LeafShape, number>> = { spray: 0.042, cypress: 0.044, tuft: 0.044 };
const SPRIG_BELOW = 0.042;
const LEAST_LEAF = 0.0085;
const LEAST_FROND = 0.05;
const ORGAN_KNEE = 0.045;
const ORGAN_EASE = 0.62;
const GIRTH_GAIN = 1.12;
const CREST_SHARE = 0.95;
const POINTED: ReadonlySet<CrownShape> = new Set(['cone', 'column']);
const STEMLESS = 0.75;
const SEAT = 0.05;
const PROSTRATE = 2.2;
const LEAST_RADIUS = 0.0017;

const EVERGREEN_CARDS: ReadonlySet<LeafShape> = new Set(['spray', 'tuft', 'cypress', 'needle']);
const LARGE_FRUIT = 3;
const USUAL_CROP = { large: 320, small: 1300, bloom: 900 } as const;

const LEAST_BLOOM = 0.018;
const LEAST_FRUIT = 0.0105;
const FULL_BLOOM: ReadonlySet<OrganShape> = new Set(['plume', 'corymb', 'globe', 'thistle', 'tassel']);

const usualCrop = (form: PlantForm, organ: number, woody: boolean) =>
  woody && FULL_BLOOM.has(form.organShape) ? USUAL_CROP.bloom : woody && isFruit(form.organShape) && !EVERGREEN_CARDS.has(form.leafShape) ? (organ > LARGE_FRUIT ? USUAL_CROP.large : USUAL_CROP.small) : undefined;

export const ORGAN_SPAN: Record<OrganShape, number> = {
  ...{ blossom: 1.77, daisy: 2.51, sunflower: 2.44, tulip: 0.96, rose: 2, lily: 1.67, bell: 1.11, poppy: 1.58, pompom: 1.28, mum: 1.99, trumpet: 2.07, star: 1.95 },
  ...{ orchid: 1.89, calla: 1.3, iris: 1.85, hibiscus: 2.11, lotus: 1.82, thistle: 1.07, bird: 1.17, protea: 1.19, passion: 2.06, puff: 2.11 },
  ...{ berry: 1.06, cone: 1.34, pod: 2.48, spike: 2.3, cluster: 1.22, egg: 1.27, plume: 2.25, pansy: 1.91, pea: 1.22, funnel: 1.26, globe: 0.89, corymb: 0.93, tassel: 0.84, pitcher: 1.1, bowl: 2.2 },
};

const stageHeight = (metres: number) => Math.min(STAGE_ENVELOPE.height, Math.max(1.5, 2.9 + 0.37 * Math.log2(metres)));

function unitsPerMetre({ segmentCount, ends, leafCount, leafOrigins, leafHeadings, leafScales, leafKinds }: Skeleton, measure: Measure, form: PlantForm, step: number): number {
  const leaf = LEAF_PROFILES[form.leafShape];
  const leafRise = leaf.splayDeg === 0 ? Math.max(0.3, 1 - 0.3 * leaf.droop) : 0.3;
  let unit = 0.001;
  let stem = 0;
  for (let i = 0; i < segmentCount; i++) stem = Math.max(stem, ends[i * 3 + 1]);
  if (stem < step * STEMLESS) return Math.max(stem, step * 0.01) / (measure.height * SEAT);
  if (measure.width > measure.height * PROSTRATE) {
    for (let i = 0; i < segmentCount; i++) unit = Math.max(unit, Math.hypot(ends[i * 3], ends[i * 3 + 2]) / (measure.width / 2));
    for (let node = 0; node < leafCount; node++) unit = Math.max(unit, Math.hypot(leafOrigins[node * 3], leafOrigins[node * 3 + 2]) / (measure.width / 2));
    return unit;
  }
  for (let i = 0; i < segmentCount; i++) unit = Math.max(unit, ends[i * 3 + 1] / measure.height);
  for (let node = 0; node < leafCount; node++) {
    const organ = leafKinds[node] === ORGAN_NODE;
    const length = (organ ? measure.organ * 0.6 : measure.leaf * leafRise) * 0.01 * leafScales[node];
    const rise = length * Math.max(0, leafHeadings[node * 3 + 1]);
    unit = Math.max(unit, leafOrigins[node * 3 + 1] / Math.max(measure.height * 0.12, measure.height - rise));
  }
  return unit;
}

function leafFit(form: PlantForm, share: number, woody: boolean): { size: number; sprig?: number } {
  const card = CARD_SHARE[form.leafShape];
  if (card) return { size: Math.max(card, Math.min(0.2, share * 1.6)) };
  if (woody && form.leafShape === 'frond') return { size: Math.max(LEAST_FROND, share) };
  if (!woody || share >= SPRIG_BELOW || !SPRIGGED.has(form.leafShape)) return { size: Math.max(share, 0.012) };
  const shown = Math.max(LEAST_LEAF, share * 1.1);
  const size = Math.min(0.062, Math.max(0.034, shown * 3.6));
  return { size, sprig: Math.round((shown / size) * 100) / 100 };
}

function organFit(shape: OrganShape, share: number, woody: boolean): number {
  const eased = share >= ORGAN_KNEE ? share : ORGAN_KNEE * (share / ORGAN_KNEE) ** ORGAN_EASE;
  const shown = woody && isFruit(shape) ? Math.max(eased, LEAST_FRUIT) : eased;
  return shown / ORGAN_SPAN[shape] / (woody && shape === 'blossom' ? SPUR_SHARE : 1);
}

export function proportion(grammar: Grammar, form: PlantForm, seed: number, measure: Measure, woody: boolean, stretch: number): { grammar: Grammar; form: PlantForm } {
  const skeleton = rawSkeleton(expandGrammar(grammar, seed), { grammar, form: { ...form, woody, stature: measure.height }, seed });
  const unit = unitsPerMetre(skeleton, measure, form, grammar.stepLength);
  const wanted = Math.min((stageHeight(measure.height) * stretch) / measure.height, (2 * STAGE_ENVELOPE.spread) / measure.width);
  const stepLength = clampParameter('stepLength', (grammar.stepLength * wanted) / unit);
  const zoom = stepLength / grammar.stepLength;
  const metre = unit * zoom;
  const tall = measure.height * metre;

  const leaf = leafFit(form, measure.leaf / 100 / measure.height, woody);
  const { leafCount, leafOrigins, leafHeadings, leafScales, leafKinds } = skeleton;
  const samples: Sample[] = [];
  let top = 0;
  for (let node = 0; node < leafCount; node++) {
    const o = node * 3;
    const reach = Math.hypot(leafOrigins[o], leafOrigins[o + 2]) * zoom;
    const tip = LEAF_PROFILES[form.leafShape].splayDeg === 0 && leafKinds[node] !== ORGAN_NODE ? leaf.size * tall * leafScales[node] * Math.hypot(leafHeadings[o], leafHeadings[o + 2]) * 0.85 : 0;
    samples.push({ height: leafOrigins[o + 1] * zoom, reach: reach + tip, sector: Math.round(sectorAt(leafOrigins[o], leafOrigins[o + 2])) % MOLD_SECTORS });
    top = Math.max(top, leafOrigins[o + 1] * zoom);
  }
  const heights = samples.map(({ height }) => height).sort((a, b) => a - b);
  const crop = measure.crop ?? usualCrop(form, measure.organ, woody);
  const flat = LEAF_PROFILES[form.leafShape].splayDeg === 0;
  const mold = shapeCrown(samples, top, (measure.width / 2) * metre, flat ? 0 : leaf.size * tall * 0.6, measure.crown);

  return {
    grammar: { ...grammar, stepLength, tropismGravity: clampParameter('tropismGravity', grammar.tropismGravity / zoom) },
    form: {
      ...form,
      woody,
      stature: measure.height,
      trunkRadius: clampParameter('trunkRadius', tall * Math.max(LEAST_RADIUS, (measure.girth / 200 / measure.height) * GIRTH_GAIN)),
      leafSize: clampParameter('leafSize', leaf.size * tall),
      organSize: clampParameter('organSize', organFit(form.organShape, Math.max(measure.organ / 100 / measure.height, 0.001, woody && FULL_BLOOM.has(form.organShape) ? LEAST_BLOOM : 0), woody) * tall),
      ...(crop ? { crop } : {}),
      ...(leaf.sprig ? { sprig: leaf.sprig } : {}),
      ...(measure.crown && !(POINTED.has(measure.crown) && (measure.crown === 'column' || EVERGREEN_CARDS.has(form.leafShape))) ? { crest: Math.max(0.4, Math.round((heights[Math.floor(heights.length * CREST_SHARE)] / top) * 100) / 100) } : {}),
      ...(measure.crown ? { clear: measure.clear ?? CLEARANCE[measure.crown] } : {}),
      ...(mold ? { mold: mold.map((factor) => Math.round(factor * 1000) / 1000) } : {}),
    },
  };
}

