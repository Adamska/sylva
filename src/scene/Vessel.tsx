'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { DoubleSide, LatheGeometry, MeshStandardMaterial, ShaderMaterial, Vector2, type Texture } from 'three';
import { fitScale } from '@/engine/stage';
import glassFragment from '@/shaders/glass.frag';
import glassVertex from '@/shaders/glass.vert';
import type { Vessel as VesselKind } from '@/store/studioSlice';
import { useBotanyStore } from '@/store/useBotanyStore';
import { liveMood } from './liveMood';
import { applyMood, createLightUniforms } from './specimenMaterials';

const TURNS = 96;
const SHELF = { level: -0.105, radius: 1.58 } as const;
const POT_PROFILE = [[0.0, 0.03], [0.37, 0.03], [0.41, 0.06], [0.63, 0.5], [0.69, 0.515], [0.7, 0.565], [0.68, 0.578], [0.635, 0.578], [0.615, 0.55]] as const;
const SAUCER_PROFILE = [[0.0, 0.0], [0.5, 0.0], [0.56, 0.012], [0.58, 0.05], [0.56, 0.055], [0.52, 0.03], [0.0, 0.03]] as const;
const TRAY_PROFILE = [[0.0, 0.0], [0.6, 0.0], [0.72, 0.008], [0.76, 0.08], [0.765, 0.113], [0.74, 0.12], [0.67, 0.11], [0.615, 0.085]] as const;

const lathe = (profile: readonly (readonly [number, number])[], base: number) => new LatheGeometry(profile.map(([radius, height]) => new Vector2(radius, base + height)), TURNS);

function createBell(radius: number, base: number, top: number): LatheGeometry {
  const shoulder = Math.max(base, top - radius * 0.85);
  const points = [new Vector2(radius, base), new Vector2(radius, shoulder)];
  for (let step = 1; step <= 18; step++) {
    const angle = (step / 18) * Math.PI * 0.5;
    points.push(new Vector2(Math.max(0.0001, radius * Math.cos(angle)), shoulder + (top - shoulder) * Math.sin(angle)));
  }
  const knob = Math.min(0.09, radius * 0.08);
  for (let step = 1; step <= 10; step++) {
    const angle = (step / 10) * Math.PI;
    points.push(new Vector2(Math.max(0.0001, knob * Math.sin(angle) * (step < 3 ? 0.6 : 1)), top + knob * (1.1 - Math.cos(angle))));
  }
  return new LatheGeometry(points, TURNS);
}

function Cloche({ floor }: { floor: number }) {
  const stats = useBotanyStore((state) => state.stats);
  const assets = useMemo(() => {
    const uniforms = createLightUniforms();
    const material = new ShaderMaterial({ uniforms, vertexShader: glassVertex, fragmentShader: glassFragment, side: DoubleSide, transparent: true, premultipliedAlpha: true, depthWrite: false });
    return { uniforms, material };
  }, []);
  const bell = useMemo(() => {
    const fit = stats ? fitScale(stats) : 1;
    const reach = Math.max(0.72, Math.ceil(((stats?.spread ?? 1) * fit + 0.2) * 10) / 10);
    const radius = reach <= SHELF.radius ? reach : Math.max(1.9, reach);
    const top = Math.ceil(((stats?.height ?? 3) * fit + 0.3) * 10) / 10;
    return createBell(radius, reach <= SHELF.radius ? (reach <= 0.94 ? -0.035 : reach <= 1.28 ? -0.07 : SHELF.level) : floor, top);
  }, [stats, floor]);

  useEffect(() => () => assets.material.dispose(), [assets]);
  useEffect(() => () => bell.dispose(), [bell]);
  useFrame(() => applyMood(assets.uniforms, liveMood));

  return <mesh geometry={bell} material={assets.material} renderOrder={4} dispose={null} />;
}

export function Vessel({ kind, floor, grain, polish }: { kind: VesselKind; floor: number; grain: Texture; polish: Texture }) {
  const assets = useMemo(
    () => ({
      pot: lathe(POT_PROFILE, floor),
      saucer: lathe(SAUCER_PROFILE, floor),
      tray: lathe(TRAY_PROFILE, SHELF.level),
      clay: new MeshStandardMaterial({ color: '#8f4c30', roughness: 0.86, metalness: 0, envMapIntensity: 0.25 }),
      glaze: new MeshStandardMaterial({ color: '#1c2c3d', roughness: 0.22, metalness: 0, envMapIntensity: 0.9 }),
    }),
    [floor],
  );

  useEffect(() => {
    assets.clay.map = grain;
    assets.glaze.roughnessMap = polish;
    assets.clay.needsUpdate = assets.glaze.needsUpdate = true;
    return () => Object.values(assets).forEach((asset) => asset.dispose());
  }, [assets, grain, polish]);

  if (kind === 'cloche') return <Cloche floor={floor} />;
  if (kind === 'tray') return <mesh geometry={assets.tray} material={assets.glaze} castShadow receiveShadow dispose={null} />;
  if (kind !== 'pot') return null;
  return (
    <>
      <mesh geometry={assets.pot} material={assets.clay} castShadow receiveShadow dispose={null} />
      <mesh geometry={assets.saucer} material={assets.clay} castShadow receiveShadow dispose={null} />
    </>
  );
}
