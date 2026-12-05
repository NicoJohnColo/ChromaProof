import { useMemo, useState, type KeyboardEvent } from 'react';
import {
  formatOklch,
  hexToOklch,
  isFullHex,
  isInGamut,
  isValidHex,
  normalizeHex,
  oklchToHex,
  type GamutTarget,
  type OklchColor,
} from '@/shared/color';
import { Badge } from '@/shared/ui';

export interface OklchSlidersProps {
  hex: string;
  gamutTarget: GamutTarget;
  onChange: (nextHex: string) => void;
}

function buildLinearGradient(stops: string[]): string {
  return `linear-gradient(to right, ${stops.join(', ')})`;
}

export function OklchSliders({ hex, gamutTarget, onChange }: OklchSlidersProps) {
  const [hexDraftState, setHexDraftState] = useState<{
    sourceHex: string;
    value: string;
  } | null>(null);
  const [hueMemory, setHueMemory] = useState<{
    sourceHex: string;
    h: number;
  } | null>(null);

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
            className="h-7 w-7 rounded-md border border-black/15 shadow-2xs shrink-0"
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
        />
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
        onChange={(e) => onChange(Number(e.target.value))}
        className="cp-slider w-full cursor-pointer"
      />
    </label>
  );
}
