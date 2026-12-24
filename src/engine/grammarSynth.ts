import { speciesSchema, type Palette, type Species } from '@/types/botany';
import { hslToHex, isGreen } from './colorOps';
import {
  DESCRIPTOR_WORDS,
  DROOP_WORDS,
  FESTIVE_WORDS,
  FLOWER_WORDS,
  GLOW_WORDS,
  GNARL_WORDS,
  isTintWord,
  LUSH_WORDS,
  MOOD_WORDS,
  SMALL_WORDS,
  SPARSE_WORDS,
  TALL_WORDS,
  TINTS,
  TREE_WORDS,
  TRIM_WORDS,
  type Tint,
} from './descriptors';
import { clampParameter as clamp, perturbAngles, vary } from './grammarOps';
import { createRng, hashString, type Rng } from './random';
import { proportion } from './proportion';
import { fitIterations } from './speciesNormalizer';
import { DEFAULT_TREE, FLOWERING_TREE, FLOWERS, TREE_HINTS, TREES } from './plants';
import { bearsOrgans, cultivate, type Archetype, type Variety } from './varieties';
import { findMatches, findNearest, hasWord, readText, withoutWord, withoutWords, type Match, type Reading } from './wordMatch';

interface Resolution {
  archetype: Archetype;
  word: string | null;
  known: boolean;
}

const AXIOM_LIMIT = 120;
const RULE_LIMIT = 200;
const within = (text: string, limit: number, fallback: string) => (text.length <= limit ? text : fallback);
const EPITHET_STEMS = ['aur', 'luc', 'umbr', 'vir', 'sol', 'noct', 'arg', 'flamm', 'cael', 'sylv', 'vesper', 'ign'];
const EPITHET_ENDINGS = ['ea', 'ata', 'ifera', 'escens', 'ina', 'osa', 'ensis', 'ella'];

function tintPalette(palette: Palette, tint: Tint, glow: number): Palette {
  const shade = tint.shade ?? 1;
  return {
    ...palette,
    leafDeep: hslToHex(tint.hue, tint.saturation * 0.85, 0.26 * shade),
    leafBright: hslToHex(tint.hue + 8, tint.saturation, 0.62 * shade),
    subsurface: hslToHex(tint.hue + 22, Math.min(1, tint.saturation + 0.2), 0.66 * shade),
    organ: hslToHex(tint.hue - 12, Math.min(1, tint.saturation + 0.1), 0.78 * shade),
    glow,
  };
}

function tintPetals(palette: Palette, tint: Tint, glow: number): Palette {
  const pale = tint.saturation < 0.2;
  return { ...palette, organ: hslToHex(tint.hue, pale ? 0.2 : Math.min(1, tint.saturation + 0.14), (pale ? 0.94 : 0.6) * (tint.shade ?? 1)), glow };
}

function strongest(matches: Match<Variety>[]): Match<Variety> | undefined {
  const weight = (match: Match<Variety>) => (isTintWord(match.word) ? 0 : 100) + match.word.length;
  return matches.sort((a, b) => weight(b) - weight(a))[0];
}

function resolve(reading: Reading, rng: Rng): Resolution {
  const flower = strongest(findMatches(reading, FLOWERS));
  const tree = strongest(findMatches(flower ? withoutWord(reading, flower.word) : reading, TREES)) ?? strongest(findMatches(reading, TREES).filter(({ word }) => !flower?.word.includes(word)));
  const wantsTree = hasWord(flower ? withoutWord(reading, flower.word) : reading, TREE_WORDS);

  const overruled = tree !== undefined && flower !== undefined && (isTintWord(flower.word) || tree.word.includes(flower.word));
  if (flower && !overruled) {
    const host = tree ? cultivate(tree.entry) : wantsTree ? cultivate(FLOWERING_TREE) : undefined;
    const carrier = host && !bearsOrgans(host.template) ? cultivate(FLOWERING_TREE) : host;
    return { archetype: cultivate(flower.entry, carrier), word: flower.word, known: true };
  }
  if (tree) return { archetype: cultivate(tree.entry), word: tree.word, known: true };
  const hinted = strongest(findMatches(reading, TREE_HINTS));
  if (hinted) return { archetype: cultivate(hinted.entry), word: hinted.word, known: true };
  if (wantsTree) return { archetype: cultivate(hasWord(reading, FLOWER_WORDS) ? FLOWERING_TREE : DEFAULT_TREE), word: null, known: true };
  if (hasWord(reading, FLOWER_WORDS)) return { archetype: cultivate(FLOWERS[Math.floor(rng() * FLOWERS.length)]), word: null, known: false };

  const near = findNearest(reading, FLOWERS) ?? findNearest(reading, TREES);
  if (near) return { archetype: cultivate(near.entry), word: near.word, known: true };
  const pool = [...TREES, ...FLOWERS];
  return { archetype: cultivate(pool[Math.floor(rng() * pool.length)]), word: null, known: false };
}

export interface Interpretation {
  species: Species;
  known: boolean;
  complete: boolean;
}

const SMALL_NAME_WORDS = new Set(['of', 'the', 'in', 'at', 'and', 'de', 'du', 'des', 'la', 'le', 'les', 'au', 'aux', 'en', 'et', 'd']);

export function titleCase(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) => (index > 0 && SMALL_NAME_WORDS.has(word) ? word : word[0].toUpperCase() + word.slice(1)))
    .join(' ')
    .slice(0, 48);
}

export function interpretPrompt(prompt: string): Interpretation {
  const text = prompt.trim().toLowerCase();
  const seed = hashString(text);
  const rng = createRng(seed);
  const reading = readText(text);
  const { archetype, word, known } = resolve(reading, rng);
  const { grammar, form, palette, mood } = archetype.template;
  const hues = word ? withoutWord(reading, word) : reading;

  const stature = hasWord(reading, TALL_WORDS) ? 1.18 : hasWord(reading, SMALL_WORDS) ? 0.72 : 1;
  const lushness = hasWord(reading, LUSH_WORDS) ? 1 : hasWord(reading, SPARSE_WORDS) ? -1 : 0;
  const droop = hasWord(reading, DROOP_WORDS) ? 0.35 : 0;
  const gnarl = hasWord(reading, GNARL_WORDS) ? 0.2 : 0;
  const decorated = form.decorated === true;
  const glow = !decorated && hasWord(reading, GLOW_WORDS) ? 0.55 + 0.4 * rng() : palette.glow;
  const tint = decorated ? undefined : TINTS.find((candidate) => hasWord(hues, candidate.words));
  const recolor = archetype.petalsOnly ? tintPetals : tintPalette;
  const looseness = archetype.measure ? 0.05 : 0.14;
  const swayed = perturbAngles(grammar.axiom, rng, looseness);

  const tuned = {
    axiom: within(swayed, AXIOM_LIMIT, grammar.axiom),
    rules: grammar.rules.map((rule) => ({ symbol: rule.symbol, successor: within(perturbAngles(rule.successor, rng, looseness), RULE_LIMIT, rule.successor) })),
    iterations: clamp('iterations', grammar.iterations + lushness),
    angleDeg: clamp('angleDeg', grammar.angleDeg * vary(rng, 0.12)),
    stepLength: clamp('stepLength', grammar.stepLength * stature * vary(rng, 0.08)),
    radiusScale: clamp('radiusScale', grammar.radiusScale * vary(rng, 0.05)),
    tropismGravity: clamp('tropismGravity', grammar.tropismGravity + droop + 0.08 * (rng() * 2 - 1)),
  };
  const epithet = EPITHET_STEMS[Math.floor(rng() * EPITHET_STEMS.length)] + EPITHET_ENDINGS[Math.floor(rng() * EPITHET_ENDINGS.length)];

  const grown = fitIterations(tuned, seed);
  const spread = {
    ...form,
    trunkRadius: form.trunkRadius * stature * vary(rng, 0.1),
    angleJitter: clamp('angleJitter', form.angleJitter + gnarl),
    leafSize: form.leafSize * vary(rng, 0.12) * (lushness < 0 ? 0.7 : 1),
  };
  const { measure } = archetype;
  const shaped = measure
    ? proportion(grown, spread, seed, { ...measure, leaf: measure.leaf * vary(rng, 0.08) }, form.woody ?? !isGreen(palette.barkLight), stature ** 0.6)
    : { grammar: grown, form: { ...spread, trunkRadius: clamp('trunkRadius', spread.trunkRadius), leafSize: clamp('leafSize', spread.leafSize) } };

  const species = speciesSchema.parse({
    name: titleCase(text) || 'Unnamed Specimen',
    latin: archetype.genus.includes(' ') ? archetype.genus : `${archetype.genus} ${epithet}`,
    ...shaped,
    palette: tint ? recolor(palette, tint, glow) : { ...palette, glow },
    mood: MOOD_WORDS.find(([, words]) => hasWord(reading, decorated ? words.filter((candidate) => !isTintWord(candidate)) : words))?.[0] ?? mood,
    seed,
  });
  const spoken = decorated ? [...DESCRIPTOR_WORDS, ...FESTIVE_WORDS, ...TRIM_WORDS] : DESCRIPTOR_WORDS;
  return { species, known, complete: known && withoutWords(hues, spoken).words.length === 0 };
}

export const synthesizeSpecies = (prompt: string): Species => interpretPrompt(prompt).species;
