import { Sparkles } from 'lucide-react';
import { usePreview } from '../previewContext';

export interface AuditPinProps {
  /** Audit check id (e.g. `muted-on-surface`). */
  id: string;
  className?: string;
}

/** X-Ray pin: live contrast ratio for a pair, with a one-click Smart Fix when failing. */
export function AuditPin({ id, className = '' }: AuditPinProps) {
  const { auditOverlay, checks, edit, fix } = usePreview();
  const check = checks.get(id);

  if (!auditOverlay || !check) return null;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 align-middle font-mono text-[10px] font-medium tabular-nums shadow-2xs ${
        check.passes
          ? 'border-emerald-500/35 bg-emerald-950/90 text-emerald-200'
          : 'border-rose-500/45 bg-rose-950/90 text-rose-100'
      } ${className}`}
    >
      <button
        type="button"
        title={`${check.label} · ${check.result.ratio.toFixed(2)}:1 · Lc ${check.result.apcaLc}`}
        onClick={(event) => {
          event.stopPropagation();
          edit(check.fgRole);
        }}
        className="cursor-pointer"
      >
        {check.result.wcagLevel} {check.result.ratio.toFixed(1)}
      </button>
      {!check.passes && (
        <button
          type="button"
          title="Smart Fix lightness"
          onClick={(event) => {
            event.stopPropagation();
            fix(check.id);
          }}
          className="inline-flex cursor-pointer items-center gap-0.5 rounded-full bg-indigo-500 px-1.5 py-0.5 font-sans text-[9px] font-semibold text-white hover:bg-indigo-400"
        >
          <Sparkles className="h-2.5 w-2.5" />
          Fix
        </button>
      )}
    </span>
  );
}
