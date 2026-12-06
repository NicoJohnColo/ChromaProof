import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  compositeOver,
  formatOklch,
  hexToOklch,
  isFullHex,
  isInGamut,
  isValidHex,
  measureContrast,
  normalizeHex,
  oklchToHex,
  type GamutTarget,
  type OklchColor,
} from '@/shared/color';
import { Badge } from '@/shared/ui';

export interface SafeZoneTarget {
  againstHex: string;
  targetRatio: number;
  isTinted?: boolean;
  surfaceHex?: string;
}

export interface OklchSlidersProps {
  hex: string;
  gamutTarget: GamutTarget;
  safeZone?: SafeZoneTarget;
  onChange: (nextHex: string) => void;
  onBatchStart?: () => void;
  onBatchEnd?: () => void;
}

const SAFE_ZONE_SAMPLES = 28;
const RANGE_KEYS = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

function buildLinearGradient(stops: string[]): string {
  return `linear-gradient(to right, ${stops.join(', ')})`;
}

export function OklchSliders({
  hex,
  gamutTarget,
  safeZone,
  onChange,
  onBatchStart,
  onBatchEnd,
}: OklchSlidersProps) {
  const [hexDraftState, setHexDraftState] = useState<{
    sourceHex: string;
    value: string;
  } | null>(null);
  const [hueMemory, setHueMemory] = useState<{
    sourceHex: string;
    h: number;
  } | null>(null);

  const batchActiveRef = useRef(false);
  const endBatchRef = useRef<() => void>(() => {});

  const finishBatch = () => {
    if (!batchActiveRef.current) return;
    batchActiveRef.current = false;
    onBatchEnd?.();
  };

  useEffect(() => {
    endBatchRef.current = finishBatch;
  });

  useEffect(() => {
    return () => {
      endBatchRef.current();
    };
  }, []);

  const beginBatch = () => {
    if (batchActiveRef.current) return;
    batchActiveRef.current = true;
    onBatchStart?.();

    const handleGlobalEnd = () => {
      window.removeEventListener('pointerup', handleGlobalEnd);
      window.removeEventListener('pointercancel', handleGlobalEnd);
      endBatchRef.current();
    };
    window.addEventListener('pointerup', handleGlobalEnd, { once: true });
    window.addEventListener('pointercancel', handleGlobalEnd, { once: true });
  };

  const parsed = hexToOklch(hex);
  const oklch: OklchColor = {
    l: parsed.l,
    c: parsed.c,
    h: parsed.c < 0.0005 && hueMemory?.sourceHex === hex ? hueMemory.h : parsed.h,
  };

  const hexValue =
    hexDraftState && hexDraftState.sourceHex === hex ? hexDraftState.value : hex;
  const inTargetGamut = isInGamut(oklch, gamutTarget);

  const gradients = useMemo(() => {
    const lStops = [0, 0.2, 0.4, 0.5, 0.65, 0.8, 1].map((l) =>
      oklchToHex({ l, c: oklch.c, h: oklch.h }, gamutTarget),
    );
    const cStops = [0, 0.08, 0.16, 0.24, 0.32, 0.37].map((c) =>
      oklchToHex({ l: oklch.l, c, h: oklch.h }, gamutTarget),
    );
    const hueDisplayL = Math.min(0.75, Math.max(0.55, oklch.l));
    const hueDisplayC = Math.max(0.14, oklch.c);
    const hStops = [0, 60, 120, 180, 240, 300, 359].map((h) =>
      oklchToHex({ l: hueDisplayL, c: hueDisplayC, h }, gamutTarget),
    );

    return {
      lightness: buildLinearGradient(lStops),
      chroma: buildLinearGradient(cStops),
      hue: buildLinearGradient(hStops),
    };
  }, [oklch.l, oklch.c, oklch.h, gamutTarget]);

  const safeZoneTiers = useMemo(() => {
    if (!safeZone) return null;
    const tiers: Array<'fail' | 'aa' | 'aaa'> = [];
    for (let i = 0; i < SAFE_ZONE_SAMPLES; i += 1) {
      const l = i / (SAFE_ZONE_SAMPLES - 1);
      const sampleHex = oklchToHex({ l, c: oklch.c, h: oklch.h }, gamutTarget);
      const bgHex =
        safeZone.isTinted && safeZone.surfaceHex
          ? compositeOver(sampleHex, safeZone.surfaceHex, 0.12)
          : safeZone.againstHex;
      const ratio = measureContrast(sampleHex, bgHex).ratio;
      if (ratio >= 7) tiers.push('aaa');
      else if (ratio >= safeZone.targetRatio) tiers.push('aa');
      else tiers.push('fail');
    }
    return tiers;
  }, [safeZone, oklch.c, oklch.h, gamutTarget]);

  const updateChannel = (patch: Partial<OklchColor>) => {
    const next: OklchColor = { ...oklch, ...patch };
    const nextHex = oklchToHex(next, gamutTarget);
    if (patch.h !== undefined) {
      setHueMemory({ sourceHex: nextHex, h: patch.h });
    }
    setHexDraftState(null);
    onChange(nextHex);
  };

  const handleHexInput = (raw: string) => {
    setHexDraftState({ sourceHex: hex, value: raw });
    if (isFullHex(raw)) {
      const normalized = normalizeHex(raw);
      if (normalized) {
        setHexDraftState(null);
        setHueMemory(null);
        onChange(normalized);
      }
    }
  };

  const commitHexDraft = () => {
    if (hexDraftState && hexDraftState.sourceHex === hex && isValidHex(hexDraftState.value)) {
      const normalized = normalizeHex(hexDraftState.value);
      if (normalized) {
        setHueMemory(null);
        onChange(normalized);
      }
    }
    setHexDraftState(null);
  };

  const handleHexKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      commitHexDraft();
    } else if (event.key === 'Escape') {
      setHexDraftState(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] p-2">
        <div className="flex items-center gap-2">
          <span
            className="h-7 w-7 shrink-0 rounded-md border border-black/15 shadow-2xs"
            style={{ backgroundColor: hex }}
          />
          <input
            aria-label="HEX color value"
            value={hexValue}
            onChange={(e) => handleHexInput(e.target.value)}
            onBlur={commitHexDraft}
            onKeyDown={handleHexKeyDown}
            spellCheck={false}
            className="w-24 rounded-md border border-[var(--cp-border)] bg-[var(--cp-surface)] px-2 py-1 font-mono text-xs font-medium text-[var(--cp-text)] focus:border-[var(--cp-primary)] focus:outline-none"
          />
        </div>
        <Badge tone={inTargetGamut ? 'pass' : 'warn'}>
          {inTargetGamut ? `${gamutTarget.toUpperCase()} Safe` : 'Gamut Clamped'}
        </Badge>
      </div>

      <p className="font-mono text-[11px] tabular-nums text-[var(--cp-muted)]">
        {formatOklch(oklch)}
      </p>

      <div className="space-y-3">
        <div>
          <SliderRow
            id="oklch-l"
            label="Lightness (L)"
            valueText={`${(oklch.l * 100).toFixed(1)}%`}
            min={0}
            max={1}
            step={0.005}
            value={oklch.l}
            gradient={gradients.lightness}
            onChange={(l) => updateChannel({ l })}
            onStart={beginBatch}
            onEnd={finishBatch}
          />
          {safeZoneTiers && (
            <div
              aria-hidden="true"
              title="Green marks lightness values that pass target contrast"
              className="mt-1.5 flex h-1 overflow-hidden rounded-full bg-[var(--cp-border)]/50"
            >
              {safeZoneTiers.map((tier, idx) => (
                <span
                  key={idx}
                  className={`flex-1 ${
                    tier === 'aaa'
                      ? 'bg-emerald-500'
                      : tier === 'aa'
                        ? 'bg-emerald-500/60'
                        : 'bg-transparent'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
        <SliderRow
          id="oklch-c"
          label="Chroma (C)"
          valueText={oklch.c.toFixed(3)}
          min={0}
          max={0.37}
          step={0.002}
          value={oklch.c}
          gradient={gradients.chroma}
          onChange={(c) => updateChannel({ c })}
          onStart={beginBatch}
          onEnd={finishBatch}
        />
        <SliderRow
          id="oklch-h"
          label="Hue (H)"
          valueText={`${Math.round(oklch.h)}°`}
          min={0}
          max={359}
          step={1}
          value={oklch.h}
          gradient={gradients.hue}
          onChange={(h) => updateChannel({ h })}
          onStart={beginBatch}
          onEnd={finishBatch}
        />
      </div>
    </div>
  );
}

interface SliderRowProps {
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  gradient: string;
  onChange: (value: number) => void;
  onStart: () => void;
  onEnd: () => void;
}

function SliderRow({
  id,
  label,
  valueText,
  min,
  max,
  step,
  value,
  gradient,
  onChange,
  onStart,
  onEnd,
}: SliderRowProps) {
  return (
    <label htmlFor={id} className="block space-y-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[var(--cp-text)]">{label}</span>
        <span className="font-mono tabular-nums text-[var(--cp-muted)]">{valueText}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ background: gradient }}
        onPointerDown={onStart}
        onKeyDown={(e) => {
          if (RANGE_KEYS.has(e.key)) onStart();
        }}
        onKeyUp={onEnd}
        onBlur={onEnd}
        onChange={(e) => onChange(Number(e.target.value))}
        className="cp-slider w-full cursor-pointer"
      />
    </label>
  );
}
