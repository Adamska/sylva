import { DynamicDrawUsage, Frustum, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, ShaderMaterial, UniformsLib, UniformsUtils, Vector3, type Camera } from 'three';
import needleFragment from '@/shaders/needle.frag';
import needleVertex from '@/shaders/needle.vert';
import flutterChunk from '@/shaders/flutter.glsl';
import lightingChunk from '@/shaders/lighting.glsl';
import noiseChunk from '@/shaders/noise.glsl';
import shadowChunk from '@/shaders/shadowCoords.glsl';
import trimChunk from '@/shaders/trim.glsl';
import windChunk from '@/shaders/wind.glsl';
import { createSprayShape } from './needleShape';
import type { SpecimenUniforms } from './specimenMaterials';
import { CLOSE_UP, type DisplayedSpecimen } from './studioBridge';

const SPRAY_VERTICES = 6;
const CAPACITY = 1500;
const REACH = 7.6;
const BINS = 96;
const MARGIN = 0.35;
const STILL = 1e-6;

interface Sprays {
  count: number;
  anchor: Float32Array;
  along: Float32Array;
  side: Float32Array;
  traits: Float32Array;
}

function readSprays({ foliage }: DisplayedSpecimen): Sprays {
  const [position, anchors, normal, phase, flex, shade, rule] = ['position', 'aAnchor', 'normal', 'aPhase', 'aBranchFactor', 'aShade', 'aRule'].map((name) => foliage.getAttribute(name));
  const count = Math.floor(anchors.count / SPRAY_VERTICES);
  const sprays: Sprays = { count, anchor: new Float32Array(count * 3), along: new Float32Array(count * 4), side: new Float32Array(count * 4), traits: new Float32Array(count * 4) };
  const [root, tip, left, right, up] = Array.from({ length: 5 }, () => new Vector3());
  for (let spray = 0; spray < count; spray++) {
    const vertex = spray * SPRAY_VERTICES;
    root.fromBufferAttribute(anchors, vertex);
    tip.fromBufferAttribute(position, vertex + 4).sub(root);
    left.fromBufferAttribute(position, vertex + 3);
    right.fromBufferAttribute(position, vertex + 5).sub(left);
    up.fromBufferAttribute(normal, vertex + 1);
    const length = tip.length();
    const facing = up.y < 0 ? -1 : 1;
    sprays.anchor.set([root.x, root.y, root.z], spray * 3);
    sprays.along.set([tip.x / length, tip.y / length, tip.z / length, length], spray * 4);
    right.normalize().multiplyScalar(facing);
    sprays.side.set([right.x, right.y, right.z, rule.getX(vertex)], spray * 4);
    sprays.traits.set([phase.getX(vertex), flex.getX(vertex), shade.getX(vertex), facing], spray * 4);
  }
  return sprays;
}

export interface CloseNeedles {
  mesh: Mesh;
  dispose: () => void;
  track: (specimen: DisplayedSpecimen | null, camera: Camera, scale: number, active: boolean) => void;
}

export function createCloseNeedles(uniforms: SpecimenUniforms): CloseNeedles {
  const shape = createSprayShape();
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(shape.getIndex());
  for (const name of Object.keys(shape.attributes)) geometry.setAttribute(name, shape.getAttribute(name));
  const slots = { aAnchor: new InstancedBufferAttribute(new Float32Array(CAPACITY * 3), 3), aAlong: new InstancedBufferAttribute(new Float32Array(CAPACITY * 4), 4), aSide: new InstancedBufferAttribute(new Float32Array(CAPACITY * 4), 4), aTraits: new InstancedBufferAttribute(new Float32Array(CAPACITY * 4), 4) };
  for (const [name, slot] of Object.entries(slots)) geometry.setAttribute(name, slot.setUsage(DynamicDrawUsage));
  geometry.instanceCount = 0;
  const material = new ShaderMaterial({
    name: 'SylvaNeedles',
    uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...uniforms },
    lights: true,
    vertexShader: `${shadowChunk}\n${trimChunk}\n${windChunk}\n${flutterChunk}\n${needleVertex}`,
    fragmentShader: `${lightingChunk}\n${trimChunk}\n${noiseChunk}\n${needleFragment}`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = CLOSE_UP;
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;

  const view = new Matrix4();
  const last = new Matrix4();
  const frustum = new Frustum();
  const site = new Vector3();
  const eye = new Vector3();
  const tally = new Uint32Array(BINS);
  let sprays: Sprays | null = null;
  let source: DisplayedSpecimen | null = null;
  let distances = new Float32Array(0);

  const select = (camera: Camera, scale: number) => {
    if (!sprays) return;
    const { anchor, count } = sprays;
    frustum.setFromProjectionMatrix(view);
    camera.getWorldPosition(eye);
    const planes = frustum.planes;
    const flatEye = Math.hypot(eye.x, eye.z) || 1;
    tally.fill(0);
    for (let spray = 0; spray < count; spray++) {
      site.fromArray(anchor, spray * 3).multiplyScalar(scale);
      const distance = site.distanceTo(eye);
      distances[spray] = Infinity;
      if (distance >= REACH || site.x * (eye.x - site.x) + site.z * (eye.z - site.z) < -0.2 * Math.hypot(site.x, site.z) * flatEye) continue;
      if (planes.some((plane) => plane.distanceToPoint(site) < -MARGIN)) continue;
      distances[spray] = distance;
      tally[Math.floor((distance / REACH) * BINS)]++;
    }
    let bin = 0;
    for (let total = 0; bin < BINS && total + tally[bin] <= CAPACITY; bin++) total += tally[bin];
    const reach = (bin / BINS) * REACH;
    let used = 0;
    for (let spray = 0; spray < count && used < CAPACITY; spray++) {
      if (distances[spray] >= reach) continue;
      slots.aAnchor.array.set(anchor.subarray(spray * 3, spray * 3 + 3), used * 3);
      slots.aAlong.array.set(sprays.along.subarray(spray * 4, spray * 4 + 4), used * 4);
      slots.aSide.array.set(sprays.side.subarray(spray * 4, spray * 4 + 4), used * 4);
      slots.aTraits.array.set(sprays.traits.subarray(spray * 4, spray * 4 + 4), used * 4);
      used++;
    }
    geometry.instanceCount = used;
    for (const slot of Object.values(slots)) {
      slot.clearUpdateRanges();
      slot.addUpdateRange(0, used * slot.itemSize);
      slot.needsUpdate = used > 0;
    }
    uniforms.uNear.value = used > 0 ? reach : 0;
    uniforms.uNearEye.value.copy(eye);
  };

  return {
    mesh,
    track: (specimen, camera, scale, active) => {
      if (specimen !== source) {
        source = specimen;
        sprays = null;
      }
      if (specimen && active && !sprays) {
        sprays = readSprays(specimen);
        distances = new Float32Array(sprays.count);
        last.identity();
      }
      mesh.visible = active && sprays !== null;
      if (!mesh.visible) {
        uniforms.uNear.value = 0;
        return;
      }
      camera.updateMatrixWorld();
      view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      if (view.elements.every((value, index) => Math.abs(value - last.elements[index]) < STILL)) return;
      last.copy(view);
      select(camera, scale);
    },
    dispose: () => {
      uniforms.uNear.value = 0;
      geometry.dispose();
      shape.dispose();
      material.dispose();
    },
  };
}

