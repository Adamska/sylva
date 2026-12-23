import { AdditiveBlending, BufferAttribute, BufferGeometry, CylinderGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, TorusGeometry, UniformsLib, UniformsUtils, Vector3 } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import depthFragment from '@/shaders/depth.frag';
import lightingChunk from '@/shaders/lighting.glsl';
import ornamentFragment from '@/shaders/ornament.frag';
import ornamentVertex from '@/shaders/ornament.vert';
import shadowChunk from '@/shaders/shadowCoords.glsl';
import windChunk from '@/shaders/wind.glsl';
import glowFragment from '@/shaders/winter/glow.frag';
import glowVertex from '@/shaders/winter/glow.vert';
import { FINISH, layOutOrnaments, type Batch, type OrnamentLayout } from './ornamentLayout';
import type { SpecimenUniforms } from './specimenMaterials';
import { AMBIENCE_GROUP, type DisplayedSpecimen } from './studioBridge';
import { hearth } from './winter/winterUniforms';
import { winterEnv } from './winter/winterSky';

const HANG = 0.5;
const STAR_POINTS = 5;
const STAR_WAIST = 0.42;
const STAR_DEPTH = 0.36;
const STAR_LIFT = 0.82;
const WIRE_SIDES = 4;
const GLOW_REACH = 0.05;
export const LAMP = hearth.lamp;

export interface OrnamentMaterials {
  dress: { value: number };
  surface: ShaderMaterial;
  depth: ShaderMaterial;
  glow: ShaderMaterial;
  dispose: () => void;
}

export function createOrnamentMaterials(uniforms: SpecimenUniforms): OrnamentMaterials {
  const dress = { value: 0 };
  const shared = { ...uniforms, uDress: dress, uEnvMap: winterEnv.map, uEnvShare: winterEnv.share };
  const vertexShader = `${shadowChunk}\n${windChunk}\n${ornamentVertex}`;
  const surface = new ShaderMaterial({ name: 'SylvaOrnament', uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...shared }, lights: true, vertexShader, fragmentShader: `${lightingChunk}\n${ornamentFragment}` });
  const depth = new ShaderMaterial({ name: 'SylvaOrnamentDepth', uniforms: shared, vertexShader, fragmentShader: depthFragment });
  const glow = new ShaderMaterial({ name: 'SylvaGlow', uniforms: shared, vertexShader: `${windChunk}\n${glowVertex}`, fragmentShader: glowFragment, transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true });
  return { dress, surface, depth, glow, dispose: () => [surface, depth, glow].forEach((material) => material.dispose()) };
}

function part(geometry: BufferGeometry, fitting: number): BufferGeometry {
  const plain = geometry.index ? geometry.toNonIndexed() : geometry;
  plain.deleteAttribute('uv');
  plain.setAttribute('aPart', new BufferAttribute(new Float32Array(plain.getAttribute('position').count).fill(fitting), 1));
  return plain;
}

export function baubleShape(sides = 30): BufferGeometry {
  const body = part(new SphereGeometry(1, sides, Math.round(sides * 0.67)).translate(0, -HANG - 1, 0), 0);
  const cap = part(new CylinderGeometry(0.2, 0.24, 0.2, Math.round(sides * 0.47)).translate(0, -HANG - 0.02, 0), 1);
  const loop = part(new TorusGeometry(0.1, 0.024, 6, Math.round(sides * 0.47)).translate(0, -HANG + 0.16, 0), 1);
  const thread = part(new CylinderGeometry(0.012, 0.012, HANG - 0.26, 5).translate(0, -(HANG - 0.26) / 2, 0), 1);
  return mergeGeometries([body, cap, loop, thread]);
}

export const beadShape = (sides = 9): BufferGeometry => part(new SphereGeometry(1, sides, Math.round(sides * 0.67)), 0);

export function starShape(): BufferGeometry {
  const rim = Array.from({ length: STAR_POINTS * 2 }, (_, index) => {
    const angle = (index / (STAR_POINTS * 2)) * Math.PI * 2;
    const reach = index % 2 ? STAR_WAIST : 1;
    return new Vector3(Math.sin(angle) * reach, STAR_LIFT + Math.cos(angle) * reach, 0);
  });
  const faces: Vector3[] = [];
  rim.forEach((corner, index) => {
    const next = rim[(index + 1) % rim.length];
    faces.push(corner, next, new Vector3(0, STAR_LIFT, -STAR_DEPTH), next, corner, new Vector3(0, STAR_LIFT, STAR_DEPTH));
  });
  const facets = new BufferGeometry().setFromPoints(faces);
  facets.computeVertexNormals();
  const socket = new CylinderGeometry(0.05, 0.11, STAR_LIFT - STAR_WAIST + 0.1, 10).translate(0, (STAR_LIFT - STAR_WAIST + 0.1) / 2 - 0.08, 0);
  return mergeGeometries([part(facets, 0), part(socket, 1)]);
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

export function cable(path: Batch): BufferGeometry {
  const rings = path.count;
  const total = rings * WIRE_SIDES;
  const position = new Float32Array(total * 3);
  const arrays = { aAnchor: new Float32Array(total * 3), aTraits: new Float32Array(total * 4), aTint: new Float32Array(total * 3), aLook: new Float32Array(total * 2) };
  const index: number[] = [];
  for (let ring = 0; ring < rings; ring++) {
    const reach = Math.hypot(path.anchor[ring * 3], path.anchor[ring * 3 + 2]) || 1;
    const outward = [path.anchor[ring * 3] / reach, path.anchor[ring * 3 + 2] / reach];
    for (let side = 0; side < WIRE_SIDES; side++) {
      const vertex = ring * WIRE_SIDES + side;
      const angle = (side / WIRE_SIDES) * Math.PI * 2;
      position.set([Math.cos(angle) * outward[0], Math.sin(angle), Math.cos(angle) * outward[1]], vertex * 3);
      arrays.aAnchor.set(path.anchor.subarray(ring * 3, ring * 3 + 3), vertex * 3);
      arrays.aTraits.set(path.traits.subarray(ring * 4, ring * 4 + 4), vertex * 4);
      arrays.aTint.set(path.tint.subarray(ring * 3, ring * 3 + 3), vertex * 3);
      arrays.aLook.set(path.look.subarray(ring * 2, ring * 2 + 2), vertex * 2);
      const next = ring * WIRE_SIDES + ((side + 1) % WIRE_SIDES);
      if (ring < rings - 1) index.push(vertex, next, vertex + WIRE_SIDES, next, next + WIRE_SIDES, vertex + WIRE_SIDES);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(position.slice(), 3));
  geometry.setAttribute('aPart', new BufferAttribute(new Float32Array(total), 1));
  geometry.setAttribute('aAnchor', new BufferAttribute(arrays.aAnchor, 3));
  geometry.setAttribute('aTraits', new BufferAttribute(arrays.aTraits, 4));
  geometry.setAttribute('aTint', new BufferAttribute(arrays.aTint, 3));
  geometry.setAttribute('aLook', new BufferAttribute(arrays.aLook, 2));
  geometry.setIndex(index);
  return geometry;
}

function halos({ small, star }: OrnamentLayout): InstancedBufferGeometry {
  const lamps = Array.from({ length: small.count }, (_, item) => item).filter((item) => small.look[item * 2] === FINISH.bulb);
  const anchor = new Float32Array((lamps.length + 1) * 3);
  const traits = new Float32Array((lamps.length + 1) * 4);
  const crown = new Float32Array(lamps.length + 1);
  lamps.forEach((item, slot) => {
    anchor.set(small.anchor.subarray(item * 3, item * 3 + 3), slot * 3);
    traits.set(small.traits.subarray(item * 4, item * 4 + 4), slot * 4);
  });
  anchor.set(star.anchor, lamps.length * 3);
  traits.set(star.traits, lamps.length * 4);
  crown[lamps.length] = 1;
  const card = new PlaneGeometry(2, 2);
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(card.getIndex());
  geometry.setAttribute('position', card.getAttribute('position'));
  geometry.setAttribute('aAnchor', new InstancedBufferAttribute(anchor, 3));
  geometry.setAttribute('aTraits', new InstancedBufferAttribute(traits, 4));
  geometry.setAttribute('aStar', new InstancedBufferAttribute(crown, 1));
  geometry.instanceCount = lamps.length + 1;
  return geometry;
}

export interface Ornaments {
  group: Group;
  coil: readonly [start: number, rise: number, phase: number, reach: number];
  dispose: () => void;
}

export function buildOrnaments(specimen: DisplayedSpecimen, materials: OrnamentMaterials): Ornaments | null {
  const layout = layOutOrnaments(specimen);
  if (!layout) return null;
  const shapes = [baubleShape(26), beadShape(), starShape()].map((shape) => mergeVertices(shape));
  const geometries = [instanced(shapes[0], layout.baubles), instanced(shapes[1], layout.small), instanced(shapes[2], layout.star), cable(layout.wire)];
  const group = new Group();
  geometries.forEach((geometry, index) => {
    const mesh = new Mesh(geometry, materials.surface);
    mesh.customDepthMaterial = materials.depth;
    mesh.castShadow = index !== 1 && index !== 3;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  });
  const aura = new Mesh(halos(layout), materials.glow);
  aura.name = AMBIENCE_GROUP;
  aura.frustumCulled = false;
  aura.renderOrder = 6;
  group.add(aura);
  return { group, coil: [...layout.coil, specimen.stats.height * GLOW_REACH], dispose: () => [...shapes, ...geometries, aura.geometry].forEach((geometry) => geometry.dispose()) };
}

export function lightOrnaments(uniforms: SpecimenUniforms, dressing: Ornaments | null, scale: number, lit: number): void {
  uniforms.uLamp.value.copy(LAMP).multiplyScalar(dressing ? lit : 0);
  if (!dressing) return;
  const [start, rise, phase, reach] = dressing.coil;
  uniforms.uCoil.value.set(start * scale, rise * scale, phase, reach * scale);
}
