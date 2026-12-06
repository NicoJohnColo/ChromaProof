import type { PointerEvent, ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { PREVIEW_SCREENS, type ThemeMode } from '@/shared/theme';
import { usePreview } from '../previewContext';

export interface BrowserFrameProps {
  mode: ThemeMode;
  onTitleBarPointerDown?: (event: PointerEvent<HTMLDivElement>) => void;
  isDragging?: boolean;
  children: ReactNode;
}

/**
 * Browser window chrome around the themed `--pv-*` mini-website.
 * Grabbing the top window bar drags the screen across the studio canvas.
 */
export function BrowserFrame({
  mode,
  onTitleBarPointerDown,
  isDragging = false,
  children,
}: BrowserFrameProps) {
  const { screen, cssVars } = usePreview();
  const meta = PREVIEW_SCREENS.find((item) => item.id === screen);

  return (
    <figure
      className={`m-0 flex h-full min-h-0 flex-col overflow-hidden rounded-xl border bg-[var(--cp-surface)] transition-shadow ${
        isDragging
          ? 'border-[var(--cp-primary)]/50 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.35)]'
          : 'border-[var(--cp-border)] shadow-[0_12px_36px_-14px_rgba(0,0,0,0.28)]'
      }`}
    >
      <div
        onPointerDown={onTitleBarPointerDown}
        title="Drag to move screen"
        className="flex shrink-0 cursor-grab items-center gap-3 border-b border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-3 py-2 select-none active:cursor-grabbing"
      >
        <div aria-hidden="true" className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md border border-[var(--cp-border)] bg-[var(--cp-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--cp-muted)]">
          <Lock className="h-3 w-3 shrink-0" />
          <span className="truncate">acme.app{meta?.path ?? '/'}</span>
        </div>

        <span className="shrink-0 rounded-md border border-[var(--cp-border)] bg-[var(--cp-surface)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--cp-muted)]">
          {mode}
        </span>
      </div>

      <div
        style={cssVars}
        className="@container flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--pv-bg)] font-sans text-[var(--pv-text)]"
      >
        {children}
      </div>
    </figure>
  );
}
