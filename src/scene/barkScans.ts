import { DataTexture, LinearMipmapLinearFilter, RepeatWrapping, TextureLoader, type Texture } from 'three';
import type { BarkStyle } from '@/types/botany';

const ANISOTROPY = 8;
const TILES: Partial<Record<BarkStyle, readonly [number, number]>> = {
  furrowed: [0.7, 1.4],
  plated: [1, 1],
  flaky: [1.5, 1.5],
  fibrous: [0.97, 0.97],
  banded: [1.1, 1.1],
  smooth: [1.3, 1.3],
  ringed: [0.7, 1.4],
  papery: [1.2, 1.2],
};

const loaded = new Map<BarkStyle, Texture>();
const pending = new Map<BarkStyle, Promise<Texture | null>>();

function createBlank(): Texture {
  const texture = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  texture.needsUpdate = true;
  return texture;
}

export const BLANK_SCAN = createBlank();

export function scanTile(style: BarkStyle): readonly [number, number] | null {
  return TILES[style] ?? null;
}

export function loadedScan(style: BarkStyle): Texture | null {
  return loaded.get(style) ?? null;
}

export function requestScan(style: BarkStyle): Promise<Texture | null> {
  if (!TILES[style]) return Promise.resolve(null);
  const known = pending.get(style);
  if (known) return known;
  const request = new TextureLoader()
    .loadAsync(`/textures/bark/${style}.jpg`)
    .then((texture) => {
      texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.anisotropy = ANISOTROPY;
      loaded.set(style, texture);
      return texture;
    })
    .catch(() => {
      pending.delete(style);
      return null;
    });
  pending.set(style, request);
  return request;
}
