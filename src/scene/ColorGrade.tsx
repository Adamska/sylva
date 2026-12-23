'use client';

import { useFrame } from '@react-three/fiber';
import { BlendFunction, Effect } from 'postprocessing';
import { useEffect, useMemo } from 'react';
import { Color, Uniform } from 'three';
import gradeFragment from '@/shaders/grade.frag';
import { liveMood } from './liveMood';

const SHADOW_SHARE = 0.2;
const HIGHLIGHT_SHARE = 0.14;
const LUMA = [0.2126, 0.7152, 0.0722] as const;
const WHITE = new Color(1, 1, 1);

function tint(target: Color, source: Color, share: number): void {
  const luma = Math.max(1e-4, source.r * LUMA[0] + source.g * LUMA[1] + source.b * LUMA[2]);
  target.copy(source).multiplyScalar(1 / luma).lerp(WHITE, 1 - share);
}

export function createGrade() {
  const shadow = new Color(1, 1, 1);
  const highlight = new Color(1, 1, 1);
  const effect = new Effect('SylvaGrade', gradeFragment, {
    blendFunction: BlendFunction.SET,
    uniforms: new Map<string, Uniform>([
      ['uShadowTint', new Uniform(shadow)],
      ['uHighlightTint', new Uniform(highlight)],
      ['uContrast', new Uniform(0.14)],
      ['uSaturation', new Uniform(1.08)],
    ]),
  });
  const update = () => {
    tint(shadow, liveMood.skyColor, SHADOW_SHARE);
    tint(highlight, liveMood.keyColor, HIGHLIGHT_SHARE);
  };
  return { effect, update };
}

export function ColorGrade() {
  const grade = useMemo(createGrade, []);
  useEffect(() => () => grade.effect.dispose(), [grade]);
  useFrame(grade.update);
  return <primitive object={grade.effect} dispose={null} />;
}
