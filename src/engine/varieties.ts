import type { CrownShape } from './crownShapes';
import type { Measure } from './proportion';
import { isFruit, type BarkStyle, type Grammar, type LeafShape, type LightingMood, type OrganShape, type Palette, type PlantForm, type Species } from '@/types/botany';

export type Template = Omit<Species, 'name' | 'latin' | 'seed'>;

export interface Variety {
  genus: string;
  words: readonly string[];
  hints?: readonly string[];
  base: Template;
  size?: readonly [height: number, width: number, girth: number];
  crown?: CrownShape;
  clear?: number;
  leaf?: readonly [shape: LeafShape, size: number];
  organ?: readonly [shape: OrganShape, size: number, petal: string, heart: string];
  bark?: readonly [dark: string, light: string];
  skin?: BarkStyle;
  twig?: string;
  crop?: number;
  pendent?: boolean;
  foliage?: readonly [deep: string, bright: string, subsurface: string];
  grammar?: Partial<Grammar>;
  form?: Partial<PlantForm>;
  mood?: LightingMood;
}

export interface Archetype {
  genus: string;
  template: Template;
  measure: Measure | null;
  petalsOnly: boolean;
}

const TWIG_SYMBOL = 'W';

export const flowers = (variety: Variety) => variety.organ !== undefined && !isFruit(variety.organ[0]);
export const bearsOrgans = (template: Template) => [template.grammar.axiom, ...template.grammar.rules.map((rule) => rule.successor)].some((sentence) => sentence.includes('K'));

const retwig = (grammar: Grammar, successor?: string): Grammar =>
  successor ? { ...grammar, rules: grammar.rules.map((rule) => (rule.symbol === TWIG_SYMBOL ? { ...rule, successor } : rule)) } : grammar;

export const plant = (genus: string, words: string, base: Template, traits: Omit<Variety, 'genus' | 'words' | 'base'> = {}): Variety => ({ genus, words: words.split(', '), base, ...traits });

export function cultivate(variety: Variety, host?: Archetype): Archetype {
  const { grammar, form, palette, mood } = host?.template ?? variety.base;
  const [leafShape, leafSize] = (!host && variety.leaf) || [form.leafShape, form.leafSize];
  const [organShape, organSize, organ, organCore] = variety.organ ?? [form.organShape, form.organSize, palette.organ, palette.organCore];
  const [barkDark, barkLight] = (!host && variety.bark) || [palette.barkDark, palette.barkLight];
  const [leafDeep, leafBright, subsurface] = (!host && variety.foliage) || [palette.leafDeep, palette.leafBright, palette.subsurface];
  const [height, width, girth] = variety.size ?? [0, 0, 0];
  const own: Measure | null = variety.size ? { height, width, girth, leaf: leafSize, organ: organSize, crown: variety.crown, clear: variety.clear, crop: variety.crop } : null;
  return {
    genus: variety.genus,
    measure: host ? host.measure && { ...host.measure, organ: organSize } : own,
    petalsOnly: flowers(variety),
    template: {
      grammar: host ? grammar : { ...retwig(grammar, variety.twig), ...variety.grammar },
      form: { ...form, ...(host ? null : variety.form), ...(variety.pendent ? { pendent: true } : {}), leafShape, leafSize, organShape, organSize, barkStyle: (!host && variety.skin) || form.barkStyle },
      palette: { ...palette, barkDark, barkLight, leafDeep, leafBright, subsurface, organ, organCore },
      mood: (!host && variety.mood) || mood,
    },
  };
}

type Numbers = readonly [iterations: number, angleDeg: number, stepLength: number, radiusScale: number, tropismGravity: number];
type Build = readonly [trunkRadius: number, lengthDecay: number, angleJitter: number, leafShape: LeafShape, leafSize: number];

export function habit(
  axiom: string,
  rules: readonly (readonly [string, string])[],
  numbers: Numbers,
  build: Build,
  palette: Palette,
  mood: LightingMood,
  traits: Partial<PlantForm> = {},
): Template {
  const [iterations, angleDeg, stepLength, radiusScale, tropismGravity] = numbers;
  const [trunkRadius, lengthDecay, angleJitter, leafShape, leafSize] = build;
  return {
    grammar: { axiom, rules: rules.map(([symbol, successor]) => ({ symbol, successor })), iterations, angleDeg, stepLength, radiusScale, tropismGravity },
    form: { trunkRadius, lengthDecay, angleJitter, leafShape, leafSize, organShape: 'blossom', organSize: 0.12, barkStyle: 'furrowed', ground: 'moss', ...traits },
    palette,
    mood,
  };
}

export const ring = (pitches: readonly number[], bud: string, roll = 137.5) => pitches.map((pitch) => `[&(${pitch})${bud}]`).join(`/(${roll})`);
