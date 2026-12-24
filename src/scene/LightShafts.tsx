'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { DirectionalLight } from 'three';
import { useBotanyStore } from '@/store/useBotanyStore';
import { liveMood } from './liveMood';
import { isWinter } from './scenery';
import { ShaftPass } from './shaftPass';

export const BACK_LIGHT = 'sylva-back';
const DENSITY = 0.0062;
const GROVE_SHARE = 0.2;
const FESTIVE_SHARE = 0.3;

export function LightShafts() {
  const pass = useMemo(() => new ShaftPass(), []);
  useEffect(() => () => pass.dispose(), [pass]);

  useFrame(({ scene, camera, clock }) => {
    const state = useBotanyStore.getState();
    const { shading, grove } = state;
    const light = scene.getObjectByName(BACK_LIGHT);
    const { uniforms } = pass;
    const depth = light instanceof DirectionalLight ? light.shadow.map?.depthTexture : null;
    uniforms.uDensity.value = depth ? DENSITY * shading.haze * (grove ? GROVE_SHARE : isWinter(state) ? FESTIVE_SHARE : 1) : 0;
    if (!(light instanceof DirectionalLight) || !depth) return;

    uniforms.uShadowMap.value = depth;
    uniforms.uShadowMatrix.value.copy(light.shadow.matrix);
    uniforms.uProjectionInverse.value.copy(camera.projectionMatrixInverse);
    uniforms.uCameraWorld.value.copy(camera.matrixWorld);
    uniforms.uEye.value.copy(camera.position);
    uniforms.uLightDirection.value.copy(light.position).sub(light.target.position).normalize();
    uniforms.uLightColor.value.copy(liveMood.backColor).multiplyScalar(liveMood.backIntensity * liveMood.exposure);
    uniforms.uBeamRadius.value = grove ? 8 : 3;
    uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <>
      <primitive object={pass} dispose={null} />
      <primitive object={pass.blend} dispose={null} />
    </>
  );
}
