'use client';

import { useFrame } from '@react-three/fiber';
import { BlendFunction, Effect } from 'postprocessing';
import { useEffect, useMemo } from 'react';
import { FramebufferTexture, LinearFilter, MathUtils, Uniform, Vector2 } from 'three';
import curtainFragment from '@/shaders/curtain.frag';
import { curtain } from './scenery';

const AFTER_COMPOSER = 2;
const PARTING_SECONDS = 0.75;
const size = new Vector2();

function createCurtain() {
  const still = new Uniform<FramebufferTexture | null>(null);
  const veil = new Uniform(0);
  const effect = new Effect('SylvaCurtain', curtainFragment, {
    blendFunction: BlendFunction.SET,
    uniforms: new Map<string, Uniform>([
      ['uStill', still],
      ['uVeil', veil],
    ]),
  });
  return { still, veil, effect, progress: 1 };
}

export function SceneCurtain() {
  const drape = useMemo(createCurtain, []);
  useEffect(
    () => () => {
      drape.effect.dispose();
      drape.still.value?.dispose();
      curtain.phase = 'open';
    },
    [drape],
  );

  useFrame(({ gl }, delta) => {
    if (curtain.phase === 'asked') {
      gl.getDrawingBufferSize(size);
      drape.still.value?.dispose();
      const texture = new FramebufferTexture(size.x, size.y);
      texture.minFilter = texture.magFilter = LinearFilter;
      gl.setRenderTarget(null);
      gl.copyFramebufferToTexture(texture);
      Object.assign(drape, { progress: 0 });
      drape.still.value = texture;
      drape.veil.value = 1;
      curtain.shut();
    } else if (curtain.phase === 'shut') {
      curtain.wait(Math.min(delta, 0.1));
    } else if (curtain.phase === 'parting') {
      drape.progress = Math.min(1, drape.progress + Math.min(delta, 0.05) / PARTING_SECONDS);
      drape.veil.value = 1 - MathUtils.smootherstep(drape.progress, 0, 1);
      if (drape.progress < 1) return;
      drape.still.value?.dispose();
      drape.still.value = null;
      curtain.phase = 'open';
    }
  }, AFTER_COMPOSER);

  return <primitive object={drape.effect} dispose={null} />;
}
