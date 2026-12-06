import { useEffect } from 'react';
import {
  Code2,
  Columns2,
  Contrast,
  Moon,
  Redo2,
  Sun,
  Undo2,
} from 'lucide-react';
import { TokenRail } from '@/features/color-editor';
import { AuditDrawer, AuditScorePill } from '@/features/contrast-audit';
import { CvdMenu } from '@/features/cvd-simulator';
import { ImageExtractTrigger } from '@/features/image-extract';
import { LivePreviewCanvas } from '@/features/live-preview';
import { ThemeExportModal } from '@/features/theme-export';
import { useThemeStore, type PreviewViewMode } from '@/shared/theme';
import {
  Button,
  ToggleGroup,
  Tooltip,
  showToast,
  type ToggleOption,
} from '@/shared/ui';

export interface StudioShellProps {
  onGoHome?: () => void;
}

const PREVIEW_MODE_OPTIONS: readonly ToggleOption<PreviewViewMode>[] = [
  { value: 'light', label: <Sun className="h-3.5 w-3.5" />, title: 'Light preview (D)' },
  { value: 'dark', label: <Moon className="h-3.5 w-3.5" />, title: 'Dark preview (D)' },
  { value: 'split', label: <Columns2 className="h-3.5 w-3.5" />, title: 'Split view (S)' },
];

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

export function StudioShell({ onGoHome }: StudioShellProps) {
  const previewMode = useThemeStore((s) => s.previewMode);
  const editingMode = useThemeStore((s) => s.editingMode);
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
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;

      if (event.metaKey || event.ctrlKey) {
        if (event.key.toLowerCase() === 'z') {
          event.preventDefault();
          if (event.shiftKey) redo();
          else undo();
        }
        return;
      }

      if (event.altKey) return;
      const key = event.key.toLowerCase();

      if (key === 'd') {
        event.preventDefault();
        setPreviewMode(previewMode === 'dark' ? 'light' : 'dark');
      } else if (key === 's') {
        event.preventDefault();
        setPreviewMode(previewMode === 'split' ? editingMode : 'split');
      } else if (key === 'x') {
        event.preventDefault();
        toggleAuditOverlay();
        showToast(auditOverlay ? 'X-Ray pins hidden' : 'X-Ray pins visible');
      } else if (key === 'e') {
        event.preventDefault();
        setExportModalOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    undo,
    redo,
    previewMode,
    editingMode,
    auditOverlay,
    setPreviewMode,
    toggleAuditOverlay,
    setExportModalOpen,
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--cp-bg)] text-[var(--cp-text)] lg:h-screen lg:overflow-hidden">
      {/* Minimal 56px Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--cp-border)] bg-[var(--cp-surface)]/95 px-4 backdrop-blur-xs">
        {/* Wordmark placeholder — custom logo goes here later */}
        <button
          type="button"
          onClick={onGoHome}
          title="Back to overview"
          className="flex items-center gap-2 rounded-lg px-1 py-0.5 text-left transition-opacity hover:opacity-80 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] text-[11px] font-bold text-[var(--cp-text)]"
          >
            ◆
          </span>
          <span className="font-display text-sm font-extrabold tracking-tight">
            ChromaProof
          </span>
        </button>

        <div className="flex items-center gap-2">
          <ToggleGroup
            ariaLabel="Preview mode"
            value={previewMode}
            options={PREVIEW_MODE_OPTIONS}
            onChange={setPreviewMode}
          />

          <CvdMenu />
          <AuditScorePill />

          <div className="hidden items-center gap-1 sm:flex">
            <Tooltip label="Undo" shortcut="⌘Z">
              <Button
                variant="ghost"
                size="icon"
                onClick={undo}
                disabled={!canUndo}
                aria-label="Undo color change"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </Button>
            </Tooltip>
            <Tooltip label="Redo" shortcut="⌘⇧Z">
              <Button
                variant="ghost"
                size="icon"
                onClick={redo}
                disabled={!canRedo}
                aria-label="Redo color change"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </Button>
            </Tooltip>
            <Tooltip label="Studio backdrop">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleStudioDark}
                aria-label="Toggle neutral studio backdrop"
              >
                <Contrast className="h-3.5 w-3.5" />
              </Button>
            </Tooltip>
          </div>

          <Tooltip label="Export tokens" shortcut="E" align="end">
            <Button variant="primary" size="sm" onClick={() => setExportModalOpen(true)}>
              <Code2 className="h-3.5 w-3.5" />
              Export
            </Button>
          </Tooltip>
        </div>
      </header>

      {/* 2-Column Studio Body: Slim Token Rail + Artboard Preview Stage */}
      <div className="flex min-h-0 flex-1">
        <TokenRail bottomSlot={<ImageExtractTrigger />} />

        <main className="cp-canvas-grid flex-1 overflow-auto p-4 pb-24 lg:flex lg:flex-col lg:p-8 lg:pb-8">
          <div className="my-auto w-full">
            <LivePreviewCanvas />
          </div>
        </main>
      </div>

      <AuditDrawer />
      <ThemeExportModal />
    </div>
  );
}
