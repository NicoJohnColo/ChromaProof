import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import {
  formatOklch,
  hexToOklch,
  measureContrast,
  smartFixLightness,
} from '@/shared/color';
import { Badge, Button } from '@/shared/ui';

const SAMPLE_BG = '#FFFFFF';
const SAMPLE_FAILING_FG = '#94A3B8';

export function SmartFixTeaser() {
  const [fixed, setFixed] = useState(false);

  const solved = smartFixLightness(SAMPLE_FAILING_FG, SAMPLE_BG, 4.5, 'srgb');
  const activeHex = fixed ? solved.hex : SAMPLE_FAILING_FG;
  const activeOklch = hexToOklch(activeHex);
  const contrast = measureContrast(activeHex, SAMPLE_BG);

  return (
    <div className="cp-canvas-grid rounded-2xl border border-[var(--cp-border)] p-4 sm:p-6">
      <div className="mx-auto max-w-2xl rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cp-border)] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 font-mono text-[11px] text-[var(--cp-muted)]">
              live-oklch-fix.demo
            </span>
          </div>
          <Badge tone={contrast.passesAA ? 'pass' : 'fail'}>
            {contrast.passesAA ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <XCircle className="h-3 w-3" />
            )}
            <span className="font-mono tabular-nums">
              {contrast.ratio.toFixed(2)}:1 · {contrast.wcagLevel}
            </span>
          </Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div
            style={{ backgroundColor: SAMPLE_BG }}
            className="rounded-xl border border-zinc-200 p-4 text-left"
          >
            <p className="font-display text-sm font-bold text-zinc-950">
              Account Preferences
            </p>
            <p
              style={{ color: activeHex }}
              className="mt-1 text-xs font-medium transition-colors duration-150"
            >
              Muted helper text should stay readable without losing your brand tint.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-600">
              <span
                className="h-3.5 w-3.5 rounded border border-black/15"
                style={{ backgroundColor: activeHex }}
              />
              <span>{activeHex}</span>
              <span className="text-zinc-400">·</span>
              <span>{formatOklch(activeOklch)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:w-44">
            <Button
              variant={fixed ? 'secondary' : 'primary'}
              onClick={() => setFixed((prev) => !prev)}
            >
              {fixed ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset sample
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Smart Fix L
                </>
              )}
            </Button>
            <p className="text-[11px] leading-snug text-[var(--cp-muted)]">
              {fixed ? (
                <>
                  Hue locked at <span className="font-mono">{Math.round(activeOklch.h)}°</span>,
                  lightness nudged to pass AA.
                </>
              ) : (
                <>
                  Try fixing this failing muted gray in one click.
                  <ArrowRight className="ml-1 inline h-3 w-3" />
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
