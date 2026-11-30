'use client';

import { useEffect, useState } from 'react';

const STAGES = [
  { label: 'Reading the description', ms: 900 },
  { label: 'Choosing a growth habit', ms: 1600 },
  { label: 'Drafting the axiom', ms: 2000 },
  { label: 'Writing the branching rules', ms: 3000 },
  { label: 'Tuning angles and tropism', ms: 2600 },
  { label: 'Shaping leaves, flowers and bark', ms: 2600 },
  { label: 'Mixing the palette and the light', ms: 2400 },
  { label: 'Checking that the grammar grows', ms: Infinity },
] as const;

const segmentClass = (index: number, stage: number) => (index < stage ? 'bg-brass' : index === stage ? 'animate-pulse bg-brass/70' : 'bg-bone/15');

export function GenerationLoader() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const wait = STAGES[stage].ms;
    if (!Number.isFinite(wait)) return;
    const timer = setTimeout(() => setStage((current) => current + 1), wait);
    return () => clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="-my-1.5 flex h-7 items-center gap-3 rounded-full border border-hairline bg-[#0b0c0f]/60 px-3.5 font-mono text-[10px] tracking-wide text-lichen backdrop-blur-md"
    >
      <span aria-hidden className="flex gap-1">
        {STAGES.map((item, index) => (
          <span key={item.label} className={`h-[3px] w-4 rounded-full transition-colors duration-500 ${segmentClass(index, stage)}`} />
        ))}
      </span>
      <span key={stage} className="sylva-step text-bone/90">
        {STAGES[stage].label}
      </span>
      <span className="tabular-nums text-lichen/70">
        {stage + 1}/{STAGES.length} · {seconds} s
      </span>
    </div>
  );
}
