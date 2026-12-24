'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { createRng } from '@/engine/random';
import { fitScale } from '@/engine/stage';
import butterflyFragment from '@/shaders/butterfly.frag';
import butterflyVertex from '@/shaders/butterfly.vert';
import fireflyFragment from '@/shaders/firefly.frag';
import fireflyVertex from '@/shaders/firefly.vert';
import { useBotanyStore } from '@/store/useBotanyStore';
import { isFruit, type LightingMood } from '@/types/botany';
import { currentLife } from './lifeClock';
import { liveMood } from './liveMood';
import { applyMood, createLightUniforms, organScale } from './specimenMaterials';
import { isWinter } from './scenery';
import { studio, type DisplayedSpecimen } from './studioBridge';

const BUTTERFLIES = 4;
const FIREFLIES = 36;
const PERCHES = 16;
const WING = 0.062;
const FLIGHT_SHARE = 0.6;
const TINTS = ['#f29a2e', '#f4f1e6', '#7fb4ea', '#f0d24a'] as const;
const NIGHT: ReadonlySet<LightingMood> = new Set(['moonlit', 'abyssal', 'aurora']);
const UP = new Vector3(0, 1, 0);

function collectPerches(specimen: DisplayedSpecimen): Vector3[] {
  const organ = specimen.foliage.getAttribute('aOrgan');
  const anchor = specimen.foliage.getAttribute('aAnchor');
  const seen = new Set<string>();
  const found: Vector3[] = [];
  const fit = fitScale(specimen.stats);
  for (let vertex = 0; organ && anchor && vertex < organ.count && found.length < 480; vertex += 3) {
    const kind = organ.getX(vertex);
    if (kind < 0.5 || kind > 4.5) continue;
    const key = `${anchor.getX(vertex).toFixed(2)},${anchor.getY(vertex).toFixed(2)},${anchor.getZ(vertex).toFixed(2)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    found.push(new Vector3(anchor.getX(vertex), anchor.getY(vertex), anchor.getZ(vertex)).multiplyScalar(fit));
  }
  const stride = Math.max(1, Math.floor(found.length / PERCHES));
  return found.filter((_, index) => index % stride === 0).slice(0, PERCHES);
}

function createFireflies(): BufferGeometry {
  const rng = createRng(31337);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(FIREFLIES * 3), 3));
  geometry.setAttribute('aSeed', new BufferAttribute(Float32Array.from({ length: FIREFLIES * 3 }, () => rng()), 3));
  return geometry;
}

function createWings(material: ShaderMaterial): InstancedMesh {
  const wing = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0);
  const wings = new InstancedMesh(wing, material, BUTTERFLIES * 2);
  const tint = new Color();
  for (let index = 0; index < BUTTERFLIES * 2; index++) wings.setColorAt(index, tint.set(TINTS[(index >> 1) % TINTS.length]));
  wings.frustumCulled = false;
  return wings;
}

function place(perches: readonly Vector3[], index: number, time: number, target: Vector3): number {
  const beat = time / (6.5 + index * 1.7) + index * 0.37;
  const leg = Math.floor(beat);
  const from = perches[Math.abs((leg * 7 + index * 3) % perches.length)];
  const to = perches[Math.abs(((leg + 1) * 7 + index * 3) % perches.length)];
  const share = Math.min(1, (beat - leg) / FLIGHT_SHARE);
  const glide = share * share * (3 - 2 * share);
  const arc = Math.sin(Math.PI * glide);
  target.lerpVectors(from, to, glide);
  target.x += arc * 0.12 * Math.sin(time * 3.1 + index * 2);
  target.y += arc * (0.16 + 0.2 * from.distanceTo(to) + 0.05 * Math.sin(time * 5.3 + index)) + 0.025;
  target.z += arc * 0.12 * Math.cos(time * 2.7 + index);
  return arc;
}

export function Visitors() {
  const height = useThree((state) => state.size.height);
  const pixelRatio = useThree((state) => state.viewport.dpr);
  const assets = useMemo(() => {
    const lights = createLightUniforms();
    const glow = { uTime: { value: 0 }, uActive: { value: 0 }, uCrown: { value: new Vector3(1, 0.2, 3) }, uScale: { value: 40 }, uColor: { value: new Color('#d6ff6a') } };
    const wingMaterial = new ShaderMaterial({ uniforms: lights, vertexShader: butterflyVertex, fragmentShader: butterflyFragment, side: DoubleSide });
    const glowMaterial = new ShaderMaterial({ uniforms: glow, vertexShader: fireflyVertex, fragmentShader: fireflyFragment, blending: AdditiveBlending, depthWrite: false, transparent: true });
    return { lights, glow, wingMaterial, glowMaterial, wings: createWings(wingMaterial), fireflies: createFireflies() };
  }, []);
  const flight = useRef({ specimen: null as DisplayedSpecimen | null, perches: [] as Vector3[], presence: 0, headings: Array.from({ length: BUTTERFLIES }, () => new Vector3(1, 0, 0)) });
  const scratch = useMemo(() => ({ here: new Vector3(), ahead: new Vector3(), right: new Vector3(), lift: new Vector3(), span: new Vector3(), normal: new Vector3(), girth: new Vector3(), matrix: new Matrix4() }), []);

  useEffect(
    () => () => {
      assets.wings.geometry.dispose();
      assets.wings.dispose();
      assets.fireflies.dispose();
      assets.wingMaterial.dispose();
      assets.glowMaterial.dispose();
    },
    [assets],
  );
  useEffect(() => {
    assets.glow.uScale.value = height * pixelRatio * 0.085;
  }, [assets, height, pixelRatio]);

  useFrame(({ clock }, delta) => {
    const state = useBotanyStore.getState();
    const { species } = state;
    const life = currentLife();
    const current = flight.current;
    const specimen = studio.specimen;
    if (specimen !== current.specimen) {
      current.specimen = specimen;
      current.perches = specimen ? collectPerches(specimen) : [];
    }
    const night = NIGHT.has(species.mood);
    const inBloom = !isFruit(species.form.organShape) && organScale(species.form.organShape, life.season) > 0.6 && life.age > 0.8;
    const wanted = !night && inBloom ? 1 : 0;
    const ease = Math.min(1, delta * 1.5);
    current.presence += (wanted - current.presence) * ease;
    assets.glow.uActive.value += ((night && specimen && !isWinter(state) ? 1 : 0) - assets.glow.uActive.value) * ease;
    assets.glow.uTime.value = clock.elapsedTime;
    if (specimen) assets.glow.uCrown.value.set(specimen.stats.spread * fitScale(specimen.stats) * 0.8 + 0.3, 0.15, specimen.stats.height * fitScale(specimen.stats));
    assets.wings.visible = current.presence > 0.01 && current.perches.length > 0;
    if (!assets.wings.visible) return;
    applyMood(assets.lights, liveMood);

    const { here, ahead, right, lift, span, normal, girth, matrix } = scratch;
    const time = clock.elapsedTime;
    for (let index = 0; index < BUTTERFLIES; index++) {
      const arc = place(current.perches, index, time, here);
      place(current.perches, index, time + 0.06, ahead);
      const heading = current.headings[index];
      if (ahead.sub(here).lengthSq() > 1e-6) heading.lerp(ahead.setY(ahead.y * 0.4).normalize(), Math.min(1, delta * 8)).normalize();
      right.crossVectors(heading, UP).normalize();
      lift.crossVectors(right, heading).normalize();
      const dihedral = arc > 0.02 ? 0.35 + 0.95 * Math.sin(time * 26 + index * 1.3) : 1.05 + 0.3 * Math.sin(time * 1.6 + index);
      const size = index > current.perches.length ? 0 : WING * current.presence * (0.85 + 0.1 * index);
      for (let side = 0; side < 2; side++) {
        span.copy(right).multiplyScalar((side ? -1 : 1) * Math.cos(dihedral)).addScaledVector(lift, Math.sin(dihedral));
        normal.crossVectors(heading, span);
        matrix.makeBasis(span, normal, heading).scale(girth.setScalar(size)).setPosition(here);
        assets.wings.setMatrixAt(index * 2 + side, matrix);
      }
    }
    assets.wings.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <primitive object={assets.wings} dispose={null} />
      <points geometry={assets.fireflies} material={assets.glowMaterial} frustumCulled={false} dispose={null} />
    </>
  );
}
