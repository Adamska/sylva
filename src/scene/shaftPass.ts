import { BlendFunction, Effect, Pass } from 'postprocessing';
import { Color, HalfFloatType, Matrix4, NoBlending, ShaderMaterial, Uniform, Vector2, Vector3, WebGLRenderTarget, type Texture, type WebGLRenderer } from 'three';
import screenVertex from '@/shaders/screen.vert';
import blendFragment from '@/shaders/shaftBlend.frag';
import shaftsFragment from '@/shaders/shafts.frag';

const RESOLUTION_SHARE = 0.25;
const overlay = { depthTest: false, depthWrite: false, blending: NoBlending } as const;

function createUniforms() {
  return {
    uShadowMap: { value: null as Texture | null },
    uDepth: { value: null as Texture | null },
    uShadowMatrix: { value: new Matrix4() },
    uProjectionInverse: { value: new Matrix4() },
    uCameraWorld: { value: new Matrix4() },
    uEye: { value: new Vector3() },
    uLightDirection: { value: new Vector3(0, 1, 0) },
    uLightColor: { value: new Color() },
    uFocus: { value: new Vector3(0, 2.1, 0) },
    uBeamRadius: { value: 3 },
    uDensity: { value: 0 },
    uTime: { value: 0 },
  };
}

export class ShaftPass extends Pass {
  readonly uniforms = createUniforms();
  private readonly target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
  private readonly march = new ShaderMaterial({ ...overlay, vertexShader: screenVertex, fragmentShader: shaftsFragment, uniforms: this.uniforms });
  private readonly texel = new Vector2();
  readonly blend = new Effect('SylvaShaftBlend', blendFragment, {
    blendFunction: BlendFunction.ADD,
    uniforms: new Map<string, Uniform>([
      ['uShafts', new Uniform(this.target.texture)],
      ['uTexel', new Uniform(this.texel)],
    ]),
  });

  constructor() {
    super('SylvaShaftPass');
    this.needsDepthTexture = true;
    this.needsSwap = false;
    this.fullscreenMaterial = this.march;
  }

  override setDepthTexture(depthTexture: Texture): void {
    this.uniforms.uDepth.value = depthTexture;
  }

  override setSize(width: number, height: number): void {
    const columns = Math.max(1, Math.round(width * RESOLUTION_SHARE));
    const rows = Math.max(1, Math.round(height * RESOLUTION_SHARE));
    this.target.setSize(columns, rows);
    this.texel.set(1 / columns, 1 / rows);
  }

  override render(renderer: WebGLRenderer): void {
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene, this.camera);
  }

  override dispose(): void {
    this.target.dispose();
    this.march.dispose();
    this.blend.dispose();
    super.dispose();
  }
}
