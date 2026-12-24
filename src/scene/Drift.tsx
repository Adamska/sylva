'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { Color, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three';
import { leafAspect } from '@/engine/leafBuilder';
import { isEvergreen } from '@/engine/plants/evergreens';
import { createRng } from '@/engine/random';
import driftFragment from '@/shaders/drift.frag';
import driftVertex from '@/shaders/drift.vert';
import type { Vessel } from '@/store/studioSlice';
import { useBotanyStore } from '@/store/useBotanyStore';
import { isFruit, type LeafShape, type OrganShape } from '@/types/botany';
import { fitScale, FLOOR_LEVEL } from '@/engine/stage';
import { windForce } from './gust';
import { currentLife } from './lifeClock';
import { liveMood } from './liveMood';
import { applyMood, createLightUniforms, organScale } from './specimenMaterials';
import { studio } from './studioBridge';

const COUNT = 220;
const LEDGES: Record<Vessel, number> = { plinth: 0, cloche: 0, pot: 1, tray: 2 };
const PLENTIFUL = 900;
const PETAL_SHARE: Partial<Record<OrganShape, number>> = { blossom: 0.24, plume: 0.16 };
const AUTUMN = '#b8540c';
const CLINGING: ReadonlySet<LeafShape> = new Set(['frond', 'linear']);
const DEG_TO_RAD = Math.PI / 180;
const ramp = (from: number, to: number, value: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));

function createFlakes(): InstancedBufferGeometry {
  const rng = createRng(90210);
  const quad = new PlaneGeometry(1, 1);
  const flakes = new InstancedBufferGeometry();
  flakes.setAttribute('position', quad.getAttribute('position'));
  flakes.setAttribute('uv', quad.getAttribute('uv'));
  flakes.setIndex(quad.getIndex());
  flakes.setAttribute('aSeed', new InstancedBufferAttribute(Float32Array.from({ length: COUNT * 4 }, () => rng()), 4));
  flakes.instanceCount = COUNT;
  return flakes;
}

export function Drift() {
  const palette = useBotanyStore((state) => state.species.palette);
  const form = useBotanyStore((state) => state.species.form);
  const grammar = useBotanyStore((state) => state.species.grammar);
  const blooms = useMemo(() => !isFruit(form.organShape) && /K/.test(grammar.axiom + grammar.rules.map((rule) => rule.successor).join('')), [form, grammar]);
  const sheds = !isEvergreen(form) && !CLINGING.has(form.leafShape) && form.barkStyle !== 'ribbed';

  const assets = useMemo(() => {
    const uniforms = {
      ...createLightUniforms(),
      uTime: { value: 0 },
      uActive: { value: 0 },
      uCrown: { value: new Vector3(1, 1, 3) },
      uWind: { value: new Vector2() },
      uSize: { value: 0.05 },
      uSlim: { value: 0.6 },
      uFloor: { value: FLOOR_LEVEL },
      uLedges: { value: 0 },
      uTint: { value: new Color() },
      uTintAlt: { value: new Color() },
    };
    const material = new ShaderMaterial({ uniforms, vertexShader: driftVertex, fragmentShader: driftFragment, side: DoubleSide, alphaToCoverage: true });
    return { uniforms, material, geometry: createFlakes(), leaf: new Color(), leafAlt: new Color(), organ: new Color(), autumn: new Color(AUTUMN) };
  }, []);

  useEffect(
    () => () => {
      assets.material.dispose();
      assets.geometry.dispose();
    },
    [assets],
  );
  useEffect(() => {
    assets.leaf.set(palette.leafDeep);
    assets.leafAlt.set(palette.leafBright);
    assets.organ.set(palette.organ);
  }, [assets, palette]);

  useFrame(({ clock }) => {
    const { wind, species, stage } = useBotanyStore.getState();
    const life = currentLife();
    const force = windForce(wind.strength);
    const { uniforms } = assets;
    const specimen = studio.specimen;
    applyMood(uniforms, liveMood);
    if (!specimen) return;
    const fit = fitScale(specimen.stats);
    const heading = wind.headingDeg * DEG_TO_RAD;
    const flowering = blooms ? organScale(species.form.organShape, life.season) : 0;
    const petals = flowering > 0.3;
    const turn = ramp(0.52, 0.72, life.season);
    const leafFall = sheds ? 0.05 + 0.2 * force + 0.75 * turn * (1 - ramp(0.93, 1, life.season)) : 0;

    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uLedges.value = LEDGES[stage.vessel];
    const plenty = Math.min(1, specimen.stats.blades / PLENTIFUL);
    uniforms.uActive.value = life.age < 0.5 ? 0 : Math.min(1, plenty * (petals ? 0.2 + 0.5 * force : leafFall));
    uniforms.uCrown.value.set(specimen.stats.spread * fit * 0.85, specimen.stats.height * fit * 0.45, specimen.stats.height * fit * 0.95);
    uniforms.uWind.value.set(Math.cos(heading), Math.sin(heading)).multiplyScalar(force);
    uniforms.uSize.value = Math.min(0.16, Math.max(0.03, (petals ? species.form.organSize * (PETAL_SHARE[species.form.organShape] ?? 0.42) : species.form.leafSize * (species.form.sprig ?? 1) * 0.8) * fit));
    uniforms.uSlim.value = petals ? 0.62 : Math.min(0.75, Math.max(0.22, leafAspect(species.form)));
    if (petals) {
      uniforms.uTint.value.copy(assets.organ);
      uniforms.uTintAlt.value.copy(assets.organ).lerp(assets.leafAlt, 0.08);
    } else {
      uniforms.uTint.value.copy(assets.leaf).lerp(assets.autumn, turn);
      uniforms.uTintAlt.value.copy(assets.leafAlt).lerp(assets.autumn, turn * 0.8);
    }
  });

  return <mesh geometry={assets.geometry} material={assets.material} frustumCulled={false} dispose={null} />;
}
