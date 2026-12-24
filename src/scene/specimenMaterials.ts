import { Color, DoubleSide, FrontSide, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import barkFragment from '@/shaders/bark.frag';
import barkVertex from '@/shaders/bark.vert';
import depthFragment from '@/shaders/depth.frag';
import foliageFragment from '@/shaders/foliage.frag';
import foliageDepthFragment from '@/shaders/foliageDepth.frag';
import foliageVertex from '@/shaders/foliage.vert';
import flutterChunk from '@/shaders/flutter.glsl';
import leafMaskChunk from '@/shaders/leafMask.glsl';
import leafOutlinesChunk from '@/shaders/leafOutlines.glsl';
import leafSurfaceChunk from '@/shaders/leafSurface.glsl';
import petalMaskChunk from '@/shaders/petalMask.glsl';
import lightingChunk from '@/shaders/lighting.glsl';
import noiseChunk from '@/shaders/noise.glsl';
import shadowChunk from '@/shaders/shadowCoords.glsl';
import weatherChunk from '@/shaders/weather.glsl';
import trimChunk from '@/shaders/trim.glsl';
import windChunk from '@/shaders/wind.glsl';
import { BARK_STYLES, isFestive, isFruit, LEAF_SHAPES, ORGAN_SHAPES, type Ground, type LeafShape, type OrganShape, type Palette, type PlantForm } from '@/types/botany';
import { bladeProfile, leafAspect } from '@/engine/leafBuilder';
import { isEvergreen } from '@/engine/plants/evergreens';
import { ribCount } from '@/engine/spineBuilder';
import { traitLeaves } from './leafWind';
import { BLANK_SCAN, loadedScan, requestScan, scanTile } from './barkScans';
import type { MoodLights } from './moods';
import { createSpecimenUniforms, type LightUniforms, type SpecimenUniforms } from './specimenUniforms';

export { createLightUniforms, type LightUniforms, type SpecimenUniforms } from './specimenUniforms';

export interface SpecimenMaterials {
  uniforms: SpecimenUniforms;
  bark: ShaderMaterial;
  foliage: ShaderMaterial;
  barkDepth: ShaderMaterial;
  foliageDepth: ShaderMaterial;
  dispose: () => void;
}

export function createSpecimenMaterials(): SpecimenMaterials {
  const uniforms = createSpecimenUniforms();
  const lit = { ...UniformsUtils.clone(UniformsLib.lights), ...uniforms };
  const barkVertexShader = `${shadowChunk}\n${trimChunk}\n${windChunk}\n${barkVertex}`;
  const foliageVertexShader = `${shadowChunk}\n${trimChunk}\n${windChunk}\n${flutterChunk}\n${foliageVertex}`;

  const bark = new ShaderMaterial({
    name: 'SylvaBark',
    uniforms: lit,
    lights: true,
    vertexShader: barkVertexShader,
    fragmentShader: `${lightingChunk}\n${trimChunk}\n${noiseChunk}\n${weatherChunk}\n${barkFragment}`,
    side: FrontSide,
  });
  const foliage = new ShaderMaterial({
    name: 'SylvaFoliage',
    uniforms: lit,
    lights: true,
    vertexShader: foliageVertexShader,
    fragmentShader: `${lightingChunk}\n${trimChunk}\n${noiseChunk}\n${weatherChunk}\n${leafOutlinesChunk}\n${leafMaskChunk}\n${petalMaskChunk}\n${leafSurfaceChunk}\n${foliageFragment}`,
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
    fragmentShader: `${leafOutlinesChunk}\n${leafMaskChunk}\n${petalMaskChunk}\n${foliageDepthFragment}`,
    side: DoubleSide,
  });

  const materials = [bark, foliage, barkDepth, foliageDepth];
  return { uniforms, bark, foliage, barkDepth, foliageDepth, dispose: () => materials.forEach((material) => material.dispose()) };
}

const LUMA = [0.2126, 0.7152, 0.0722] as const;
const MIDDLE_GREEN = 0.15;
const MOST_LIFT = 1.5;
const VIVID = 0.42;
const brightness = ({ r, g, b }: Color) => Math.max(r * LUMA[0] + g * LUMA[1] + b * LUMA[2], VIVID * Math.max(r, g, b));

function meterLeaves({ uLeafDeep, uLeafBright, uSubsurface }: SpecimenUniforms): void {
  const middle = 0.55 * brightness(uLeafDeep.value) + 0.45 * brightness(uLeafBright.value);
  const lift = Math.min(MOST_LIFT, Math.max(1, Math.sqrt(MIDDLE_GREEN / Math.max(middle, 0.001))));
  for (const { value } of [uLeafDeep, uLeafBright, uSubsurface]) value.multiplyScalar(lift);
}

export function applyPalette(uniforms: SpecimenUniforms, palette: Palette, metered: boolean): void {
  uniforms.uBarkDark.value.set(palette.barkDark);
  uniforms.uBarkLight.value.set(palette.barkLight);
  uniforms.uLeafDeep.value.set(palette.leafDeep);
  uniforms.uLeafBright.value.set(palette.leafBright);
  uniforms.uSubsurface.value.set(palette.subsurface);
  uniforms.uOrganColor.value.set(palette.organ);
  uniforms.uOrganCore.value.set(palette.organCore);
  uniforms.uGlowColor.value.set(palette.leafBright).lerp(uniforms.uSubsurface.value, 0.25);
  uniforms.uGlow.value = palette.glow;
  if (metered && palette.glow === 0) meterLeaves(uniforms);
}

const DEFAULT_GLOSS = 0.5;
const LEAF_GLOSS: Partial<Record<LeafShape, number>> = { holly: 0.85, split: 0.6, oblong: 0.5, pad: 0.6, heart: 0.48, sword: 0.4, polyp: 0.7, ovate: 0.46, needle: 0.4, scale: 0.35, frond: 0.4, palm: 0.42, linear: 0.35, spray: 0.6, tuft: 0.45, cypress: 0.35, fleshy: 0.7, fanpalm: 0.6, paddle: 0.4 };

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

export function applyForm(uniforms: SpecimenUniforms, form: PlantForm, height: number): void {
  const { leaf, organ, grip } = traitLeaves(form, height);
  uniforms.uLeafWind.value.set(...leaf);
  uniforms.uOrganWind.value.set(...organ);
  uniforms.uLeafGrip.value.set(...grip);
  uniforms.uBarkStyle.value = BARK_STYLES.indexOf(form.barkStyle);
  applyScan(uniforms, form.barkStyle);
  uniforms.uLeafStyle.value = LEAF_SHAPES.indexOf(form.leafShape);
  uniforms.uLeafAspect.value = leafAspect(form);
  uniforms.uSprig.value.set(form.sprig ?? 0, bladeProfile(form).aspect);
  uniforms.uOrganStyle.value = ORGAN_SHAPES.indexOf(form.organShape);
  uniforms.uLeafGloss.value = LEAF_GLOSS[form.leafShape] ?? DEFAULT_GLOSS;
  uniforms.uSupple.value = isFestive(form) ? 0 : 1;
  uniforms.uShoot.value = form.posed && form.woody ? 1 : 0;
  uniforms.uRibs.value = ribCount(form.trunkRadius);
  uniforms.uLeafScale.value = form.leafSize;
  uniforms.uOrganSize.value = form.organSize;
}

const SOFTBOX = new Color(1, 1, 1);

export function applyMood(uniforms: LightUniforms, mood: MoodLights<Color | string>, fill = 1): void {
  uniforms.uKeyDirection.value.set(...mood.keyPosition).normalize();
  uniforms.uKeyColor.value.set(mood.keyColor).multiplyScalar(mood.keyIntensity * mood.exposure);
  uniforms.uBackDirection.value.set(...mood.backPosition).normalize();
  uniforms.uBackColor.value.set(mood.backColor).multiplyScalar(mood.backIntensity * mood.exposure);
  uniforms.uSkyColor.value.set(mood.skyColor).multiplyScalar(mood.exposure);
  uniforms.uGroundColor.value.set(mood.groundColor).multiplyScalar(mood.exposure);
  uniforms.uRimColor.value.set(mood.rimColor);
  uniforms.uFillColor.value.set(mood.keyColor).lerp(SOFTBOX, 0.4).multiplyScalar(mood.fill * mood.exposure * fill);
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

const SUMMER = [0.24, 0.44] as const;

export function applySeason(uniforms: SpecimenUniforms, form: PlantForm, season: number): void {
  const scale = organScale(form.organShape, season);
  const fruit = isFruit(form.organShape);
  uniforms.uSeason.value = isEvergreen(form) ? Math.min(SUMMER[1], Math.max(SUMMER[0], season)) : season;
  uniforms.uOrganScale.value = scale;
  uniforms.uBud.value = fruit ? 0 : 1 - ramp(0.2, 1, scale);
  uniforms.uRipeness.value = fruit ? ramp(0.28, 0.6, season) : 1;
  uniforms.uSnow.value = snowCover(season, form.ground);
  uniforms.uFrost.value = isFestive(form) ? 1 : 0;
}
