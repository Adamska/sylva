import { BufferAttribute, BufferGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HANG } from './baubleLayout';
import type { Batch } from './ornamentBatch';

const STAR_POINTS = 5;
const STAR_WAIST = 0.42;
const STAR_DEPTH = 0.36;
const STAR_LIFT = 0.82;
const WIRE_SIDES = 4;

function part(geometry: BufferGeometry, fitting: number): BufferGeometry {
  const plain = geometry.index ? geometry.toNonIndexed() : geometry;
  plain.deleteAttribute('uv');
  plain.setAttribute('aPart', new BufferAttribute(new Float32Array(plain.getAttribute('position').count).fill(fitting), 1));
  return plain;
}

export function baubleShape(sides = 30): BufferGeometry {
  const body = part(new SphereGeometry(1, sides, Math.round(sides * 0.54)).translate(0, -HANG - 1, 0), 0);
  const cap = part(new CylinderGeometry(0.2, 0.24, 0.2, Math.round(sides * 0.4)).translate(0, -HANG - 0.02, 0), 1);
  const loop = part(new TorusGeometry(0.1, 0.024, 4, Math.round(sides * 0.36)).translate(0, -HANG + 0.16, 0), 1);
  const thread = part(new CylinderGeometry(0.02, 0.02, HANG - 0.22, 4, 1, true).translate(0, -(HANG - 0.22) / 2, 0), 1);
  const hook = part(new TorusGeometry(0.11, 0.022, 4, Math.round(sides * 0.3), Math.PI * 1.4).rotateZ(-0.5).translate(0, 0.07, 0), 1);
  return mergeGeometries([body, cap, loop, thread, hook]);
}

export const beadShape = (sides = 13): BufferGeometry => part(new SphereGeometry(1, sides, Math.round(sides * 0.67)), 0);

export function lampShape(sides = 7): BufferGeometry {
  const profile = [[0, 2.6], [0.42, 2.3], [0.74, 1.6], [0.8, 0.8], [0.6, 0]].map(([radius, height]) => new Vector2(radius, height)).reverse();
  const glass = part(new LatheGeometry(profile, sides), 0);
  const socket = part(new CylinderGeometry(0.66, 0.5, 1.1, sides, 1, true).translate(0, -0.45, 0), 1);
  return mergeGeometries([glass, socket]);
}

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
