'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, ShaderMaterial, Vector2, type Mesh } from 'three';
import { createRng } from '@/engine/random';
import { FLOOR_LEVEL } from '@/engine/stage';
import rainFragment from '@/shaders/weather/rain.frag';
import rainVertex from '@/shaders/weather/rain.vert';
import { useBotanyStore } from '@/store/useBotanyStore';
import { windForce } from './gust';
import { liveMood } from './liveMood';
import { liveWeather } from './liveWeather';
import { AMBIENCE_GROUP } from './studioBridge';

const DROPS = 2200;
const VISIBLE = 0.02;

export function Rainfall() {
  const mesh = useRef<Mesh>(null);
  const assets = useMemo(() => {
    const card = new PlaneGeometry(2, 2);
    const geometry = new InstancedBufferGeometry();
    geometry.setIndex(card.getIndex());
    geometry.setAttribute('position', card.getAttribute('position'));
    const rng = createRng(5113);
    geometry.setAttribute('aSeed', new InstancedBufferAttribute(Float32Array.from({ length: DROPS * 4 }, rng), 4));
    geometry.instanceCount = DROPS;
    const uniforms = { uTime: { value: 0 }, uWindDirection: { value: new Vector2(1, 0) }, uWindStrength: { value: 0 }, uRain: { value: 0 }, uLevel: { value: FLOOR_LEVEL }, uTint: { value: new Color() } };
    const material = new ShaderMaterial({ name: 'SylvaRain', uniforms, vertexShader: rainVertex, fragmentShader: rainFragment, transparent: true, depthWrite: false });
    return { geometry, material, uniforms };
  }, []);
  useEffect(
    () => () => {
      assets.geometry.dispose();
      assets.material.dispose();
    },
    [assets],
  );

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const { rain } = liveWeather;
    mesh.current.visible = rain > VISIBLE;
    if (!mesh.current.visible) return;
    const { wind } = useBotanyStore.getState();
    const heading = (wind.headingDeg * Math.PI) / 180;
    assets.uniforms.uTime.value = clock.elapsedTime;
    assets.uniforms.uWindStrength.value = windForce(wind.strength);
    assets.uniforms.uWindDirection.value.set(Math.cos(heading), Math.sin(heading));
    assets.uniforms.uRain.value = rain;
    assets.uniforms.uTint.value.copy(liveMood.skyColor).lerp(liveMood.keyColor, 0.6).multiplyScalar(0.9);
  });

  return <mesh ref={mesh} name={AMBIENCE_GROUP} geometry={assets.geometry} material={assets.material} renderOrder={6} visible={false} frustumCulled={false} dispose={null} />;
}
