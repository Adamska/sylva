import type { Species } from '@/types/botany';
import { measureLimbs } from './limbMetrics';
import { expandGrammar } from './lsystem';
import { interpretSentence, ORGAN_NODE } from './turtle';

export interface Sketch {
  wood: { path: string; width: number }[];
  leaves: string;
  organs: string;
}

const TURN = 0.6;
const WIDTHS = [9, 4.5, 2.4, 1.3, 0.8] as const;
const MAX_TWIGS = 5000;
const MAX_DOTS = 2600;

const dot = (x: number, y: number, r: number) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

export function sketchSpecies(species: Species, width: number, height: number): Sketch {
  const skeleton = interpretSentence(expandGrammar(species.grammar, species.seed), species.grammar, species.form, species.seed);
  const limbs = measureLimbs(skeleton, species.grammar, species.form);
  const { segmentCount, starts, ends, leafCount, leafOrigins, leafKinds, leafScales } = skeleton;
  const [cos, sin] = [Math.cos(TURN), Math.sin(TURN)];
  const across = (x: number, z: number) => x * cos + z * sin;

  let [left, right, top] = [-0.2, 0.2, 0.4];
  for (let i = 0; i < segmentCount; i++) {
    const x = across(ends[i * 3], ends[i * 3 + 2]);
    [left, right, top] = [Math.min(left, x), Math.max(right, x), Math.max(top, ends[i * 3 + 1])];
  }
  for (let leaf = 0; leaf < leafCount; leaf++) {
    const x = across(leafOrigins[leaf * 3], leafOrigins[leaf * 3 + 2]);
    [left, right, top] = [Math.min(left, x), Math.max(right, x), Math.max(top, leafOrigins[leaf * 3 + 1])];
  }
  const scale = Math.min((width * 0.9) / (right - left), (height * 0.9) / top);
  const px = (x: number, z: number) => width / 2 + (across(x, z) - (left + right) / 2) * scale;
  const py = (y: number) => height * 0.97 - y * scale;

  const strokes: string[][] = WIDTHS.map(() => []);
  const twigStride = Math.max(1, Math.ceil(segmentCount / MAX_TWIGS));
  for (let i = 0; i < segmentCount; i++) {
    const girth = limbs.startRadius[i] * scale * 2;
    const bucket = girth >= 7 ? 0 : girth >= 3.4 ? 1 : girth >= 1.8 ? 2 : girth >= 1 ? 3 : 4;
    if (bucket === 4 && i % twigStride !== 0) continue;
    const o = i * 3;
    strokes[bucket].push(`M${px(starts[o], starts[o + 2]).toFixed(1)} ${py(starts[o + 1]).toFixed(1)}L${px(ends[o], ends[o + 2]).toFixed(1)} ${py(ends[o + 1]).toFixed(1)}`);
  }

  const leaves: string[] = [];
  const organs: string[] = [];
  const dotStride = Math.max(1, Math.ceil(leafCount / MAX_DOTS));
  for (let leaf = 0; leaf < leafCount; leaf += dotStride) {
    const o = leaf * 3;
    const organ = leafKinds[leaf] === ORGAN_NODE;
    const size = (organ ? species.form.organSize * 0.36 : species.form.leafSize * 0.3) * leafScales[leaf] * scale;
    (organ ? organs : leaves).push(dot(px(leafOrigins[o], leafOrigins[o + 2]), py(leafOrigins[o + 1]), Math.min(26, Math.max(1.6, size))));
  }

  return { wood: strokes.map((paths, index) => ({ path: paths.join(''), width: WIDTHS[index] })), leaves: leaves.join(''), organs: organs.join('') };
}
