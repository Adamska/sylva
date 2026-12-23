import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three';
import type { Species } from '@/types/botany';
import type { SpecimenStats } from './meshBuilder';

export interface ExportLevel {
  bark: BufferGeometry;
  foliage: BufferGeometry;
  stats: SpecimenStats;
}

export interface ExportTrim {
  group: Group;
  dispose: () => void;
}

export interface ExportSource {
  species: Species;
  levels: ExportLevel[];
  leafStencil?: HTMLCanvasElement | null;
  trim?: ExportTrim | null;
}

export interface ExportScene {
  root: Group;
  dispose: () => void;
}

type VertexWriter = (vertex: number, target: Float32Array, offset: number) => void;

function bakeGeometry(name: string, source: BufferGeometry, tint: VertexWriter, wind: VertexWriter): BufferGeometry {
  const baked = new BufferGeometry();
  baked.name = name;
  for (const attribute of ['position', 'normal', 'uv'] as const) baked.setAttribute(attribute, source.getAttribute(attribute));
  baked.setIndex(source.getIndex());

  const count = source.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  const weights = new Float32Array(count * 3);
  for (let vertex = 0; vertex < count; vertex++) {
    tint(vertex, colors, vertex * 3);
    wind(vertex, weights, vertex * 3);
  }
  baked.setAttribute('color', new BufferAttribute(colors, 3));
  baked.setAttribute('color_1', new BufferAttribute(weights, 3));
  return baked;
}

const LEAF_CUTOFF = 0.5;
const BAKED_ATTRIBUTES = ['position', 'normal', 'uv', 'color', 'color_1'] as const;

function subset(name: string, source: BufferGeometry, keep: (vertex: number) => boolean): BufferGeometry {
  const index = source.getIndex();
  const remap = new Int32Array(source.getAttribute('position').count).fill(-1);
  const kept: number[] = [];
  const faces: number[] = [];
  for (let corner = 0; index && corner < index.count; corner += 3) {
    if (!keep(index.getX(corner))) continue;
    for (let offset = 0; offset < 3; offset++) {
      const vertex = index.getX(corner + offset);
      if (remap[vertex] < 0) remap[vertex] = kept.push(vertex) - 1;
      faces.push(remap[vertex]);
    }
  }
  const part = new BufferGeometry();
  part.name = name;
  for (const attribute of BAKED_ATTRIBUTES) {
    const from = source.getAttribute(attribute);
    const array = new Float32Array(kept.length * from.itemSize);
    kept.forEach((vertex, slot) => {
      for (let item = 0; item < from.itemSize; item++) array[slot * from.itemSize + item] = from.getComponent(vertex, item);
    });
    part.setAttribute(attribute, new BufferAttribute(array, from.itemSize));
  }
  part.setIndex(new BufferAttribute(new Uint32Array(faces), 1));
  return part;
}

export function buildExportScene({ species, levels, leafStencil, trim }: ExportSource): ExportScene {
  const { palette } = species;
  const barkDark = new Color(palette.barkDark);
  const barkLight = new Color(palette.barkLight);
  const leafDeep = new Color(palette.leafDeep);
  const leafBright = new Color(palette.leafBright);
  const organ = new Color(palette.organ);
  const organCore = new Color(palette.organCore);
  const scratch = new Color();
  const geometries: BufferGeometry[] = [];

  const barkMaterial = new MeshStandardMaterial({ name: 'Bark', vertexColors: true, roughness: 0.92, metalness: 0 });
  const foliageMaterial = new MeshStandardMaterial({
    name: 'Foliage',
    vertexColors: true,
    roughness: 0.58,
    metalness: 0,
    side: DoubleSide,
    emissive: leafBright.clone().multiplyScalar(palette.glow),
  });

  const stencil = leafStencil ? new CanvasTexture(leafStencil) : null;
  if (stencil) stencil.colorSpace = SRGBColorSpace;
  const leafMaterial = stencil ? foliageMaterial.clone() : foliageMaterial;
  if (stencil) Object.assign(leafMaterial, { name: 'Leaves', map: stencil, alphaTest: LEAF_CUTOFF });

  const root = new Group();
  root.name = species.name;
  root.userData = { generator: 'Sylva', latin: species.latin, seed: species.seed, windWeights: 'COLOR_1: R branch flex, G leaf sway, B phase' };

  levels.forEach((level, index) => {
    const suffix = levels.length > 1 ? `_LOD${index}` : '';
    const age = level.bark.getAttribute('aBarkRoughness');
    const barkFlex = level.bark.getAttribute('aBranchFactor');
    const uv = level.foliage.getAttribute('uv');
    const shade = level.foliage.getAttribute('aShade');
    const isOrgan = level.foliage.getAttribute('aOrgan');
    const flex = level.foliage.getAttribute('aBranchFactor');
    const sway = level.foliage.getAttribute('aSway');
    const phase = level.foliage.getAttribute('aPhase');
    let peakSway = 1e-4;
    for (let vertex = 0; vertex < sway.count; vertex++) peakSway = Math.max(peakSway, sway.getX(vertex));

    const bark = bakeGeometry(
      `Bark${suffix}`,
      level.bark,
      (vertex, target, offset) => scratch.copy(barkLight).lerp(barkDark, 0.3 + 0.45 * age.getX(vertex)).toArray(target, offset),
      (vertex, target, offset) => target.set([barkFlex.getX(vertex), 0, 0], offset),
    );
    const foliage = bakeGeometry(
      `Foliage${suffix}`,
      level.foliage,
      (vertex, target, offset) => {
        scratch.copy(leafDeep).lerp(leafBright, uv.getY(vertex));
        const kind = isOrgan.getX(vertex);
        if (kind > 0.5) scratch.copy(kind > 2.5 ? organCore : organ).multiplyScalar(0.7 + 0.3 * uv.getY(vertex));
        scratch.multiplyScalar(0.6 + 0.4 * shade.getX(vertex)).toArray(target, offset);
      },
      (vertex, target, offset) => target.set([flex.getX(vertex), sway.getX(vertex) / peakSway, phase.getX(vertex)], offset),
    );
    geometries.push(bark, foliage);

    const barkMesh = new Mesh(bark, barkMaterial);
    barkMesh.name = bark.name;
    root.add(barkMesh);
    const parts: [BufferGeometry, MeshStandardMaterial][] = stencil
      ? [
          [subset(`Leaves${suffix}`, foliage, (vertex) => isOrgan.getX(vertex) < 0.5), leafMaterial],
          [subset(`Flowers${suffix}`, foliage, (vertex) => isOrgan.getX(vertex) >= 0.5), foliageMaterial],
        ]
      : [[foliage, foliageMaterial]];
    for (const [geometry, material] of parts) {
      if (geometry !== foliage) geometries.push(geometry);
      if (geometry.getAttribute('position').count === 0) continue;
      const mesh = new Mesh(geometry, material);
      mesh.name = geometry.name;
      root.add(mesh);
    }
  });

  if (trim) root.add(trim.group);

  return {
    root,
    dispose: () => {
      trim?.dispose();
      geometries.forEach((geometry) => geometry.dispose());
      barkMaterial.dispose();
      foliageMaterial.dispose();
      leafMaterial.dispose();
      stencil?.dispose();
    },
  };
}
