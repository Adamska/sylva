import { BufferAttribute, BufferGeometry, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, ShaderMaterial, UniformsLib, UniformsUtils, Vector3, type Camera } from 'three';
import { createRng } from '@/engine/random';
import { FLOWER_PROFILES } from '@/engine/flowerProfiles';
import { isWoody } from '@/types/botany';
import flutterChunk from '@/shaders/flutter.glsl';
import lightingChunk from '@/shaders/lighting.glsl';
import shadowChunk from '@/shaders/shadowCoords.glsl';
import stamenFragment from '@/shaders/stamen.frag';
import stamenVertex from '@/shaders/stamen.vert';
import trimChunk from '@/shaders/trim.glsl';
import windChunk from '@/shaders/wind.glsl';
import type { SpecimenUniforms } from './specimenMaterials';
import { CLOSE_UP, type DisplayedSpecimen } from './studioBridge';

const CAPACITY = 700;
const FILAMENTS = 17;
const REACH = 6.4;
const PETAL_SHARE = 0.46;
const STRIDE = 12;

function createTuft(): BufferGeometry {
  const rng = createRng(911);
  const position: number[] = [];
  const mark: number[] = [];
  const index: number[] = [];
  const ring = (cx: number, cy: number, cz: number, radius: number, tone: number) => {
    const base = position.length / 3;
    for (let corner = 0; corner < 3; corner++) {
      const angle = (corner / 3) * Math.PI * 2;
      position.push(cx + Math.cos(angle) * radius, cy, cz + Math.sin(angle) * radius);
      mark.push(tone, Math.cos(angle));
    }
    return base;
  };
  const join = (a: number, b: number) => {
    for (let corner = 0; corner < 3; corner++) {
      const next = (corner + 1) % 3;
      index.push(a + corner, b + corner, a + next, a + next, b + corner, b + next);
    }
  };
  for (let filament = 0; filament < FILAMENTS; filament++) {
    const pistil = filament === 0;
    const angle = filament * 2.39996;
    const splay = pistil ? 0 : 0.24 + 0.42 * rng();
    const tall = pistil ? 0.58 : 0.42 + 0.24 * rng();
    const at = (t: number) => [Math.cos(angle) * splay * tall * t ** 1.3, tall * t, Math.sin(angle) * splay * tall * t ** 1.3] as const;
    const rings = [0, 0.5, 1].map((t) => ring(...at(t), 0.011 * (1.2 - 0.5 * t), pistil ? 0.2 : t * 0.5));
    join(rings[0], rings[1]);
    join(rings[1], rings[2]);
    const [x, y, z] = at(1);
    const [low, mid, high] = [ring(x, y - 0.012, z, 0.008, 1), ring(x, y + 0.016, z, pistil ? 0.022 : 0.034, pistil ? 0.8 : 1), ring(x, y + 0.05, z, 0.008, 1)];
    join(low, mid);
    join(mid, high);
  }
  const tuft = new BufferGeometry();
  tuft.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  tuft.setAttribute('aMark', new BufferAttribute(new Float32Array(mark), 2));
  tuft.setIndex(index);
  return tuft;
}

function readFlowers({ foliage, form }: DisplayedSpecimen): Float32Array {
  const heads: number[] = [];
  if (form.organShape !== 'blossom' && form.organShape !== 'bell') return new Float32Array();
  const [position, uv, anchor, axis, phase, flex, shade, organ, cut, limb] = ['position', 'uv', 'aAnchor', 'aAxis', 'aPhase', 'aBranchFactor', 'aShade', 'aOrgan', 'aCut', 'aLimb'].map((name) => foliage.getAttribute(name));
  let last = -1;
  for (let vertex = 0; vertex < position.count; vertex++) {
    if (organ.getX(vertex) !== 1 || cut.getX(vertex) > 8.5 || uv.getY(vertex) !== 0 || Math.abs(uv.getX(vertex) - 0.5) > 0.01 || phase.getX(vertex) === last) continue;
    last = phase.getX(vertex);
    heads.push(anchor.getX(vertex), anchor.getY(vertex), anchor.getZ(vertex), last, axis.getX(vertex), axis.getY(vertex), axis.getZ(vertex), Math.max(0, limb.getX(vertex)) + flex.getX(vertex) * 0.999);
    heads.push(position.getX(vertex), position.getY(vertex), position.getZ(vertex), shade.getX(vertex));
  }
  return new Float32Array(heads);
}

export function createCloseStamens(uniforms: SpecimenUniforms) {
  const tuft = createTuft();
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(tuft.getIndex());
  for (const name of Object.keys(tuft.attributes)) geometry.setAttribute(name, tuft.getAttribute(name));
  const slots = ['aRoot', 'aPole', 'aSeat'].map((name) => {
    const slot = new InstancedBufferAttribute(new Float32Array(CAPACITY * 4), 4).setUsage(DynamicDrawUsage);
    geometry.setAttribute(name, slot);
    return slot;
  });
  geometry.instanceCount = 0;
  const size = { value: 0.1 };
  const material = new ShaderMaterial({
    name: 'SylvaStamens',
    uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...uniforms, uTuft: size },
    lights: true,
    vertexShader: `${shadowChunk}\n${trimChunk}\n${windChunk}\n${flutterChunk}\n${stamenVertex}`,
    fragmentShader: `${lightingChunk}\n${stamenFragment}`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = CLOSE_UP;
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.receiveShadow = true;

  const [view, last, site, eye] = [new Matrix4(), new Matrix4(), new Vector3(), new Vector3()];
  let source: DisplayedSpecimen | null = null;
  let heads: Float32Array = new Float32Array();

  return {
    mesh,
    track: (specimen: DisplayedSpecimen | null, camera: Camera, scale: number, active: boolean) => {
      if (specimen !== source) {
        source = specimen;
        heads = specimen && active ? readFlowers(specimen) : new Float32Array();
        size.value = specimen ? specimen.form.organSize * (isWoody(specimen.form) ? PETAL_SHARE : 1) : 0.1;
        last.identity();
      }
      mesh.visible = active && heads.length > 0;
      if (!mesh.visible) return;
      camera.updateMatrixWorld();
      view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      if (view.equals(last)) return;
      last.copy(view);
      camera.getWorldPosition(eye);
      const near: { head: number; distance: number }[] = [];
      for (let head = 0; head < heads.length; head += STRIDE) {
        const distance = site.set(heads[head + 8], heads[head + 9], heads[head + 10]).multiplyScalar(scale).distanceTo(eye);
        if (distance > REACH) continue;
        site.applyMatrix4(view);
        if (Math.abs(site.x) < 1.1 && Math.abs(site.y) < 1.1 && site.z < 1) near.push({ head, distance });
      }
      if (near.length > CAPACITY) near.sort((a, b) => a.distance - b.distance).length = CAPACITY;
      near.forEach(({ head }, item) => slots.forEach((slot, part) => slot.array.set(heads.subarray(head + part * 4, head + part * 4 + 4), item * 4)));
      geometry.instanceCount = near.length;
      for (const slot of slots) slot.needsUpdate = true;
      mesh.visible = near.length > 0;
    },
    dispose: () => {
      geometry.dispose();
      tuft.dispose();
      material.dispose();
    },
  };
}
