import type { Species } from '@/types/botany';
import { dropBarren, thinCrop } from './barren';
import { moldSkeleton } from './crownMold';
import { gatherFeet } from './footing';
import type { Expansion } from './lsystem';
import { interpretSentence, type Skeleton } from './turtle';

export function rawSkeleton(expansion: Expansion, { grammar, form, seed }: Pick<Species, 'grammar' | 'form' | 'seed'>): Skeleton {
  const skeleton = interpretSentence(expansion, grammar, form, seed);
  const pruned = form.stature && form.woody ? dropBarren(skeleton) : skeleton;
  return form.crop ? thinCrop(pruned, form.crop, seed) : pruned;
}

export function growSkeleton(expansion: Expansion, inputs: Pick<Species, 'grammar' | 'form' | 'seed'>): Skeleton {
  const grown = moldSkeleton(rawSkeleton(expansion, inputs), inputs.form);
  return inputs.form.stature ? gatherFeet(grown) : grown;
}
