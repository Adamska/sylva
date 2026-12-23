'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import type { NumericRange } from '@/types/botany';

interface RangeFieldProps {
  label: string;
  value: number;
  range: NumericRange;
  onChange: (value: number) => void;
  unit?: string;
  live?: () => number | null;
}

function decimalsFor(step: number): number {
  const fraction = step.toString().split('.')[1];
  return fraction ? fraction.length : 0;
}

function fillFor(value: number, range: NumericRange): string {
  const share = ((value - range.min) / (range.max - range.min)) * 100;
  return `${Math.min(100, Math.max(0, share))}%`;
}

export function RangeField({ label, value, range, onChange, unit = '', live }: RangeFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLOutputElement>(null);
  const decimals = decimalsFor(range.step);

  useEffect(() => {
    if (!live) return;
    let frame = 0;
    const follow = () => {
      const current = live();
      if (current !== null && input.current && output.current) {
        input.current.value = String(current);
        input.current.style.setProperty('--fill', fillFor(current, range));
        output.current.textContent = current.toFixed(decimals) + unit;
      }
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [live, range, decimals, unit]);

  return (
    <label key={live ? 'live' : 'held'} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1">
      <span className="text-[11px] text-lichen">{label}</span>
      <output ref={output} className="font-mono text-[11px] tabular-nums text-bone">
        {value.toFixed(decimals)}
        {unit}
      </output>
      <input
        ref={input}
        type="range"
        className="sylva-range col-span-2"
        min={range.min}
        max={range.max}
        step={range.step}
        value={value}
        style={{ '--fill': fillFor(value, range) } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
