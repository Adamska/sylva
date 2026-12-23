import type { Species } from '@/types/botany';
import { buildBarkMesh } from './barkBuilder';
import { measureCanopy } from './canopy';
import { buildFoliageMesh, LEAF_PROFILES } from './leafBuilder';
import { measureLimbs } from './limbMetrics';
import { expandGrammar } from './lsystem';
import { measureBounds, type MeshData } from './meshData';
import { pruneSkeleton } from './pruning';
import { interpretSentence } from './turtle';

export interface SpecimenStats {
  symbols: number;
  generations: number;
  segments: number;
  blades: number;
  vertices: number;
  triangles: number;
  height: number;
  spread: number;
  truncated: boolean;
  buildMs: number;
}

export interface SpecimenData {
  bark: MeshData;
  foliage: MeshData;
  stats: SpecimenStats;
}

export interface GrowthInputs extends Pick<Species, 'grammar' | 'form' | 'seed'> {
  detail?: number;
  solid?: boolean;
  cuts?: readonly number[];
}

export function buildSpecimen(inputs: GrowthInputs): SpecimenData {
  const startedAt = performance.now();
  const detail = Math.min(1, Math.max(0.1, inputs.detail ?? 1));
  const expansion = expandGrammar(inputs.grammar, inputs.seed);
  const grown = interpretSentence(expansion, inputs.grammar, inputs.form, inputs.seed);
  const limbs = measureLimbs(grown, inputs.grammar, inputs.form);
  const skeleton = inputs.cuts?.length ? pruneSkeleton(grown, limbs, inputs.cuts) : grown;
  const leaf = LEAF_PROFILES[inputs.form.leafShape];
  const canopy = measureCanopy(skeleton, {
    leafArea: leaf.cluster * inputs.form.leafSize ** 2 * Math.min(0.7, leaf.aspect) * 0.5,
    organArea: inputs.form.organSize ** 2 * 0.6,
  });
  const bark = buildBarkMesh(skeleton, limbs, inputs.form, detail, canopy);
  const foliage = buildFoliageMesh(skeleton, limbs, inputs.form, inputs.seed, detail, canopy, inputs.solid ?? false);
  const bounds = measureBounds(bark, foliage.mesh);

  return {
    bark,
    foliage: foliage.mesh,
    stats: {
      symbols: expansion.sentence.length,
      generations: expansion.generations,
      segments: skeleton.segmentCount,
      blades: foliage.blades,
      vertices: (bark.attributes.position.array.length + foliage.mesh.attributes.position.array.length) / 3,
      triangles: (bark.index.length + foliage.mesh.index.length) / 3,
      height: bounds.height,
      spread: bounds.spread,
      truncated: expansion.truncated || skeleton.truncated || foliage.truncated,
      buildMs: performance.now() - startedAt,
    },
  };
}
