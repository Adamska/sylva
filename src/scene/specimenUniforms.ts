import { Color, Vector2, Vector3, Vector4 } from 'three';
import { BLANK_SCAN } from './barkScans';
import { BLANK_TRIM } from './trimVolume';
import { BLANK_FIELD } from './windField';

export function createLightUniforms() {
  return {
    uKeyDirection: { value: new Vector3(0, 1, 0) },
    uKeyColor: { value: new Color() },
    uBackDirection: { value: new Vector3(0, 1, 0) },
    uBackColor: { value: new Color() },
    uSkyColor: { value: new Color() },
    uGroundColor: { value: new Color() },
    uRimColor: { value: new Color() },
    uFillColor: { value: new Color() },
  };
}

export type LightUniforms = ReturnType<typeof createLightUniforms>;

export function createSpecimenUniforms() {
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
    uSupple: { value: 1 },
    uLimbs: { value: BLANK_FIELD },
    uBend: { value: BLANK_FIELD },
    uAlive: { value: 0 },
    uLeafWind: { value: new Vector4(12, 2, 0.6, 0.6) },
    uOrganWind: { value: new Vector4(8, 2, 0.4, 0.5) },
    uLeafGrip: { value: new Vector2(1, 1) },
    uShoot: { value: 0 },
    uRibs: { value: 10 },
    uSeason: { value: 0.3 },
    uOrganScale: { value: 1 },
    uBud: { value: 0 },
    uRipeness: { value: 1 },
    uSnow: { value: 0 },
    uFrost: { value: 0 },
    uDamp: { value: 0 },
    uDew: { value: 0 },
    uRime: { value: 0 },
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
    uSprig: { value: new Vector2() },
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
    uTrimMap: { value: BLANK_TRIM },
    uTrimBase: { value: new Vector3() },
    uTrimScale: { value: new Vector3(1, 1, 1) },
    uTrimmed: { value: 0 },
    uLaden: { value: 0 },
    uNear: { value: 0 },
    uNearEye: { value: new Vector3() },
    uOrganColor: { value: new Color() },
    uOrganCore: { value: new Color() },
  };
}

export type SpecimenUniforms = ReturnType<typeof createSpecimenUniforms>;
