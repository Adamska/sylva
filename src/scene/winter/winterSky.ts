import { ClampToEdgeWrapping, DataTexture, Group, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, RepeatWrapping, RGBAFormat, Scene, ShaderMaterial, WebGLRenderTarget, type IUniform, type Texture, type WebGLRenderer } from 'three';
import screenVertex from '@/shaders/screen.vert';
import auroraFragment from '@/shaders/winter/aurora.frag';
import envFragment from '@/shaders/winter/env.frag';
import groundFragment from '@/shaders/winter/groundTile.frag';
import iceFragment from '@/shaders/winter/iceTile.frag';
import landscapeFragment from '@/shaders/winter/landscape.frag';
import skyChunk from '@/shaders/winter/sky.glsl';
import snowFragment from '@/shaders/winter/snowTile.frag';
import tileNoise from '@/shaders/winter/tileNoise.glsl';
import { FOOTPRINTS, GROUND_SPAN } from './footprints';
import { winterUniforms } from './winterUniforms';

export const LANDSCAPE_BAND = { BAND_LOW: '-0.06', BAND_HIGH: '0.26' } as const;
const TILE_SIZE = 1024;
const GROUND_SIZE = 1536;
const LANDSCAPE = { width: 8192, height: 512, columns: 64 } as const;
const AURORA_SLICES = 8;
const ENV_INTERVAL = 4;
const UNVEIL_SECONDS = 1.6;

const blank = new DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, RGBAFormat);
blank.needsUpdate = true;
export const winterEnv: { map: IUniform<Texture>; share: IUniform<number> } = { map: { value: blank }, share: { value: 0 } };

function createPass(fragmentShader: string, uniforms: Record<string, IUniform> = {}): ShaderMaterial {
  return new ShaderMaterial({ vertexShader: screenVertex, fragmentShader, uniforms, defines: { ...LANDSCAPE_BAND }, depthTest: false, depthWrite: false, blending: NoBlending });
}

function createTarget(width: number, height: number, half: boolean, mipmapped: boolean): WebGLRenderTarget {
  const target = new WebGLRenderTarget(width, height, { depthBuffer: false, generateMipmaps: mipmapped, magFilter: LinearFilter, minFilter: mipmapped ? LinearMipmapLinearFilter : LinearFilter, ...(half ? { type: HalfFloatType } : null) });
  target.texture.wrapS = RepeatWrapping;
  target.texture.wrapT = ClampToEdgeWrapping;
  return target;
}

export interface WinterSky {
  passes: Group;
  update: (gl: WebGLRenderer, delta: number) => void;
  dispose: () => void;
}

export function createWinterSky(lite: boolean): WinterSky {
  const uniforms = winterUniforms;
  const share = lite ? 0.5 : 1;
  const aurora = createTarget(1536 * share, 320 * share, true, false);
  const env = createTarget(640 * share, 320 * share, true, true);
  const land = createTarget(LANDSCAPE.width * share, LANDSCAPE.height * share, false, true);
  const ice = createTarget(TILE_SIZE, TILE_SIZE, false, true);
  const snow = createTarget(TILE_SIZE, TILE_SIZE, false, true);
  const ground = createTarget(GROUND_SIZE * share, GROUND_SIZE * share, false, true);
  for (const { texture } of [ice, snow, ground]) {
    texture.wrapT = RepeatWrapping;
    texture.anisotropy = 8;
  }
  land.texture.generateMipmaps = false;
  const passes = {
    aurora: createPass(auroraFragment, { uTime: { value: 0 } }),
    env: createPass(`${skyChunk}\n${envFragment}`, uniforms),
    land: createPass(`${tileNoise}\n${landscapeFragment}`, { uMoonDirection: { value: uniforms.uMoonDirection.value.clone() } }),
    ice: createPass(`${tileNoise}\n${iceFragment}`),
    snow: createPass(`${tileNoise}\n${snowFragment}`),
    ground: createPass(`${tileNoise}\n${groundFragment}`, { uPrints: { value: FOOTPRINTS }, uGifts: uniforms.uGifts }),
  };
  Object.assign(passes.ground.defines, { PRINTS: FOOTPRINTS.length, GIFTS: uniforms.uGifts.value.length, GROUND_SPAN: GROUND_SPAN.toFixed(2) });
  const quad = new Mesh(new PlaneGeometry(2, 2), passes.aurora);
  quad.frustumCulled = false;
  const rehearsal = new Group();
  rehearsal.add(...Object.values(passes).map((pass) => new Mesh(quad.geometry, pass)));
  const stage = new Scene();
  stage.add(quad);
  const lens = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let column = 0;
  let tiled = false;
  let slice = 0;
  let auroraTurn = false;

  const publish = () => {
    if (winterEnv.map.value === env.texture) return;
    uniforms.uAuroraMap.value = aurora.texture;
    uniforms.uLandscapeMap.value = land.texture;
    uniforms.uIceTile.value = ice.texture;
    uniforms.uSnowTile.value = snow.texture;
    uniforms.uGroundMap.value = ground.texture;
    uniforms.uEnvMap.value = env.texture;
    uniforms.uUnveil.value = 0;
    winterEnv.map.value = env.texture;
    winterEnv.share.value = 1;
  };

  const draw = (gl: WebGLRenderer, material: ShaderMaterial, target: WebGLRenderTarget) => {
    quad.material = material;
    gl.setRenderTarget(target);
    gl.render(stage, lens);
  };

  const bakeColumn = (gl: WebGLRenderer) => {
    const width = land.width / LANDSCAPE.columns;
    land.scissorTest = true;
    land.scissor.set(column * width, 0, width, land.height);
    column++;
    if (column === LANDSCAPE.columns) land.texture.generateMipmaps = true;
    draw(gl, passes.land, land);
  };

  const drawAurora = (gl: WebGLRenderer) => {
    const width = aurora.width / AURORA_SLICES;
    if (slice === 0) passes.aurora.uniforms.uTime.value = uniforms.uTime.value;
    aurora.scissorTest = tiled;
    aurora.scissor.set(slice * width, 0, width, aurora.height);
    draw(gl, passes.aurora, aurora);
    slice = tiled ? (slice + 1) % AURORA_SLICES : 0;
  };

  return {
    passes: rehearsal,
    update: (gl, delta) => {
      publish();
      const target = gl.getRenderTarget();
      const autoClear = gl.autoClear;
      gl.autoClear = false;
      auroraTurn = !auroraTurn;
      if (auroraTurn) {
        drawAurora(gl);
        if (slice % ENV_INTERVAL === 0) draw(gl, passes.env, env);
      }
      if (!tiled) {
        draw(gl, passes.ice, ice);
        draw(gl, passes.snow, snow);
        draw(gl, passes.ground, ground);
        tiled = true;
      }
      if (column < LANDSCAPE.columns) {
        if (!auroraTurn) bakeColumn(gl);
      } else uniforms.uUnveil.value = Math.min(1, uniforms.uUnveil.value + delta / UNVEIL_SECONDS);
      gl.autoClear = autoClear;
      gl.setRenderTarget(target);
    },
    dispose: () => {
      winterEnv.map.value = blank;
      winterEnv.share.value = 0;
      for (const target of [aurora, env, land, ice, snow, ground]) target.dispose();
      for (const pass of Object.values(passes)) pass.dispose();
      quad.geometry.dispose();
    },
  };
}
