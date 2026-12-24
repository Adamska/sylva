import { Color } from 'three';
import type { Rng } from '@/engine/random';
import type { Crown } from './crownEnvelope';
import { FINISH, type Batch, type Finish, type Rgb } from './ornamentBatch';
import type { DisplayedSpecimen } from './studioBridge';

export const HANG = 0.62;
export const MAX_BAUBLES = 130;
const SPRAY_VERTICES = 6;
const CELL = 0.16;
const NEIGHBOUR_REACH = 9;

const linear = (hex: string): Rgb => new Color(hex).toArray() as [number, number, number];
const RUBY = linear('#b30a20');
export const GOLD = linear('#e0a236');
const SILVER = linear('#dfe6ee');
const SAPPHIRE = linear('#143467');
const CHAMPAGNE = linear('#efe6d8');
const STYLES: readonly (readonly [share: number, tint: Rgb, finish: Finish])[] = [
  [0.31, RUBY, FINISH.gloss],
  [0.22, GOLD, FINISH.gloss],
  [0.12, RUBY, FINISH.satin],
  [0.12, CHAMPAGNE, FINISH.glitter],
  [0.12, SILVER, FINISH.gloss],
  [0.11, SAPPHIRE, FINISH.gloss],
];

interface Perch {
  x: number;
  y: number;
  z: number;
  flex: number;
  size: number;
  share: number;
  rank: number;
}

type Crowding = (x: number, y: number, z: number, reach: number) => number;

function measureCrowding(specimen: DisplayedSpecimen): Crowding {
  const anchor = specimen.foliage.getAttribute('aAnchor');
  const axis = specimen.foliage.getAttribute('aAxis');
  const cells = new Map<number, number[]>();
  const key = (i: number, j: number, k: number) => (i + 512) * 1048576 + (j + 512) * 1024 + k + 512;
  for (let vertex = 0; vertex < anchor.count; vertex += SPRAY_VERTICES) {
    const x = anchor.getX(vertex) + axis.getX(vertex) * 0.12;
    const y = anchor.getY(vertex) + axis.getY(vertex) * 0.12;
    const z = anchor.getZ(vertex) + axis.getZ(vertex) * 0.12;
    const slot = key(Math.floor(x / CELL), Math.floor(y / CELL), Math.floor(z / CELL));
    const held = cells.get(slot);
    if (held) held.push(x, y, z);
    else cells.set(slot, [x, y, z]);
  }
  return (x, y, z, reach) => {
    let count = 0;
    for (let i = Math.floor((x - reach) / CELL); i <= Math.floor((x + reach) / CELL); i++) {
      for (let j = Math.floor((y - reach) / CELL); j <= Math.floor((y + reach) / CELL); j++) {
        for (let k = Math.floor((z - reach) / CELL); k <= Math.floor((z + reach) / CELL); k++) {
          const held = cells.get(key(i, j, k)) ?? [];
          for (let site = 0; site < held.length; site += 3) if (Math.hypot(held[site] - x, held[site + 1] - y, held[site + 2] - z) < reach) count++;
        }
      }
    }
    return count;
  };
}

function findPerches(specimen: DisplayedSpecimen, crown: Crown, rng: Rng): Perch[] {
  const anchor = specimen.foliage.getAttribute('aAnchor');
  const bend = specimen.foliage.getAttribute('aBranchFactor');
  const crowding = measureCrowding(specimen);
  const perches: Perch[] = [];
  let [lastX, lastY] = [NaN, NaN];
  for (let vertex = 0; vertex < anchor.count; vertex += SPRAY_VERTICES) {
    const [x, y, z] = [anchor.getX(vertex), anchor.getY(vertex), anchor.getZ(vertex)];
    if (x === lastX && y === lastY) continue;
    [lastX, lastY] = [x, y];
    const share = (y - crown.floor) / crown.span;
    if (share < 0.09 || share > 0.9) continue;
    const [axisX, axisZ] = crown.axis(y);
    const reach = Math.hypot(x - axisX, z - axisZ);
    if (reach < crown.radius(y, Math.atan2(z - axisZ, x - axisX)) * 0.84) continue;
    const size = crown.span * (0.0205 + 0.0115 * (1 - share)) * (0.84 + 0.32 * rng());
    const [outX, outZ] = [(x - axisX) / reach, (z - axisZ) / reach];
    const drop = y - (HANG + 1) * size;
    const inside = crowding(x, drop, z, size * 1.05);
    const ahead = crowding(x + outX * size * 1.8, drop, z + outZ * size * 1.8, size * 1.2);
    perches.push({ x, y, z, flex: bend.getX(vertex), size, share, rank: inside + 1.5 * ahead + rng() * 3 });
  }
  return perches.sort((a, b) => a.rank - b.rank);
}

const apart = (a: Perch, b: Perch) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

function pickStyle(rng: Rng): (typeof STYLES)[number] {
  let pick = rng();
  return STYLES.find(([portion]) => (pick -= portion) < 0) ?? STYLES[0];
}

export function hangBaubles(specimen: DisplayedSpecimen, crown: Crown, rng: Rng, batch: Batch): void {
  const gap = crown.span * 0.064;
  const placed: Perch[] = [];
  const tints: Rgb[] = [];
  for (const perch of findPerches(specimen, crown, rng)) {
    if (placed.length >= MAX_BAUBLES) break;
    if (placed.some((other) => apart(perch, other) < gap)) continue;
    placed.push(perch);
    const beside = [...placed.keys()].filter((other) => other !== placed.length - 1).sort((a, b) => apart(placed[a], perch) - apart(placed[b], perch)).slice(0, 3).map((other) => tints[other]);
    const style = Array.from({ length: 6 }, () => pickStyle(rng)).find(([, tint]) => !beside.includes(tint)) ?? pickStyle(rng);
    const [, tint, finish] = style;
    tints.push(tint);
    batch.add(perch.x, perch.y, perch.z, perch.flex, perch.size, 0.1 + 0.7 * perch.share, rng(), tint, finish, 1);
  }
}

export interface Neighbours {
  first: Float32Array;
  firstTint: Float32Array;
  second: Float32Array;
  secondTint: Float32Array;
}

export function findNeighbours({ count, anchor, traits, tint }: Batch): Neighbours {
  const found: Neighbours = { first: new Float32Array(count * 4), firstTint: new Float32Array(count * 3), second: new Float32Array(count * 4), secondTint: new Float32Array(count * 3) };
  const centre = (item: number) => [anchor[item * 3], anchor[item * 3 + 1] - (HANG + 1) * traits[item * 4 + 1], anchor[item * 3 + 2]] as const;
  for (let item = 0; item < count; item++) {
    const [x, y, z] = centre(item);
    const near = Array.from({ length: count }, (_, other) => other)
      .filter((other) => other !== item)
      .map((other) => {
        const [ox, oy, oz] = centre(other);
        return { other, gap: Math.hypot(ox - x, oy - y, oz - z) };
      })
      .sort((a, b) => a.gap - b.gap);
    ([[found.first, found.firstTint], [found.second, found.secondTint]] as const).forEach(([sphere, colour], slot) => {
      const { other, gap } = near[slot] ?? { other: item, gap: Infinity };
      const size = traits[other * 4 + 1];
      sphere.set([...centre(other), gap < size * NEIGHBOUR_REACH ? -size : 1], item * 4);
      colour.set(tint.subarray(other * 3, other * 3 + 3), item * 3);
    });
  }
  return found;
}
