import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Code2,
  Columns2,
  Contrast,
  Keyboard,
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
import { PREVIEW_SCREENS, useThemeStore, type PreviewViewMode } from '@/shared/theme';
import {
  Button,
  ChromaLogo,
  Kbd,
  Popover,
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

const SHORTCUTS = [
  { keys: ['1', '–', '4'], label: 'Switch preview screen' },
  { keys: ['D'], label: 'Toggle Light / Dark preview' },
  { keys: ['S'], label: 'Toggle Split view' },
  { keys: ['M'], label: 'Toggle Desktop / Mobile width' },
  { keys: ['X'], label: 'Toggle X-Ray contrast pins' },
  { keys: ['C'], label: 'Hold to compare previous theme' },
  { keys: ['E'], label: 'Open Import / Export modal' },
  { keys: ['Space'], label: 'Hold + drag to pan canvas' },
  { keys: ['+', '-', '0'], label: 'Zoom or reset canvas' },
  { keys: ['⌘Z', '⌘⇧Z'], label: 'Undo / Redo' },
] as const;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

const WHEEL_ZOOM_INTERVAL_MS = 120;

export function StudioShell({ onGoHome }: StudioShellProps) {
  const previewMode = useThemeStore((s) => s.previewMode);
  const previewViewport = useThemeStore((s) => s.previewViewport);
  const editingMode = useThemeStore((s) => s.editingMode);
  const auditOverlay = useThemeStore((s) => s.auditOverlay);
  const canUndo = useThemeStore((s) => s.past.length > 0);
  const canRedo = useThemeStore((s) => s.future.length > 0);

  const setPreviewMode = useThemeStore((s) => s.setPreviewMode);
  const setPreviewViewport = useThemeStore((s) => s.setPreviewViewport);
  const setActiveScreen = useThemeStore((s) => s.setActiveScreen);
  const stepPreviewZoom = useThemeStore((s) => s.stepPreviewZoom);
  const resetPreviewView = useThemeStore((s) => s.resetPreviewView);
  const toggleStudioDark = useThemeStore((s) => s.toggleStudioDark);
  const toggleAuditOverlay = useThemeStore((s) => s.toggleAuditOverlay);
  const setExportModalOpen = useThemeStore((s) => s.setExportModalOpen);
  const undo = useThemeStore((s) => s.undo);
  const redo = useThemeStore((s) => s.redo);

  const shellRef = useRef<HTMLDivElement | null>(null);
  const shortcutsRef = useRef<HTMLButtonElement | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const closeShortcuts = useCallback(() => setShortcutsOpen(false), []);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    let lastStep = 0;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastStep < WHEEL_ZOOM_INTERVAL_MS) return;
      lastStep = now;
      stepPreviewZoom(event.deltaY < 0 ? 1 : -1);
    };

    shell.addEventListener('wheel', onWheel, { passive: false });
    return () => shell.removeEventListener('wheel', onWheel);
  }, [stepPreviewZoom]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();

      if (event.metaKey || event.ctrlKey) {
        if (key === '=' || key === '+') {
          event.preventDefault();
          stepPreviewZoom(1);
          return;
        }
        if (key === '-') {
          event.preventDefault();
          stepPreviewZoom(-1);
          return;
        }
        if (key === '0') {
          event.preventDefault();
          resetPreviewView();
          return;
        }
        if (key === 'z' && !isTypingTarget(event.target)) {
          event.preventDefault();
          if (event.shiftKey) redo();
          else undo();
        }
        return;
      }

      if (isTypingTarget(event.target) || event.altKey) return;

      const screen = PREVIEW_SCREENS.find((item) => item.shortcut === key);
      if (screen) {
        event.preventDefault();
        setActiveScreen(screen.id);
        return;
      }

      if (key === '=' || key === '+') {
        event.preventDefault();
        stepPreviewZoom(1);
      } else if (key === '-') {
        event.preventDefault();
        stepPreviewZoom(-1);
      } else if (key === '0') {
        event.preventDefault();
        resetPreviewView();
      } else if (key === 'd') {
        event.preventDefault();
        setPreviewMode(previewMode === 'dark' ? 'light' : 'dark');
      } else if (key === 's') {
        event.preventDefault();
        setPreviewMode(previewMode === 'split' ? editingMode : 'split');
      } else if (key === 'm') {
        event.preventDefault();
        setPreviewViewport(previewViewport === 'desktop' ? 'mobile' : 'desktop');
      } else if (key === 'x') {
        event.preventDefault();
        toggleAuditOverlay();
        showToast(auditOverlay ? 'X-Ray pins hidden' : 'X-Ray pins visible');
      } else if (key === 'e') {
        event.preventDefault();
        setExportModalOpen(true);
      } else if (event.key === '?') {
        event.preventDefault();
        setShortcutsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    undo,
    redo,
    previewMode,
    previewViewport,
    editingMode,
    auditOverlay,
    setPreviewMode,
    setPreviewViewport,
    setActiveScreen,
    stepPreviewZoom,
    resetPreviewView,
    toggleAuditOverlay,
    setExportModalOpen,
  ]);

  return (
    <div
      ref={shellRef}
      className="flex h-dvh flex-col overflow-hidden bg-[var(--cp-bg)] text-[var(--cp-text)]"
    >
      {/* Minimal 56px Top Bar */}
      <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--cp-border)] bg-[var(--cp-surface)]/95 px-4 backdrop-blur-xs">
        <button
          type="button"
          onClick={onGoHome}
          title="Back to overview"
          className="rounded-lg px-1 py-0.5 text-left transition-opacity hover:opacity-80 cursor-pointer"
        >
          <ChromaLogo size="sm" />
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
            <Tooltip label="Shortcuts" shortcut="?">
              <Button
                ref={shortcutsRef}
                variant="ghost"
                size="icon"
                onClick={() => setShortcutsOpen((prev) => !prev)}
                aria-label="Keyboard shortcuts"
                aria-expanded={shortcutsOpen}
              >
                <Keyboard className="h-3.5 w-3.5" />
              </Button>
            </Tooltip>
          </div>

          <Tooltip label="Import or Export CSS & tokens" shortcut="E" align="end">
            <Button variant="primary" size="sm" onClick={() => setExportModalOpen(true)}>
              <Code2 className="h-3.5 w-3.5" />
              Export
            </Button>
          </Tooltip>
        </div>
      </header>

      {/* 2-Column Studio Body: Slim Token Rail + Interactive Canvas Stage */}
      <div className="flex min-h-0 flex-1">
        <TokenRail bottomSlot={<ImageExtractTrigger />} />

        <main className="min-h-0 flex-1 overflow-hidden pb-14 lg:pb-0">
          <LivePreviewCanvas />
        </main>
      </div>

      <Popover
        open={shortcutsOpen}
        anchorRef={shortcutsRef}
        onClose={closeShortcuts}
        placement="bottom-end"
        offset={8}
        ariaLabel="Keyboard shortcuts"
        className="w-72 p-3"
      >
        <h3 className="mb-2 font-display text-xs font-bold text-[var(--cp-text)]">
          Keyboard &amp; Canvas Shortcuts
        </h3>
        <ul className="space-y-1.5">
          {SHORTCUTS.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-between gap-2 text-[11px]"
            >
              <span className="text-[var(--cp-muted)]">{item.label}</span>
              <span className="flex items-center gap-0.5">
                {item.keys.map((k) => (
                  <Kbd key={k}>{k}</Kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </Popover>

      <AuditDrawer />
      <ThemeExportModal />
    </div>
  );
}
