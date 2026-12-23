import { Color, DoubleSide, FrontSide, ShaderMaterial, UniformsLib, UniformsUtils, Vector2, Vector3, Vector4 } from 'three';
import barkFragment from '@/shaders/bark.frag';
import barkVertex from '@/shaders/bark.vert';
import depthFragment from '@/shaders/depth.frag';
import foliageFragment from '@/shaders/foliage.frag';
import foliageDepthFragment from '@/shaders/foliageDepth.frag';
import foliageVertex from '@/shaders/foliage.vert';
import leafMaskChunk from '@/shaders/leafMask.glsl';
import leafSurfaceChunk from '@/shaders/leafSurface.glsl';
import petalMaskChunk from '@/shaders/petalMask.glsl';
import lightingChunk from '@/shaders/lighting.glsl';
import noiseChunk from '@/shaders/noise.glsl';
import shadowChunk from '@/shaders/shadowCoords.glsl';
import windChunk from '@/shaders/wind.glsl';
import { BARK_STYLES, isFestive, isFruit, LEAF_SHAPES, ORGAN_SHAPES, type Ground, type LeafShape, type OrganShape, type Palette, type PlantForm } from '@/types/botany';
import { LEAF_PROFILES } from '@/engine/leafBuilder';
import { BLANK_SCAN, loadedScan, requestScan, scanTile } from './barkScans';
import type { MoodLights } from './moods';

export function createLightUniforms() {
  return {
    uKeyDirection: { value: new Vector3(0, 1, 0) },
    uKeyColor: { value: new Color() },
    uBackDirection: { value: new Vector3(0, 1, 0) },
    uBackColor: { value: new Color() },
    uSkyColor: { value: new Color() },
    uGroundColor: { value: new Color() },
    uRimColor: { value: new Color() },
  };
}

export type LightUniforms = ReturnType<typeof createLightUniforms>;

function createUniforms() {
  return {
    ...createLightUniforms(),
    uTime: { value: 0 },
    uWindTime: { value: 0 },
    uWindStrength: { value: 0.6 },
    uTurbulence: { value: 1 },
    uWindDirection: { value: new Vector2(1, 0) },
    uSpecimenHeight: { value: 4 },
    uTrunkRadius: { value: 0.2 },
    uGrowth: { value: 1 },
    uTouchOrigin: { value: new Vector3() },
    uTouchRay: { value: new Vector3(0, 0, -1) },
    uTouchPush: { value: new Vector3() },
    uTouchStir: { value: 0 },
    uSeason: { value: 0.3 },
    uOrganScale: { value: 1 },
    uBud: { value: 0 },
    uRipeness: { value: 1 },
    uSnow: { value: 0 },
    uFrost: { value: 0 },
    uHighlightRule: { value: 0 },
    uHighlight: { value: 0 },
    uFlutter: { value: 1 },
    uTranslucency: { value: 1 },
    uBarkRelief: { value: 1 },
    uBarkStyle: { value: 0 },
    uBarkMap: { value: BLANK_SCAN },
    uBarkScan: { value: new Vector3(0, 1, 1) },
    uLeafStyle: { value: 0 },
    uLeafAspect: { value: 0.5 },
    uOrganStyle: { value: 0 },
    uLeafGloss: { value: 0.5 },
    uLeafScale: { value: 0.2 },
    uOrganSize: { value: 0.2 },
    uGlow: { value: 0 },
    uBarkDark: { value: new Color() },
    uBarkLight: { value: new Color() },
    uLeafDeep: { value: new Color() },
    uLeafBright: { value: new Color() },
    uSubsurface: { value: new Color() },
    uGlowColor: { value: new Color() },
    uLamp: { value: new Color(0) },
    uCoil: { value: new Vector4(0, 1, 0, 1) },
    uOrganColor: { value: new Color() },
    uOrganCore: { value: new Color() },
  };
}

export type SpecimenUniforms = ReturnType<typeof createUniforms>;

export interface SpecimenMaterials {
  uniforms: SpecimenUniforms;
  bark: ShaderMaterial;
  foliage: ShaderMaterial;
  barkDepth: ShaderMaterial;
  foliageDepth: ShaderMaterial;
  dispose: () => void;
}

export function createSpecimenMaterials(): SpecimenMaterials {
  const uniforms = createUniforms();
  const lit = { ...UniformsUtils.clone(UniformsLib.lights), ...uniforms };
  const barkVertexShader = `${shadowChunk}\n${windChunk}\n${barkVertex}`;
  const foliageVertexShader = `${shadowChunk}\n${windChunk}\n${foliageVertex}`;

  const bark = new ShaderMaterial({
    name: 'SylvaBark',
    uniforms: lit,
    lights: true,
    vertexShader: barkVertexShader,
    fragmentShader: `${lightingChunk}\n${noiseChunk}\n${barkFragment}`,
    side: FrontSide,
  });
  const foliage = new ShaderMaterial({
    name: 'SylvaFoliage',
    uniforms: lit,
    lights: true,
    vertexShader: foliageVertexShader,
    fragmentShader: `${lightingChunk}\n${noiseChunk}\n${leafMaskChunk}\n${petalMaskChunk}\n${leafSurfaceChunk}\n${foliageFragment}`,
    side: DoubleSide,
    alphaToCoverage: true,
  });
  const barkDepth = new ShaderMaterial({
    name: 'SylvaBarkDepth',
    uniforms,
    vertexShader: barkVertexShader,
    fragmentShader: depthFragment,
  });
  const foliageDepth = new ShaderMaterial({
    name: 'SylvaFoliageDepth',
    uniforms,
    vertexShader: foliageVertexShader,
    fragmentShader: `${leafMaskChunk}\n${petalMaskChunk}\n${foliageDepthFragment}`,
    side: DoubleSide,
  });

  const materials = [bark, foliage, barkDepth, foliageDepth];
  return { uniforms, bark, foliage, barkDepth, foliageDepth, dispose: () => materials.forEach((material) => material.dispose()) };
}

export function applyPalette(uniforms: SpecimenUniforms, palette: Palette): void {
  uniforms.uBarkDark.value.set(palette.barkDark);
  uniforms.uBarkLight.value.set(palette.barkLight);
  uniforms.uLeafDeep.value.set(palette.leafDeep);
  uniforms.uLeafBright.value.set(palette.leafBright);
  uniforms.uSubsurface.value.set(palette.subsurface);
  uniforms.uOrganColor.value.set(palette.organ);
  uniforms.uOrganCore.value.set(palette.organCore);
  uniforms.uGlowColor.value.set(palette.leafBright).lerp(uniforms.uSubsurface.value, 0.25);
  uniforms.uGlow.value = palette.glow;
}

const DEFAULT_GLOSS = 0.5;
const LEAF_GLOSS: Partial<Record<LeafShape, number>> = { holly: 1, split: 0.9, oblong: 0.85, pad: 0.8, heart: 0.7, sword: 0.65, polyp: 0.7, ovate: 0.6, needle: 0.4, scale: 0.35, frond: 0.4, palm: 0.75, linear: 0.35, spray: 0.6 };

const SCAN_FADE_SECONDS = 0.7;

function applyScan(uniforms: SpecimenUniforms, style: PlantForm['barkStyle']): void {
  const tile = scanTile(style);
  const scan = loadedScan(style);
  uniforms.uBarkMap.value = scan ?? BLANK_SCAN;
  uniforms.uBarkScan.value.set(scan ? 1 : 0, tile ? 1 / tile[0] : 1, tile ? 1 / tile[1] : 1);
  if (scan || !tile) return;
  void requestScan(style).then((texture) => {
    if (texture && BARK_STYLES[uniforms.uBarkStyle.value] === style) uniforms.uBarkMap.value = texture;
  });
}

export function easeScan(uniforms: SpecimenUniforms, delta: number): void {
  const scan = uniforms.uBarkScan.value;
  if (uniforms.uBarkMap.value !== BLANK_SCAN && scan.x < 1) scan.x = Math.min(1, scan.x + delta / SCAN_FADE_SECONDS);
}

export function applyForm(uniforms: SpecimenUniforms, form: PlantForm): void {
  uniforms.uBarkStyle.value = BARK_STYLES.indexOf(form.barkStyle);
  applyScan(uniforms, form.barkStyle);
  uniforms.uLeafStyle.value = LEAF_SHAPES.indexOf(form.leafShape);
  uniforms.uLeafAspect.value = LEAF_PROFILES[form.leafShape].aspect;
  uniforms.uOrganStyle.value = ORGAN_SHAPES.indexOf(form.organShape);
  uniforms.uLeafGloss.value = LEAF_GLOSS[form.leafShape] ?? DEFAULT_GLOSS;
  uniforms.uLeafScale.value = form.leafSize;
  uniforms.uOrganSize.value = form.organSize;
}

export function applyMood(uniforms: LightUniforms, mood: MoodLights<Color | string>): void {
  uniforms.uKeyDirection.value.set(...mood.keyPosition).normalize();
  uniforms.uKeyColor.value.set(mood.keyColor).multiplyScalar(mood.keyIntensity * mood.exposure);
  uniforms.uBackDirection.value.set(...mood.backPosition).normalize();
  uniforms.uBackColor.value.set(mood.backColor).multiplyScalar(mood.backIntensity * mood.exposure);
  uniforms.uSkyColor.value.set(mood.skyColor).multiplyScalar(mood.exposure);
  uniforms.uGroundColor.value.set(mood.groundColor).multiplyScalar(mood.exposure);
  uniforms.uRimColor.value.set(mood.rimColor);
}

const ramp = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function organScale(shape: OrganShape, season: number): number {
  if (isFruit(shape)) return ramp(0.16, 0.3, season) * (1 - ramp(0.86, 0.97, season));
  if (shape === 'blossom') return ramp(0.02, 0.14, season) * (1 - ramp(0.42, 0.56, season));
  return ramp(0.04, 0.2, season) * (1 - ramp(0.62, 0.78, season));
}

export function snowCover(season: number, ground: Ground): number {
  return ground === 'sand' || ground === 'water' ? 0 : Math.max(ramp(0.84, 0.95, season), 1 - ramp(0, 0.05, season));
}

export function applySeason(uniforms: SpecimenUniforms, form: PlantForm, season: number): void {
  const scale = organScale(form.organShape, season);
  const fruit = isFruit(form.organShape);
  uniforms.uSeason.value = season;
  uniforms.uOrganScale.value = scale;
  uniforms.uBud.value = fruit ? 0 : 1 - ramp(0.2, 1, scale);
  uniforms.uRipeness.value = fruit ? ramp(0.28, 0.6, season) : 1;
  uniforms.uSnow.value = snowCover(season, form.ground);
  uniforms.uFrost.value = isFestive(form) ? 1 : 0;
}
