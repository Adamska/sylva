import { z } from 'zod';

export const LEAF_SHAPES = [
  'lanceolate',
  'needle',
  'sword',
  'ovate',
  'polyp',
  'lobed',
  'round',
  'palmate',
  'heart',
  'maple',
  'fan',
  'pinnate',
  'frond',
  'serrate',
  'linear',
  'oblong',
  'split',
  'scale',
  'holly',
  'trifoliate',
  'pad',
  'palm',
  'spray',
  'tuft',
  'cypress',
  'fleshy',
  'fanpalm',
  'paddle',
] as const;
export const FRUIT_SHAPES = ['berry', 'cone', 'pod', 'spike', 'cluster', 'egg'] as const;
export const FLOWER_SHAPES = [
  'blossom',
  'daisy',
  'sunflower',
  'tulip',
  'rose',
  'lily',
  'bell',
  'poppy',
  'pompom',
  'mum',
  'trumpet',
  'star',
  'orchid',
  'calla',
  'iris',
  'hibiscus',
  'lotus',
  'thistle',
  'bird',
  'protea',
  'passion',
  'puff',
] as const;
export const LATER_FLOWERS = ['pansy', 'pea', 'funnel'] as const;
export const BUNCH_SHAPES = ['globe', 'corymb', 'tassel'] as const;
export const TUBE_SHAPES = ['pitcher', 'bowl'] as const;
export const ORGAN_SHAPES = [...FLOWER_SHAPES, ...FRUIT_SHAPES, 'plume', ...LATER_FLOWERS, ...BUNCH_SHAPES, ...TUBE_SHAPES] as const;
export const BARK_STYLES = ['furrowed', 'plated', 'smooth', 'papery', 'banded', 'ringed', 'flaky', 'fibrous', 'ribbed', 'jointed'] as const;
export const GROUNDS = ['moss', 'sand', 'rock', 'water', 'needles'] as const;
export const LIGHTING_MOODS = ['goldenHour', 'studio', 'moonlit', 'abyssal', 'dawn', 'aurora'] as const;

export type LeafShape = (typeof LEAF_SHAPES)[number];
export type FruitShape = (typeof FRUIT_SHAPES)[number];
export type FlowerShape = (typeof FLOWER_SHAPES)[number] | (typeof LATER_FLOWERS)[number] | (typeof TUBE_SHAPES)[number];
export type BunchShape = (typeof BUNCH_SHAPES)[number];
export type OrganShape = (typeof ORGAN_SHAPES)[number];
export type BarkStyle = (typeof BARK_STYLES)[number];
export type Ground = (typeof GROUNDS)[number];
export const isFruit = (shape: OrganShape): shape is FruitShape => (FRUIT_SHAPES as readonly string[]).includes(shape);
export type LightingMood = (typeof LIGHTING_MOODS)[number];

export interface NumericRange {
  min: number;
  max: number;
  step: number;
}

export const PARAMETER_RANGES = {
  iterations: { min: 1, max: 9, step: 1 },
  angleDeg: { min: 2, max: 120, step: 0.5 },
  stepLength: { min: 0.04, max: 1.2, step: 0.01 },
  radiusScale: { min: 0.5, max: 0.95, step: 0.01 },
  tropismGravity: { min: -1, max: 1, step: 0.01 },
  trunkRadius: { min: 0.004, max: 1.2, step: 0.002 },
  lengthDecay: { min: 0.5, max: 1, step: 0.01 },
  angleJitter: { min: 0, max: 0.6, step: 0.01 },
  leafSize: { min: 0.01, max: 3.2, step: 0.01 },
  organSize: { min: 0.01, max: 2, step: 0.005 },
  glow: { min: 0, max: 1, step: 0.01 },
} as const satisfies Record<string, NumericRange>;

export const SENTENCE_PATTERN = /^[A-Za-z0-9+\-&^\\/|[\]!().]*$/;
export const MAX_RULES = 8;
export const MOLD_BANDS = 10;
export const MOLD_SECTORS = 8;
export const DEFAULT_ORGAN_CORE = '#e8b83a';

const ranged = (range: NumericRange) => z.number().min(range.min).max(range.max);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const ruleSchema = z.object({
  symbol: z.string().regex(/^[A-Za-z]$/),
  successor: z.string().max(200).regex(SENTENCE_PATTERN),
});

export const grammarSchema = z.object({
  axiom: z.string().min(1).max(120).regex(SENTENCE_PATTERN),
  rules: z.array(ruleSchema).max(MAX_RULES),
  iterations: ranged(PARAMETER_RANGES.iterations).int(),
  angleDeg: ranged(PARAMETER_RANGES.angleDeg),
  stepLength: ranged(PARAMETER_RANGES.stepLength),
  radiusScale: ranged(PARAMETER_RANGES.radiusScale),
  tropismGravity: ranged(PARAMETER_RANGES.tropismGravity),
});

export const formSchema = z.object({
  trunkRadius: ranged(PARAMETER_RANGES.trunkRadius),
  lengthDecay: ranged(PARAMETER_RANGES.lengthDecay),
  angleJitter: ranged(PARAMETER_RANGES.angleJitter),
  leafShape: z.enum(LEAF_SHAPES),
  leafSize: ranged(PARAMETER_RANGES.leafSize),
  organShape: z.enum(ORGAN_SHAPES),
  organSize: ranged(PARAMETER_RANGES.organSize),
  barkStyle: z.enum(BARK_STYLES).default('furrowed'),
  ground: z.enum(GROUNDS).default('moss'),
  decorated: z.boolean().optional(),
  woody: z.boolean().optional(),
  sprig: z.number().min(0.08).max(0.8).optional(),
  crest: z.number().min(0.4).max(1).optional(),
  posed: z.boolean().optional(),
  evergreen: z.boolean().optional(),
  quiver: z.number().min(0).max(1).optional(),
  pendent: z.boolean().optional(),
  crop: z.number().int().min(1).max(20000).optional(),
  clear: z.number().min(0).max(0.8).optional(),
  mold: z.array(z.number().min(0).max(4)).refine((mold) => mold.length === MOLD_BANDS || mold.length === MOLD_BANDS + MOLD_SECTORS || mold.length === MOLD_BANDS * 2 + MOLD_SECTORS).optional(),
  stature: z.number().min(0.01).max(120).optional(),
});

export const paletteSchema = z.object({
  barkDark: hexColor,
  barkLight: hexColor,
  leafDeep: hexColor,
  leafBright: hexColor,
  subsurface: hexColor,
  organ: hexColor,
  organCore: hexColor.default(DEFAULT_ORGAN_CORE),
  glow: ranged(PARAMETER_RANGES.glow),
});

export const speciesSchema = z.object({
  name: z.string().min(1).max(48),
  latin: z.string().min(1).max(64),
  grammar: grammarSchema,
  form: formSchema,
  palette: paletteSchema,
  mood: z.enum(LIGHTING_MOODS),
  seed: z.number().int().min(0).max(0xffffffff),
});

export type ProductionRule = z.infer<typeof ruleSchema>;
export type Grammar = z.infer<typeof grammarSchema>;
export type PlantForm = z.infer<typeof formSchema>;
const WOODY_RADIUS = 0.065;
export const isWoody = (form: PlantForm): boolean => form.woody ?? form.trunkRadius > WOODY_RADIUS;
export const isFestive = (form: PlantForm): boolean => form.decorated === true && form.leafShape === 'spray';
export type Palette = z.infer<typeof paletteSchema>;
export type Species = z.infer<typeof speciesSchema>;

export const AXIOM_ORIGIN = MAX_RULES;
