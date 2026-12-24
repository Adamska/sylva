import { Color, DataTexture, Vector3, Vector4, type Texture } from 'three';
import type { LiveMood } from '../liveMood';
import { applyMood, createLightUniforms } from '../specimenMaterials';
import { GIFTS } from './giftKit';

const blank = new DataTexture(new Uint8Array([128, 128, 128, 0]), 1, 1);
blank.needsUpdate = true;
const HEARTH_SHARE = 0.34;
const SNOW_KEY = new Color(0.12, 0.2, 0.3);
const MOON = new Vector3(6.9, 3.3, -0.6).normalize();

export const winterUniforms = {
  ...createLightUniforms(),
  uTime: { value: 0 },
  uPixelAngle: { value: 0.0005 },
  uScale: { value: 1000 },
  uGale: { value: new Vector3() },
  uZenith: { value: new Color() },
  uHorizon: { value: new Color() },
  uMoonColor: { value: new Color() },
  uMoonDirection: { value: MOON },
  uSnowLight: { value: new Color() },
  uAurora: { value: 0 },
  uUnveil: { value: 0 },
  uLamp: { value: new Color(0) },
  uHearth: { value: new Color(0) },
  uAuroraMap: { value: blank as Texture },
  uLandscapeMap: { value: blank as Texture },
  uIceTile: { value: blank as Texture },
  uSnowTile: { value: blank as Texture },
  uGroundMap: { value: blank as Texture },
  uEnvMap: { value: blank as Texture },
  uGifts: { value: GIFTS.map(({ x, z, size }) => new Vector4(x, z, Math.hypot(size[0], size[2]) * 0.62, size[1])) },
};

export type WinterUniforms = typeof winterUniforms;
export const hearth = { lit: 0, lamp: new Color('#ffcf94') };

export function applyWinterMood(mood: LiveMood): void {
  const uniforms = winterUniforms;
  applyMood(uniforms, mood);
  uniforms.uKeyColor.value.multiply(SNOW_KEY);
  uniforms.uZenith.value.copy(mood.backdrop).multiplyScalar(1.7);
  uniforms.uHorizon.value.copy(mood.halo).multiplyScalar(0.62);
  uniforms.uMoonColor.value.copy(mood.backColor).multiplyScalar(mood.backIntensity * mood.exposure);
  uniforms.uSnowLight.value.copy(mood.skyColor).multiplyScalar(0.8).add(uniforms.uHorizon.value).lerp(uniforms.uMoonColor.value, 0.06);
  uniforms.uAurora.value = mood.aurora;
  uniforms.uLamp.value.copy(hearth.lamp).multiplyScalar(hearth.lit);
  uniforms.uHearth.value.copy(uniforms.uLamp.value).multiplyScalar(HEARTH_SHARE);
}
