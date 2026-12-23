import { BufferAttribute, BufferGeometry, Color, Matrix4, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hillHeight } from './snowHill';

type Triple = readonly [number, number, number];
interface Gift {
  x: number;
  z: number;
  size: Triple;
  spin: number;
  paper: string;
  trim: string;
  motif: number;
}

const PLAIN = 0;
const STRIPES = 1;
const DOTS = 2;
const FLAKES = 3;
const RIBBON = 4;
const LOOP_STEPS = 18;
const RUBY = '#7a0a17';
const GOLD = '#d09a3a';
const PINE = '#0d3b2a';
const IVORY = '#e9e0cf';
const NIGHT = '#14264a';

const place = (angleDeg: number, reach: number, size: Triple, spin: number, paper: string, trim: string, motif: number): Gift => {
  const angle = (angleDeg * Math.PI) / 180;
  return { x: Math.cos(angle) * reach, z: Math.sin(angle) * reach, size, spin, paper, trim, motif };
};

export const GIFTS: readonly Gift[] = [
  place(64, 1.02, [0.5, 0.36, 0.42], 0.3, RUBY, GOLD, PLAIN),
  place(38, 1.16, [0.32, 0.25, 0.32], -0.5, IVORY, RUBY, STRIPES),
  place(88, 1.20, [0.27, 0.2, 0.36], 0.9, PINE, GOLD, FLAKES),
  place(14, 1.00, [0.42, 0.46, 0.4], 0.15, NIGHT, IVORY, FLAKES),
  place(112, 0.98, [0.44, 0.28, 0.44], -0.25, GOLD, RUBY, PLAIN),
  place(140, 1.12, [0.28, 0.34, 0.28], 0.6, RUBY, IVORY, DOTS),
  place(176, 1.02, [0.48, 0.24, 0.36], 0.1, IVORY, GOLD, FLAKES),
  place(214, 1.10, [0.36, 0.4, 0.36], -0.4, PINE, RUBY, STRIPES),
  place(252, 1.04, [0.46, 0.3, 0.38], 0.5, RUBY, GOLD, FLAKES),
  place(290, 1.12, [0.34, 0.24, 0.34], -0.2, NIGHT, GOLD, DOTS),
  place(328, 1.06, [0.42, 0.34, 0.4], 0.35, GOLD, PINE, PLAIN),
];

function dress(geometry: BufferGeometry, gift: Gift, motif: number): BufferGeometry {
  const plain = geometry.index ? geometry.toNonIndexed() : geometry;
  const position = plain.getAttribute('position');
  const normal = plain.getAttribute('normal');
  const paper = new Color(gift.paper).toArray();
  const trim = new Color(gift.trim).toArray();
  const papers = new Float32Array(position.count * 3);
  const trims = new Float32Array(position.count * 3);
  const local = new Float32Array(position.count * 4);
  for (let vertex = 0; vertex < position.count; vertex++) {
    const [x, y, z] = [position.getX(vertex), position.getY(vertex), position.getZ(vertex)];
    const [nx, ny, nz] = [Math.abs(normal.getX(vertex)), Math.abs(normal.getY(vertex)), Math.abs(normal.getZ(vertex))];
    const flat = nx > ny && nx > nz ? [z, y, 1] : ny > nz ? [x, z, 2] : [x, y, 3];
    papers.set(paper, vertex * 3);
    trims.set(trim, vertex * 3);
    local.set([...flat, motif], vertex * 4);
  }
  plain.setAttribute('aPaper', new BufferAttribute(papers, 3));
  plain.setAttribute('aTrim', new BufferAttribute(trims, 3));
  plain.setAttribute('aLocal', new BufferAttribute(local, 4));
  return plain;
}

function strap(path: readonly Vector3[], across: Vector3, width: number): BufferGeometry {
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  path.forEach((point, step) => {
    const along = step / (path.length - 1);
    const half = (width / 2) * (0.62 + 0.38 * Math.sin(Math.PI * along));
    position.push(point.x - across.x * half, point.y - across.y * half, point.z - across.z * half, point.x + across.x * half, point.y + across.y * half, point.z + across.z * half);
    uv.push(0, along, 1, along);
    if (step > 0) index.push(step * 2 - 2, step * 2 - 1, step * 2, step * 2 - 1, step * 2 + 1, step * 2);
  });
  const band = new BufferGeometry();
  band.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  band.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  band.setIndex(index);
  band.computeVertexNormals();
  return band;
}

function bow(top: number, girth: number, width: number): BufferGeometry[] {
  const loops = [0, 1, 2, 3, 4, 5].map((petal) => {
    const tier = petal % 2;
    const angle = petal * (Math.PI / 3) + tier * 0.22;
    const outward = new Vector3(Math.cos(angle), 0, Math.sin(angle));
    const path = Array.from({ length: LOOP_STEPS + 1 }, (_, step) => {
      const turn = (step / LOOP_STEPS) * Math.PI * 2;
      const reach = girth * (1 - 0.18 * tier) * 0.5 * (1 - Math.cos(turn));
      const rise = 0.3 + 0.32 * tier;
      return outward.clone().multiplyScalar(reach).setY(top + 0.006 + 0.008 * tier + girth * rise * Math.sin(turn / 2) ** 2 + girth * 0.26 * Math.sin(turn) * (turn < Math.PI ? 1 : 0.4));
    });
    return strap(path, new Vector3(-outward.z, 0, outward.x), width);
  });
  const tails = [0.5, 3.5].map((angle) => {
    const outward = new Vector3(Math.cos(angle), 0, Math.sin(angle));
    const path = Array.from({ length: 9 }, (_, step) => outward.clone().multiplyScalar((step / 8) * girth * 1.5).setY(top + 0.007 + girth * 0.1 * Math.sin((step / 8) * Math.PI * 2.5) ** 2));
    return strap(path, new Vector3(-outward.z, 0, outward.x), width);
  });
  return [...loops, ...tails];
}

export function createGifts(): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const pose = new Matrix4();
  for (const gift of GIFTS) {
    const [width, height, depth] = gift.size;
    const band = Math.min(width, depth) * 0.15;
    const pieces = [
      dress(new RoundedBoxGeometry(width, height, depth, 3, 0.012).translate(0, height / 2, 0), gift, gift.motif),
      dress(new RoundedBoxGeometry(band, height + 0.007, depth + 0.007, 2, 0.003).translate(0, height / 2, 0), gift, RIBBON),
      dress(new RoundedBoxGeometry(width + 0.007, height + 0.006, band, 2, 0.003).translate(0, height / 2, 0), gift, RIBBON),
      ...bow(height, Math.min(width, depth) * 0.36, band).map((loop) => dress(loop, gift, RIBBON)),
    ];
    pose.makeRotationY(gift.spin).setPosition(gift.x, hillHeight(gift.x, gift.z) - 0.022, gift.z);
    for (const piece of pieces) parts.push(piece.applyMatrix4(pose));
  }
  const merged = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return merged;
}
