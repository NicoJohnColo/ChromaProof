import { useEffect } from 'react';
import {
  Code2,
  Moon,
  Palette,
  Redo2,
  ScanEye,
  Sun,
  Undo2,
} from 'lucide-react';
import { ColorEditorPanel } from '@/features/color-editor';
import { ContrastAuditPanel } from '@/features/contrast-audit';
import { CvdSimulatorBar } from '@/features/cvd-simulator';
import { ImageExtractPanel } from '@/features/image-extract';
import { LivePreviewCanvas } from '@/features/live-preview';
import { ThemeExportModal } from '@/features/theme-export';
import { useThemeStore, type PreviewViewMode } from '@/shared/theme';
import { Button, ToggleGroup } from '@/shared/ui';

const PREVIEW_MODES: ReadonlyArray<{ value: PreviewViewMode; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'split', label: 'Split' },
];

export function StudioShell() {
  const previewMode = useThemeStore((s) => s.previewMode);
  const studioDark = useThemeStore((s) => s.studioDark);
  const auditOverlay = useThemeStore((s) => s.auditOverlay);
  const canUndo = useThemeStore((s) => s.past.length > 0);
  const canRedo = useThemeStore((s) => s.future.length > 0);

  const setPreviewMode = useThemeStore((s) => s.setPreviewMode);
  const toggleStudioDark = useThemeStore((s) => s.toggleStudioDark);
  const toggleAuditOverlay = useThemeStore((s) => s.toggleAuditOverlay);
  const setExportModalOpen = useThemeStore((s) => s.setExportModalOpen);
  const undo = useThemeStore((s) => s.undo);
  const redo = useThemeStore((s) => s.redo);

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-studio-theme',
      studioDark ? 'dark' : 'light',
    );
  }, [studioDark]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.key.toLowerCase() !== 'z') return;

      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      event.preventDefault();
      if (event.shiftKey) {
        redo();
      } else {
        undo();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  return (
    <div className="min-h-screen bg-[var(--cp-bg)] text-[var(--cp-text)]">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--cp-border)] bg-[var(--cp-surface)]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--cp-primary)] text-[var(--cp-on-primary)]">
              <Palette className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-display text-base font-extrabold leading-tight tracking-tight">
                ChromaProof
              </h1>
              <p className="text-[11px] text-[var(--cp-muted)]">
                OKLCH Live Theme & Contrast Studio
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup
              ariaLabel="Preview layout mode"
              value={previewMode}
              options={PREVIEW_MODES}
              onChange={setPreviewMode}
            />

            <Button
              variant={auditOverlay ? 'primary' : 'secondary'}
              size="sm"
              onClick={toggleAuditOverlay}
              title="Toggle inline contrast badges on preview"
            >
              <ScanEye className="h-3.5 w-3.5" />
              X-Ray
            </Button>

            <div className="flex items-center gap-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={undo}
                disabled={!canUndo}
                aria-label="Undo color change"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={redo}
                disabled={!canRedo}
                aria-label="Redo color change"
                title="Redo (Ctrl+Shift+Z)"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={toggleStudioDark}
              aria-label="Toggle studio neutral backdrop"
              title="Switch ChromaProof studio backdrop (Light / Dark neutral)"
            >
              {studioDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setExportModalOpen(true)}
            >
              <Code2 className="h-3.5 w-3.5" />
              Export
            </Button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 lg:grid-cols-[340px_1fr]">
        <aside className="space-y-3">
          <ColorEditorPanel />
          <ImageExtractPanel />
        </aside>

        <section className="space-y-4">
          <CvdSimulatorBar />
          <LivePreviewCanvas />
          <ContrastAuditPanel />
        </section>
      </main>

      <ThemeExportModal />
    </div>
  );
}
