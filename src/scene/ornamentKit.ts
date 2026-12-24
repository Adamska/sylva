import { AdditiveBlending, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils, type BufferGeometry } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import depthFragment from '@/shaders/depth.frag';
import flutterChunk from '@/shaders/flutter.glsl';
import lightingChunk from '@/shaders/lighting.glsl';
import ornamentFragment from '@/shaders/ornament.frag';
import ornamentVertex from '@/shaders/ornament.vert';
import shadowChunk from '@/shaders/shadowCoords.glsl';
import snowPadFragment from '@/shaders/snowPad.frag';
import snowPadVertex from '@/shaders/snowPad.vert';
import trimChunk from '@/shaders/trim.glsl';
import windChunk from '@/shaders/wind.glsl';
import glowFragment from '@/shaders/winter/glow.frag';
import glowVertex from '@/shaders/winter/glow.vert';
import snowChunk from '@/shaders/winter/snow.glsl';
import { findNeighbours, HANG } from './baubleLayout';
import type { Batch } from './ornamentBatch';
import { layOutOrnaments, type OrnamentLayout } from './ornamentLayout';
import { baubleShape, beadShape, cable, lampShape, starShape } from './ornamentShapes';
import { layOutSnow } from './snowPads';
import type { SpecimenUniforms } from './specimenMaterials';
import { AMBIENCE_GROUP, CLOSE_UP, type DisplayedSpecimen } from './studioBridge';
import { bakeTrimVolume, BLANK_TRIM, type TrimVolume } from './trimVolume';
import { hearth, winterUniforms } from './winter/winterUniforms';
import { winterEnv } from './winter/winterSky';

export const LAMP = hearth.lamp;

export interface OrnamentMaterials {
  dress: { value: number };
  surface: ShaderMaterial;
  baubles: ShaderMaterial;
  depth: ShaderMaterial;
  glow: ShaderMaterial;
  snow: ShaderMaterial;
  dispose: () => void;
}

export function createOrnamentMaterials(uniforms: SpecimenUniforms): OrnamentMaterials {
  const dress = { value: 0 };
  const shared = { ...uniforms, uDress: dress, uEnvMap: winterEnv.map, uEnvShare: winterEnv.share };
  const vertexShader = `${shadowChunk}\n${trimChunk}\n${windChunk}\n${ornamentVertex}`;
  const fragmentShader = `${lightingChunk}\n${trimChunk}\n${ornamentFragment}`;
  const lit = () => ({ uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...shared }, lights: true });
  const surface = new ShaderMaterial({ name: 'SylvaOrnament', ...lit(), vertexShader, fragmentShader });
  const baubles = new ShaderMaterial({ name: 'SylvaBauble', ...lit(), defines: { MIRRORED: 1 }, vertexShader, fragmentShader });
  const depth = new ShaderMaterial({ name: 'SylvaOrnamentDepth', uniforms: shared, vertexShader, fragmentShader: depthFragment });
  const glow = new ShaderMaterial({ name: 'SylvaGlow', uniforms: shared, vertexShader: `${trimChunk}\n${windChunk}\n${glowVertex}`, fragmentShader: glowFragment, transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true });
  const snow = new ShaderMaterial({
    name: 'SylvaSnowPad',
    alphaToCoverage: true,
    uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...shared, uSnowTile: winterUniforms.uSnowTile, uHearth: winterUniforms.uHearth },
    lights: true,
    vertexShader: `${shadowChunk}\n${trimChunk}\n${windChunk}\n${flutterChunk}\n${snowPadVertex}`,
    fragmentShader: `${lightingChunk}\n${trimChunk}\n${snowChunk}\n${snowPadFragment}`,
  });
  return { dress, surface, baubles, depth, glow, snow, dispose: () => [surface, baubles, depth, glow, snow].forEach((material) => material.dispose()) };
}

function instanced(shape: BufferGeometry, batch: Batch): InstancedBufferGeometry {
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(shape.getIndex());
  for (const name of ['position', 'normal', 'aPart']) geometry.setAttribute(name, shape.getAttribute(name));
  geometry.setAttribute('aAnchor', new InstancedBufferAttribute(batch.anchor, 3));
  geometry.setAttribute('aTraits', new InstancedBufferAttribute(batch.traits, 4));
  geometry.setAttribute('aTint', new InstancedBufferAttribute(batch.tint, 3));
  geometry.setAttribute('aLook', new InstancedBufferAttribute(batch.look, 2));
  geometry.instanceCount = batch.count;
  return geometry;
}

function mirroring(shape: BufferGeometry, batch: Batch): InstancedBufferGeometry {
  const geometry = instanced(shape, batch);
  const { first, firstTint, second, secondTint } = findNeighbours(batch);
  geometry.setAttribute('aFirst', new InstancedBufferAttribute(first, 4));
  geometry.setAttribute('aFirstTint', new InstancedBufferAttribute(firstTint, 3));
  geometry.setAttribute('aSecond', new InstancedBufferAttribute(second, 4));
  geometry.setAttribute('aSecondTint', new InstancedBufferAttribute(secondTint, 3));
  return geometry;
}

function halos({ lamps, star }: OrnamentLayout): InstancedBufferGeometry {
  const total = lamps.count + 1;
  const anchor = new Float32Array(total * 3);
  const traits = new Float32Array(total * 4);
  const power = new Float32Array(total * 2).fill(1);
  anchor.set(lamps.anchor.subarray(0, lamps.count * 3));
  traits.set(lamps.traits.subarray(0, lamps.count * 4));
  anchor.set(star.anchor, lamps.count * 3);
  traits.set(star.traits, lamps.count * 4);
  for (let item = 0; item < lamps.count; item++) power.set([0, lamps.look[item * 2 + 1]], item * 2);
  const card = new PlaneGeometry(2, 2);
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(card.getIndex());
  geometry.setAttribute('position', card.getAttribute('position'));
  geometry.setAttribute('aAnchor', new InstancedBufferAttribute(anchor, 3));
  geometry.setAttribute('aTraits', new InstancedBufferAttribute(traits, 4));
  geometry.setAttribute('aStar', new InstancedBufferAttribute(power, 2));
  geometry.instanceCount = total;
  return geometry;
}

export interface Ornaments {
  group: Group;
  volume: TrimVolume;
  dispose: () => void;
}

export function buildOrnaments(specimen: DisplayedSpecimen, materials: OrnamentMaterials): Ornaments | null {
  const layout = layOutOrnaments(specimen);
  if (!layout) return null;
  const volume = bakeTrimVolume(specimen, layout, HANG);
  const shapes = [baubleShape(24), lampShape(), beadShape(8), starShape()].map((shape) => mergeVertices(shape));
  const parts = [
    { geometry: mirroring(shapes[0], layout.baubles), material: materials.baubles, casts: true },
    { geometry: instanced(shapes[1], layout.lamps), material: materials.surface, casts: false },
    { geometry: instanced(shapes[2], layout.beads), material: materials.surface, casts: false, slight: true },
    { geometry: instanced(shapes[3], layout.star), material: materials.surface, casts: true },
    { geometry: cable(layout.wire), material: materials.surface, casts: false, slight: true },
    { geometry: layOutSnow(specimen), material: materials.snow, casts: false, slight: true },
  ];
  const group = new Group();
  for (const { geometry, material, casts, slight } of parts) {
    const mesh = new Mesh(geometry, material);
    if (casts) mesh.customDepthMaterial = materials.depth;
    if (slight) mesh.name = CLOSE_UP;
    mesh.castShadow = casts;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  }
  const aura = new Mesh(halos(layout), materials.glow);
  aura.name = AMBIENCE_GROUP;
  aura.frustumCulled = false;
  aura.renderOrder = 6;
  group.add(aura);
  return {
    group,
    volume,
    dispose: () => {
      volume.texture.dispose();
      [...shapes, ...parts.map((part) => part.geometry), aura.geometry].forEach((geometry) => geometry.dispose());
    },
  };
}

export function lightOrnaments(uniforms: SpecimenUniforms, dressing: Ornaments | null, scale: number, lit: number, laden: number): void {
  uniforms.uLamp.value.copy(LAMP).multiplyScalar(dressing ? lit : 0);
  uniforms.uTrimmed.value = dressing ? 1 : 0;
  uniforms.uLaden.value = dressing ? laden : 0;
  uniforms.uTrimMap.value = dressing?.volume.texture ?? BLANK_TRIM;
  if (!dressing) return;
  const { base, span } = dressing.volume;
  uniforms.uTrimBase.value.copy(base).multiplyScalar(scale);
  uniforms.uTrimScale.value.set(1, 1, 1).divide(span).divideScalar(scale);
}
