import { LocateFixed, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { PREVIEW_ZOOM_MAX, PREVIEW_ZOOM_MIN, useThemeStore } from '@/shared/theme';
import { Tooltip } from '@/shared/ui';

const ICON_BUTTON =
  'inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--cp-muted)] transition-colors hover:bg-[var(--cp-surface-subtle)] hover:text-[var(--cp-text)] disabled:pointer-events-none disabled:opacity-40 cursor-pointer';

export interface PreviewZoomControlsProps {
  /** Whether the canvas has been panned or frames moved away from center. */
  isMoved?: boolean;
  onFit?: () => void;
}

/** Zooms, fits, and recenters the screens on the canvas; the studio chrome never moves. */
export function PreviewZoomControls({ isMoved = false, onFit }: PreviewZoomControlsProps) {
  const zoom = useThemeStore((s) => s.previewZoom);
  const resetPreviewView = useThemeStore((s) => s.resetPreviewView);
  const stepPreviewZoom = useThemeStore((s) => s.stepPreviewZoom);

  return (
    <div
      role="group"
      aria-label="Canvas zoom and position"
      className="inline-flex items-center rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface)] p-0.5 shadow-2xs"
    >
      <Tooltip label="Zoom out" shortcut="-">
        <button
          type="button"
          className={ICON_BUTTON}
          onClick={() => stepPreviewZoom(-1)}
          disabled={zoom <= PREVIEW_ZOOM_MIN}
          aria-label="Zoom out screens"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
      </Tooltip>

      <Tooltip label="Reset zoom & position" shortcut="0">
        <button
          type="button"
          onClick={resetPreviewView}
          aria-label={`Canvas zoom ${Math.round(zoom * 100)}%, click to reset view`}
          className="inline-flex h-7 min-w-12 items-center justify-center rounded-md px-1.5 font-mono text-xs font-semibold tabular-nums text-[var(--cp-text)] transition-colors hover:bg-[var(--cp-surface-subtle)] cursor-pointer"
        >
          {Math.round(zoom * 100)}%
        </button>
      </Tooltip>

      <Tooltip label="Zoom in" shortcut="+">
        <button
          type="button"
          className={ICON_BUTTON}
          onClick={() => stepPreviewZoom(1)}
          disabled={zoom >= PREVIEW_ZOOM_MAX}
          aria-label="Zoom in screens"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
      </Tooltip>

      <span className="mx-0.5 h-4 w-px bg-[var(--cp-border)]" aria-hidden="true" />

      {onFit && (
        <Tooltip label="Fit screens to canvas">
          <button
            type="button"
            className={ICON_BUTTON}
            onClick={onFit}
            aria-label="Fit screens to canvas"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </Tooltip>
      )}

      <Tooltip label="Recenter screens" shortcut="0" align="end">
        <button
          type="button"
          className={ICON_BUTTON}
          onClick={resetPreviewView}
          disabled={!isMoved && zoom === 1}
          aria-label="Recenter screens on canvas"
        >
          <LocateFixed className="h-3.5 w-3.5" />
        </button>
      </Tooltip>
    </div>
  );
}
