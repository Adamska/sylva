import { HalfFloatType, WebGLRenderTarget, type Camera, type Object3D, type Scene, type WebGLProgram, type WebGLRenderer } from 'three';

const POLL_MS = 16;
const probe = new WebGLRenderTarget(1, 1, { type: HalfFloatType });

export function warmUp(gl: WebGLRenderer, object: Object3D, camera: Camera, scene: Scene): Promise<void> {
  const target = gl.getRenderTarget();
  gl.setRenderTarget(probe);
  const materials = gl.compile(object, camera, scene);
  gl.setRenderTarget(target);
  const programs = [...materials].flatMap((material) => {
    const { currentProgram } = gl.properties.get(material) as { currentProgram?: WebGLProgram & { isReady: () => boolean } };
    return currentProgram ? [currentProgram] : [];
  });
  return new Promise((resolve) => {
    const poll = () => {
      const pending = programs.some((program) => gl.info.programs?.includes(program) && !program.isReady());
      if (pending) setTimeout(poll, POLL_MS);
      else resolve();
    };
    poll();
  });
}
