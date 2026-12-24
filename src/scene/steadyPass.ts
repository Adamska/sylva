import { Pass } from 'postprocessing';
import { FramebufferTexture, HalfFloatType, LinearFilter, Matrix4, NoBlending, ShaderMaterial, Vector2, type Camera, type Texture, type WebGLRenderer, type WebGLRenderTarget } from 'three';
import screenVertex from '@/shaders/screen.vert';
import steadyFragment from '@/shaders/steady.frag';

const HOLD_SECONDS = 0.038;
const LONGEST_HOLD = 0.72;
const STALE_SECONDS = 0.12;

function createHistory(width: number, height: number): FramebufferTexture {
  const texture = new FramebufferTexture(width, height);
  texture.type = HalfFloatType;
  texture.minFilter = texture.magFilter = LinearFilter;
  return texture;
}

export class SteadyPass extends Pass {
  private readonly uniforms = {
    uScene: { value: null as Texture | null },
    uHistory: { value: null as Texture | null },
    uDepth: { value: null as Texture | null },
    uFromClip: { value: new Matrix4() },
    uToPast: { value: new Matrix4() },
    uTexel: { value: new Vector2(1, 1) },
    uHold: { value: 0 },
  };
  private readonly resolve = new ShaderMaterial({ depthTest: false, depthWrite: false, blending: NoBlending, vertexShader: screenVertex, fragmentShader: steadyFragment, uniforms: this.uniforms });
  private readonly view = new Matrix4();
  private history = createHistory(1, 1);
  private primed = false;

  constructor(private readonly eye: Camera) {
    super('SylvaSteadyPass');
    this.needsDepthTexture = true;
    this.fullscreenMaterial = this.resolve;
  }

  override setDepthTexture(depthTexture: Texture): void {
    this.uniforms.uDepth.value = depthTexture;
  }

  override setSize(width: number, height: number): void {
    if (this.history.image.width === width && this.history.image.height === height) return;
    this.history.dispose();
    this.history = createHistory(width, height);
    this.uniforms.uTexel.value.set(1 / width, 1 / height);
    this.primed = false;
  }

  override render(renderer: WebGLRenderer, input: WebGLRenderTarget | null, output: WebGLRenderTarget | null, delta = 0): void {
    if (!input) return;
    const { uniforms, eye, view } = this;
    uniforms.uScene.value = input.texture;
    uniforms.uHistory.value = this.history;
    uniforms.uHold.value = this.primed && delta < STALE_SECONDS ? Math.min(LONGEST_HOLD, Math.exp(-delta / HOLD_SECONDS)) : 0;
    uniforms.uToPast.value.copy(view);
    view.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    uniforms.uFromClip.value.copy(view).invert();
    renderer.setRenderTarget(this.renderToScreen ? null : output);
    renderer.render(this.scene, this.camera);
    renderer.copyFramebufferToTexture(this.history);
    this.primed = true;
  }

  override dispose(): void {
    this.history.dispose();
    this.resolve.dispose();
    super.dispose();
  }
}
