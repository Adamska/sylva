'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, Color, IcosahedronGeometry, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRng } from '@/engine/random';
import lightingChunk from '@/shaders/lighting.glsl';
import noiseChunk from '@/shaders/noise.glsl';
import shadowChunk from '@/shaders/shadowCoords.glsl';
import terrainFragment from '@/shaders/terrain.frag';
import terrainVertex from '@/shaders/terrain.vert';
import { useBotanyStore } from '@/store/useBotanyStore';
import { GROUNDS } from '@/types/botany';
import { fitScale, MOUND, moundHeight } from '@/engine/stage';
import { currentLife } from './lifeClock';
import { liveMood } from './liveMood';
import { applyMood, createLightUniforms, snowCover } from './specimenMaterials';
import { studio } from './studioBridge';

const RADIUS = MOUND.radius;
const RINGS = 30;
const SPOKES = 84;
const STONES = 11;
const TAU = Math.PI * 2;

function lift(x: number, z: number): number {
  const reach = Math.min(1, (x * x + z * z) / (RADIUS * RADIUS));
  const swell = Math.sin(x * 23 + 1.3) * Math.cos(z * 19 - 0.7) + 0.5 * Math.sin(x * 41 - z * 37);
  return moundHeight(Math.hypot(x, z)) + 0.011 * swell * (1 - reach);
}

function tag(geometry: BufferGeometry, kind: number): BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  flat.deleteAttribute('uv');
  flat.setAttribute('aKind', new BufferAttribute(new Float32Array(flat.getAttribute('position').count).fill(kind), 1));
  return flat;
}

function createMound(): BufferGeometry {
  const positions = new Float32Array((RINGS * SPOKES + 1) * 3);
  const indices: number[] = [];
  for (let ring = 1; ring <= RINGS; ring++) {
    const radius = RADIUS * (ring / RINGS) ** 0.8;
    for (let spoke = 0; spoke < SPOKES; spoke++) {
      const angle = (spoke / SPOKES) * TAU;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      positions.set([x, lift(x, z), z], (1 + (ring - 1) * SPOKES + spoke) * 3);
      const next = (spoke + 1) % SPOKES;
      const outer = 1 + (ring - 1) * SPOKES;
      if (ring === 1) indices.push(0, outer + next, outer + spoke);
      else indices.push(outer - SPOKES + spoke, outer - SPOKES + next, outer + spoke, outer - SPOKES + next, outer + next, outer + spoke);
    }
  }
  positions[1] = lift(0, 0);
  const mound = new BufferGeometry();
  mound.setAttribute('position', new BufferAttribute(positions, 3));
  mound.setIndex(indices);
  mound.computeVertexNormals();
  return mound;
}

function createStone(rng: () => number): BufferGeometry {
  const stone = mergeVertices(new IcosahedronGeometry(1, 2).deleteAttribute('uv').deleteAttribute('normal'));
  const positions = stone.getAttribute('position');
  const [a, b, c] = [rng() * TAU, rng() * TAU, rng() * TAU];
  for (let vertex = 0; vertex < positions.count; vertex++) {
    const x = positions.getX(vertex);
    const y = positions.getY(vertex);
    const z = positions.getZ(vertex);
    const lump = 1 + 0.2 * Math.sin(x * 2.3 + a) * Math.sin(y * 2.7 + b) + 0.14 * Math.sin(z * 3.9 + c);
    positions.setXYZ(vertex, x * lump, Math.max(-0.4, y * lump), z * lump);
  }
  const size = 0.016 + 0.034 * rng() ** 2;
  const angle = rng() * TAU;
  const reach = RADIUS * (0.34 + 0.54 * rng());
  const x = Math.cos(angle) * reach;
  const z = Math.sin(angle) * reach;
  const squat = 0.5 + 0.3 * rng();
  stone.scale(size * (0.8 + 0.5 * rng()), size * squat, size * (0.8 + 0.5 * rng()));
  stone.rotateY(rng() * TAU);
  stone.translate(x, lift(x, z) + size * squat * 0.22, z);
  stone.computeVertexNormals();
  return stone;
}

function createTerrain(): BufferGeometry {
  const rng = createRng(48271);
  const parts = [tag(createMound(), 0), ...Array.from({ length: STONES }, () => tag(createStone(rng), 1))];
  const merged = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return merged;
}

export function Terrain() {
  const palette = useBotanyStore((state) => state.species.palette);
  const ground = useBotanyStore((state) => GROUNDS.indexOf(state.species.form.ground));

  const assets = useMemo(() => {
    const uniforms = {
      ...createLightUniforms(),
      uLeafDeep: { value: new Color() },
      uLeafBright: { value: new Color() },
      uGround: { value: 0 },
      uTime: { value: 0 },
      uSnow: { value: 0 },
      uTrunkReach: { value: 0.1 },
    };
    const material = new ShaderMaterial({
      name: 'SylvaTerrain',
      uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...uniforms },
      lights: true,
      vertexShader: `${shadowChunk}\n${terrainVertex}`,
      fragmentShader: `${lightingChunk}\n${noiseChunk}\n${terrainFragment}`,
    });
    return { uniforms, material, geometry: createTerrain() };
  }, []);

  useEffect(
    () => () => {
      assets.material.dispose();
      assets.geometry.dispose();
    },
    [assets],
  );
  useEffect(() => {
    assets.uniforms.uLeafDeep.value.set(palette.leafDeep);
    assets.uniforms.uLeafBright.value.set(palette.leafBright);
    assets.uniforms.uGround.value = ground;
  }, [assets, palette, ground]);

  useFrame(({ clock }) => {
    const specimen = studio.specimen;
    assets.uniforms.uSnow.value = snowCover(currentLife().season, useBotanyStore.getState().species.form.ground);
    assets.uniforms.uTime.value = clock.elapsedTime;
    applyMood(assets.uniforms, liveMood);
    if (specimen) assets.uniforms.uTrunkReach.value = specimen.trunkRadius * fitScale(specimen.stats);
  });

  return <mesh geometry={assets.geometry} material={assets.material} castShadow receiveShadow dispose={null} />;
}
