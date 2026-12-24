'use client';

import { useFrame } from '@react-three/fiber';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import type { BufferGeometry, Group } from 'three';
import { requestBuild } from '@/engine/buildClient';
import { LIMB_CAPACITY } from '@/engine/limbPlan';
import { toGeometry } from '@/engine/geometry';
import { useBotanyStore } from '@/store/useBotanyStore';
import { fitScale, FLOOR_LEVEL } from '@/engine/stage';
import { createDepthOrder, type DepthOrder } from './depthOrder';
import type { WindField } from './windField';
import type { SpecimenMaterials } from './specimenMaterials';

interface Sibling {
  bark: BufferGeometry;
  foliage: BufferGeometry;
  order: DepthOrder;
  scale: number;
}

export const GROVE_REACH = 6.2;
const NOWHERE = { x: 0, z: 0, turn: 0 };
const SIBLING_DETAIL = 0.6;
const PLOTS = [
  { angleDeg: 100, radius: 4.8, seedOffset: 7919, size: 0.86 },
  { angleDeg: 160, radius: 5.6, seedOffset: 15485, size: 0.94 },
  { angleDeg: 215, radius: 5.2, seedOffset: 32452, size: 0.8 },
  { angleDeg: 270, radius: 4.6, seedOffset: 49979, size: 0.9 },
] as const;

const settleLimbs = (part: BufferGeometry, offset: number) => {
  const limbs = part.getAttribute('aLimb').array;
  for (let vertex = 0; vertex < limbs.length; vertex++) if (limbs[vertex] >= 0) limbs[vertex] += offset;
};

export function Grove({ materials, field }: { materials: SpecimenMaterials; field: WindField }) {
  const enabled = useBotanyStore((state) => state.grove);
  const grammar = useDeferredValue(useBotanyStore((state) => state.species.grammar));
  const form = useDeferredValue(useBotanyStore((state) => state.species.form));
  const seed = useBotanyStore((state) => state.species.seed);
  const plots = useRef<(Group | null)[]>([]);
  const [siblings, setSiblings] = useState<Sibling[]>([]);

  useEffect(() => {
    if (!enabled) {
      setSiblings([]);
      PLOTS.forEach((_, index) => field.plant(index + 1, null, form, 1, NOWHERE));
      return;
    }
    let stale = false;
    const builds = PLOTS.map((plot) => requestBuild({ grammar, form, seed: (seed + plot.seedOffset) >>> 0, detail: SIBLING_DETAIL }));
    void Promise.all(builds).then((results) => {
      if (stale) return;
      setSiblings(
        results.map((data, index) => {
          const [bark, foliage] = [toGeometry(data.bark), toGeometry(data.foliage)];
          const { angleDeg, radius, size } = PLOTS[index];
          const [turn, scale] = [(angleDeg * Math.PI) / 180, fitScale(data.stats) * size];
          for (const part of [bark, foliage]) settleLimbs(part, (index + 1) * LIMB_CAPACITY);
          field.plant(index + 1, data.limbs, form, data.stats.height, { x: (Math.sin(turn) * radius) / scale, z: (Math.cos(turn) * radius) / scale, turn });
          return { bark, foliage, order: createDepthOrder(foliage), scale };
        }),
      );
    });
    return () => {
      stale = true;
    };
  }, [enabled, grammar, form, seed, field]);

  useEffect(
    () => () =>
      siblings.forEach((sibling) => {
        sibling.bark.dispose();
        sibling.foliage.dispose();
      }),
    [siblings],
  );

  useFrame(({ camera, clock }) => siblings.forEach(({ order }, index) => {
    const plot = plots.current[index];
    if (plot) order.track(camera, plot, clock.elapsedTime);
  }));

  return siblings.map((sibling, index) => {
    const plot = PLOTS[index];
    const angle = (plot.angleDeg * Math.PI) / 180;
    return (
      <group key={index} ref={(plot) => void (plots.current[index] = plot)} position={[Math.sin(angle) * plot.radius, FLOOR_LEVEL, Math.cos(angle) * plot.radius]} scale={sibling.scale} rotation={[0, angle, 0]}>
        <mesh geometry={sibling.bark} material={materials.bark} customDepthMaterial={materials.barkDepth} castShadow receiveShadow frustumCulled={false} dispose={null} />
        <mesh geometry={sibling.foliage} renderOrder={1} material={materials.foliage} customDepthMaterial={materials.foliageDepth} castShadow receiveShadow frustumCulled={false} dispose={null} />
      </group>
    );
  });
}
