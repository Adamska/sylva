'use client';

import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Bloom, DepthOfField, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing';
import { BlendFunction, RenderPass, ToneMappingMode, type EffectComposer as Composer } from 'postprocessing';
import { useEffect, useState } from 'react';
import { RGBFormat, type Camera, type Scene } from 'three';
import { fitScale } from '@/engine/stage';
import { useBotanyStore } from '@/store/useBotanyStore';
import { AdaptiveResolution, MAX_PIXEL_RATIO } from './AdaptiveResolution';
import { Atmosphere } from './Atmosphere';
import { BotanicalSpecimen } from './BotanicalSpecimen';
import { CameraRig } from './CameraRig';
import { ColorGrade } from './ColorGrade';
import { Drift } from './Drift';
import { FrameProbe } from './frameProbe';
import { listenForTilt } from './gyroParallax';
import { LightShafts } from './LightShafts';
import { SceneCurtain } from './SceneCurtain';
import { isWinter } from './scenery';
import { Steadiness } from './Steadiness';
import { StudioStage } from './StudioStage';
import { Visitors } from './Visitors';
import { AMBIENCE_GROUP } from './studioBridge';

const MSAA_SAMPLES = 4;
const LITE_SAMPLES = 2;
const MIN_FOCUS_RANGE = 6;

function createScenePass(scene: Scene, camera: Camera): RenderPass {
  const pass = new RenderPass(scene, camera);
  pass.clearPass.enabled = false;
  return pass;
}

function slimBuffers(composer: Composer | null): void {
  if (!composer) return;
  const { inputBuffer, outputBuffer } = composer;
  inputBuffer.texture.format = RGBFormat;
  inputBuffer.texture.internalFormat = 'R11F_G11F_B10F';
  outputBuffer.samples = 0;
}

export default function SpecimenCanvas() {
  const paused = useBotanyStore((state) => state.catalogOpen);
  const autoRotate = useBotanyStore((state) => (state.autoRotate || state.presenting) && !state.catalogOpen);
  const bloom = useBotanyStore((state) => state.shading.bloom);
  const depthOfField = useBotanyStore((state) => state.shading.depthOfField);
  const [pixelRatio, setPixelRatio] = useState(MAX_PIXEL_RATIO);
  const festive = useBotanyStore(isWinter);
  const lite = useBotanyStore((state) => state.quality === 'lite');

  useEffect(() => {
    const handheld = window.matchMedia('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) < 900;
    if (handheld) useBotanyStore.getState().setQuality('lite');
    listenForTilt();
  }, []);
  const focusHeight = useBotanyStore((state) => (state.stats ? (state.stats.height * fitScale(state.stats)) / 2 : 2));
  const focusRange = useBotanyStore((state) => (state.stats ? Math.max(MIN_FOCUS_RANGE, state.stats.spread * fitScale(state.stats) * 5) : MIN_FOCUS_RANGE));

  return (
    <Canvas
      frameloop={paused ? 'demand' : 'always'}
      shadows="percentage"
      dpr={[1, pixelRatio]}
      camera={{ position: [6.1, 3.1, 10.1], fov: 30, near: 0.1, far: 190 }}
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
    >
      <AdaptiveResolution onChange={setPixelRatio} />
      <StudioStage />
      <group name={AMBIENCE_GROUP}>
        {!festive && <Atmosphere />}
        <Drift />
        <Visitors />
      </group>
      <BotanicalSpecimen />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={3.5}
        maxDistance={32}
        maxPolarAngle={Math.PI * 0.53}
        autoRotate={autoRotate}
        autoRotateSpeed={0.45}
      />
      <EffectComposer ref={slimBuffers} renderPass={createScenePass} multisampling={depthOfField > 0 ? 0 : lite ? LITE_SAMPLES : MSAA_SAMPLES}>
        <Steadiness />
        {lite ? <></> : <LightShafts />}
        {depthOfField > 0 ? <DepthOfField target={[0, focusHeight, 0]} worldFocusRange={focusRange} bokehScale={depthOfField * 3} /> : <></>}
        <Bloom mipmapBlur intensity={bloom} luminanceThreshold={0.82} luminanceSmoothing={0.3} radius={0.72} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <ColorGrade />
        <Vignette offset={0.32} darkness={0.5} />
        <Noise blendFunction={BlendFunction.OVERLAY} opacity={0.07} />
        <SceneCurtain />
      </EffectComposer>
      <CameraRig />
      <FrameProbe />
    </Canvas>
  );
}
