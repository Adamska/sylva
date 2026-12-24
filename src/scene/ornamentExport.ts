import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshStandardMaterial } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ExportTrim } from '@/engine/exportScene';
import { FINISH, type Batch } from './ornamentBatch';
import { layOutOrnaments } from './ornamentLayout';
import { baubleShape, beadShape, cable, lampShape, starShape } from './ornamentShapes';
import type { DisplayedSpecimen } from './studioBridge';

const FITTING = -1;
const BRASS = [0.66, 0.42, 0.12];
const BAUBLE_SIDES = 18;
const BEAD_SIDES = 6;

interface Surface {
  name: string;
  metalness: number;
  roughness: number;
  glow: number;
}

const SURFACES: Record<number, Surface> = {
  [FITTING]: { name: 'Fitting', metalness: 0.9, roughness: 0.3, glow: 0 },
  [FINISH.gloss]: { name: 'Gloss', metalness: 0.6, roughness: 0.16, glow: 0 },
  [FINISH.satin]: { name: 'Satin', metalness: 0.5, roughness: 0.48, glow: 0 },
  [FINISH.glitter]: { name: 'Glitter', metalness: 0.3, roughness: 0.82, glow: 0 },
  [FINISH.bulb]: { name: 'Lamp', metalness: 0, roughness: 0.4, glow: 1 },
  [FINISH.star]: { name: 'Star', metalness: 0.7, roughness: 0.24, glow: 0.5 },
  [FINISH.wire]: { name: 'Wire', metalness: 0, roughness: 0.8, glow: 0 },
};

interface Run {
  material: MeshStandardMaterial;
  position: number[];
  normal: number[];
  index: number[];
}

function piece(shape: BufferGeometry, fitting: number): BufferGeometry {
  const kind = shape.getAttribute('aPart');
  const kept: number[] = [];
  for (let vertex = 0; vertex < kind.count; vertex++) if (kind.getX(vertex) === fitting) kept.push(vertex);
  const cut = new BufferGeometry();
  for (const name of ['position', 'normal']) {
    const source = shape.getAttribute(name);
    const array = new Float32Array(kept.length * 3);
    kept.forEach((vertex, slot) => array.set([source.getX(vertex), source.getY(vertex), source.getZ(vertex)], slot * 3));
    cut.setAttribute(name, new BufferAttribute(array, 3));
  }
  return mergeVertices(cut);
}

export function bakeOrnaments(specimen: DisplayedSpecimen): ExportTrim | null {
  const layout = layOutOrnaments(specimen);
  if (!layout) return null;
  const runs = new Map<string, Run>();
  const tone = new Color();

  const runFor = (finish: number, tint: ArrayLike<number>, at: number): Run => {
    const surface = SURFACES[finish];
    tone.fromArray(tint, at);
    const name = `${surface.name}_${tone.getHexString()}`;
    const known = runs.get(name);
    if (known) return known;
    const { metalness, roughness, glow } = surface;
    const run = { material: new MeshStandardMaterial({ name, color: tone.clone(), metalness, roughness, emissive: tone.clone().multiplyScalar(glow) }), position: [], normal: [], index: [] };
    runs.set(name, run);
    return run;
  };

  const stamp = (batch: Batch, shape: BufferGeometry) => {
    const pieces = [piece(shape, 0), piece(shape, 1)];
    for (let item = 0; item < batch.count; item++) {
      const size = batch.traits[item * 4 + 1];
      pieces.forEach((cut, fitting) => {
        const position = cut.getAttribute('position');
        const normal = cut.getAttribute('normal');
        const index = cut.getIndex();
        if (!index || position.count === 0) return;
        const run = fitting ? runFor(FITTING, BRASS, 0) : runFor(batch.look[item * 2], batch.tint, item * 3);
        const base = run.position.length / 3;
        for (let vertex = 0; vertex < position.count; vertex++) {
          run.position.push(batch.anchor[item * 3] + position.getX(vertex) * size, batch.anchor[item * 3 + 1] + position.getY(vertex) * size, batch.anchor[item * 3 + 2] + position.getZ(vertex) * size);
          run.normal.push(normal.getX(vertex), normal.getY(vertex), normal.getZ(vertex));
        }
        for (let corner = 0; corner < index.count; corner++) run.index.push(base + index.getX(corner));
      });
    }
    pieces.forEach((cut) => cut.dispose());
    shape.dispose();
  };

  stamp(layout.baubles, baubleShape(BAUBLE_SIDES));
  stamp(layout.lamps, lampShape(BEAD_SIDES));
  stamp(layout.beads, beadShape(BEAD_SIDES));
  stamp(layout.star, starShape());

  const wire = cable(layout.wire);
  const strand = wire.getIndex();
  if (strand && layout.wire.count > 1) {
    const ring = wire.getAttribute('position');
    const anchor = wire.getAttribute('aAnchor');
    const traits = wire.getAttribute('aTraits');
    const run = runFor(FINISH.wire, layout.wire.tint, 0);
    for (let vertex = 0; vertex < ring.count; vertex++) {
      const girth = traits.getY(vertex);
      run.position.push(anchor.getX(vertex) + ring.getX(vertex) * girth, anchor.getY(vertex) + ring.getY(vertex) * girth, anchor.getZ(vertex) + ring.getZ(vertex) * girth);
      run.normal.push(ring.getX(vertex), ring.getY(vertex), ring.getZ(vertex));
    }
    for (let corner = 0; corner < strand.count; corner++) run.index.push(strand.getX(corner));
  }
  wire.dispose();

  const group = new Group();
  group.name = 'Ornaments';
  const geometries: BufferGeometry[] = [];
  for (const run of runs.values()) {
    const geometry = new BufferGeometry();
    geometry.name = run.material.name;
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(run.position), 3));
    geometry.setAttribute('normal', new BufferAttribute(new Float32Array(run.normal), 3));
    geometry.setIndex(new BufferAttribute(new Uint32Array(run.index), 1));
    geometries.push(geometry);
    const mesh = new Mesh(geometry, run.material);
    mesh.name = run.material.name;
    group.add(mesh);
  }

  return {
    group,
    dispose: () => {
      geometries.forEach((geometry) => geometry.dispose());
      for (const run of runs.values()) run.material.dispose();
    },
  };
}
