import { AdditiveBlending, DoubleSide, Matrix4, ShaderMaterial, UniformsLib, UniformsUtils, type IUniform } from 'three';
import backdropVertex from '@/shaders/backdrop.vert';
import lightingChunk from '@/shaders/lighting.glsl';
import shadowChunk from '@/shaders/shadowCoords.glsl';
import broadShadow from '@/shaders/winter/broadShadow.glsl';
import giftFragment from '@/shaders/winter/gift.frag';
import giftVertex from '@/shaders/winter/gift.vert';
import hillFragment from '@/shaders/winter/hill.frag';
import hillVertex from '@/shaders/winter/hill.vert';
import lakeFragment from '@/shaders/winter/lake.frag';
import lakeVertex from '@/shaders/winter/lake.vert';
import mistFragment from '@/shaders/winter/mist.frag';
import mistVertex from '@/shaders/winter/mist.vert';
import skyFragment from '@/shaders/winter/sky.frag';
import skyChunk from '@/shaders/winter/sky.glsl';
import snowChunk from '@/shaders/winter/snow.glsl';
import snowfallFragment from '@/shaders/winter/snowfall.frag';
import snowfallVertex from '@/shaders/winter/snowfall.vert';
import { GROUND_SPAN } from './footprints';
import { GIFTS } from './giftKit';
import { LANDSCAPE_BAND } from './winterSky';
import { winterUniforms } from './winterUniforms';

const SHADOWS = { SHADOW_SPAN: '11.0', SHADOW_TAPS: 18 } as const;

const lit = (extra: Record<string, IUniform> = {}) => ({
  ...UniformsUtils.clone(UniformsLib.lights),
  ...winterUniforms,
  uHighlightRule: { value: 0 },
  uHighlight: { value: 0 },
  ...extra,
});

export function createLakeMaterial(mirror: Record<string, IUniform> | null): ShaderMaterial {
  const { tDiffuse, textureMatrix } = mirror ?? { tDiffuse: winterUniforms.uIceTile, textureMatrix: { value: new Matrix4() } };
  return new ShaderMaterial({
    name: 'SylvaLake',
    uniforms: lit({ tDiffuse, textureMatrix, uMirror: { value: mirror ? 1 : 0 } }),
    lights: true,
    transparent: true,
    defines: { ...LANDSCAPE_BAND, ...SHADOWS },
    vertexShader: `${shadowChunk}\n${lakeVertex}`,
    fragmentShader: `${lightingChunk}\n${skyChunk}\n${snowChunk}\n${broadShadow}\n${lakeFragment}`,
  });
}

export function createWinterMaterials() {
  return {
    sky: new ShaderMaterial({ name: 'SylvaWinterSky', uniforms: winterUniforms, defines: { ...LANDSCAPE_BAND }, vertexShader: backdropVertex, fragmentShader: `${skyChunk}\n${skyFragment}`, depthWrite: false }),
    hill: new ShaderMaterial({ name: 'SylvaSnowHill', uniforms: lit(), lights: true, defines: { GIFTS: GIFTS.length, GROUND_SPAN: GROUND_SPAN.toFixed(2), ...SHADOWS }, vertexShader: `${shadowChunk}\n${hillVertex}`, fragmentShader: `${lightingChunk}\n${snowChunk}\n${broadShadow}\n${hillFragment}` }),
    gifts: new ShaderMaterial({ name: 'SylvaGifts', uniforms: lit(), lights: true, side: DoubleSide, vertexShader: `${shadowChunk}\n${giftVertex}`, fragmentShader: `${lightingChunk}\n${snowChunk}\n${giftFragment}` }),
    mist: new ShaderMaterial({ name: 'SylvaLakeMist', uniforms: winterUniforms, transparent: true, depthWrite: false, side: DoubleSide, defines: { ...LANDSCAPE_BAND }, vertexShader: mistVertex, fragmentShader: `${skyChunk}\n${mistFragment}` }),
    snowfall: new ShaderMaterial({ name: 'SylvaSnowfall', uniforms: winterUniforms, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: snowfallVertex, fragmentShader: snowfallFragment }),
  };
}
