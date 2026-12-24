import { Mesh, NoBlending, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three';
import { bladeProfile, leafAspect } from '@/engine/leafBuilder';
import { isCutOut } from '@/engine/leafShapes';
import { studio } from '@/scene/studioBridge';
import leafMaskChunk from '@/shaders/leafMask.glsl';
import leafOutlinesChunk from '@/shaders/leafOutlines.glsl';
import stencilFragment from '@/shaders/leafStencil.frag';
import stencilVertex from '@/shaders/leafStencil.vert';
import { LEAF_SHAPES, type Species } from '@/types/botany';

const WIDTH = 256;
const HEIGHT = 512;
const MIN_ALPHA = 1;

export function renderLeafStencil({ form, palette }: Species, tinted: boolean): HTMLCanvasElement | null {
  const gl = studio.gl;
  if (!gl || !isCutOut(bladeProfile(form))) return null;

  const material = new ShaderMaterial({
    vertexShader: stencilVertex,
    fragmentShader: `${leafOutlinesChunk}\n${leafMaskChunk}\n${stencilFragment}`,
    uniforms: { uLeafStyle: { value: LEAF_SHAPES.indexOf(form.leafShape) }, uLeafAspect: { value: leafAspect(form) }, uSprig: { value: new Vector2(form.sprig ?? 0, bladeProfile(form).aspect) } },
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new Scene();
  scene.add(quad);
  const target = new WebGLRenderTarget(WIDTH, HEIGHT, { depthBuffer: false });
  const pixels = new Uint8ClampedArray(WIDTH * HEIGHT * 4);
  const previousTarget = gl.getRenderTarget();
  const previousAutoClear = gl.autoClear;

  try {
    gl.autoClear = true;
    gl.setRenderTarget(target);
    gl.render(scene, new OrthographicCamera(-1, 1, 1, -1, 0, 1));
    gl.readRenderTargetPixels(target, 0, 0, WIDTH, HEIGHT, pixels);
  } finally {
    gl.setRenderTarget(previousTarget);
    gl.autoClear = previousAutoClear;
    target.dispose();
    quad.geometry.dispose();
    material.dispose();
  }

  const row = WIDTH * 4;
  const flipped = new Uint8ClampedArray(pixels.length);
  for (let y = 0; y < HEIGHT; y++) flipped.set(pixels.subarray(y * row, (y + 1) * row), (HEIGHT - 1 - y) * row);
  for (let offset = 3; offset < flipped.length; offset += 4) flipped[offset] = Math.max(MIN_ALPHA, flipped[offset]);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.putImageData(new ImageData(flipped, WIDTH, HEIGHT), 0, 0);
  if (tinted) {
    const gradient = context.createLinearGradient(0, HEIGHT, 0, 0);
    gradient.addColorStop(0, palette.leafDeep);
    gradient.addColorStop(1, palette.leafBright);
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = gradient;
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }
  return canvas;
}
