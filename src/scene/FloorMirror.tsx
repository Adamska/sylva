'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { AdditiveBlending, CircleGeometry, Group, LinearMipmapLinearFilter, ShaderMaterial, type Camera, type Object3D, type Scene, type WebGLRenderer } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import mirrorFragment from '@/shaders/mirror.frag';
import mirrorVertex from '@/shaders/mirror.vert';
import { AMBIENCE_GROUP } from './studioBridge';

const RESOLUTION_SHARE = 0.35;
const REACH = 14;
const NO_GROUP = new Group();
const BEFORE_COMPOSER = 0.5;
const AFTER_COMPOSER = 2;
const shader = {
  name: 'SylvaFloorMirror',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uPolish: { value: 1 } },
  vertexShader: mirrorVertex,
  fragmentShader: mirrorFragment,
};

export function FloorMirror({ level, polish }: { level: number; polish: number }) {
  const gl = useThree((state) => state.gl);
  const size = useThree((state) => state.size);
  const pixelRatio = useThree((state) => state.viewport.dpr);

  const { mirror, refresh } = useMemo(() => {
    const reflector = new Reflector(new CircleGeometry(REACH, 72), { color: 0xffffff, multisample: 0, clipBias: 0.003, shader });
    const { texture } = reflector.getRenderTarget();
    texture.generateMipmaps = true;
    texture.minFilter = LinearMipmapLinearFilter;
    Object.assign(reflector.material, { transparent: true, blending: AdditiveBlending, depthWrite: false });
    reflector.name = AMBIENCE_GROUP;
    reflector.rotation.x = -Math.PI / 2;
    reflector.renderOrder = 2;

    const reflect = reflector.onBeforeRender.bind(reflector);
    const [surface] = [reflector.material].flat();
    const hidden: Object3D[] = [];
    reflector.onBeforeRender = () => {};
    const draw = (renderer: WebGLRenderer, scene: Scene, camera: Camera) => {
      scene.traverse((object) => {
        if (object.name === AMBIENCE_GROUP && object.visible && object !== reflector) hidden.push(object);
      });
      hidden.forEach((object) => (object.visible = false));
      reflect(renderer, scene, camera, reflector.geometry, surface, NO_GROUP);
      hidden.forEach((object) => (object.visible = true));
      hidden.length = 0;
    };
    return { mirror: reflector, refresh: draw };
  }, []);

  useFrame(({ scene, camera }) => {
    if (!mirror.parent) return;
    camera.updateMatrixWorld();
    gl.shadowMap.needsUpdate = true;
    refresh(gl, scene, camera);
    if (!gl.shadowMap.needsUpdate) gl.shadowMap.autoUpdate = false;
  }, BEFORE_COMPOSER);
  useFrame(() => {
    gl.shadowMap.autoUpdate = true;
  }, AFTER_COMPOSER);

  useEffect(
    () => () => {
      gl.shadowMap.autoUpdate = true;
      mirror.dispose();
      mirror.geometry.dispose();
    },
    [gl, mirror],
  );
  useEffect(() => {
    mirror.getRenderTarget().setSize(Math.round(size.width * pixelRatio * RESOLUTION_SHARE), Math.round(size.height * pixelRatio * RESOLUTION_SHARE));
  }, [mirror, size, pixelRatio]);
  useEffect(() => {
    if (mirror.material instanceof ShaderMaterial) mirror.material.uniforms.uPolish.value = polish;
  }, [mirror, polish]);

  return <primitive object={mirror} position={[0, level + 0.002, 0]} />;
}
