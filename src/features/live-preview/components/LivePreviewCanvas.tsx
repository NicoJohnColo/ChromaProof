import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type UIEvent,
} from 'react';
import { ArrowLeftRight, Monitor, MousePointerClick, Smartphone } from 'lucide-react';
import {
  PREVIEW_ZOOM_MIN,
  THEME_ROLE_META,
  useThemeStore,
  type PreviewViewport,
  type ThemeMode,
  type ThemeRole,
} from '@/shared/theme';
import { ToggleGroup, Tooltip, type ToggleOption } from '@/shared/ui';
import { PreviewScreenTabs } from './PreviewScreenTabs';
import { PreviewSite } from './PreviewSite';
import { PreviewZoomControls } from './PreviewZoomControls';

interface Point {
  x: number;
  y: number;
}

type DragTarget =
  | { kind: 'pan'; startX: number; startY: number; origin: Point }
  | { kind: 'frame'; mode: ThemeMode; startX: number; startY: number; origin: Point };

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

const ROLE_LABEL_BY_ID = new Map<ThemeRole, string>(
  THEME_ROLE_META.map((item) => [item.role, item.label]),
);

const VIEWPORT_OPTIONS: readonly ToggleOption<PreviewViewport>[] = [
  { value: 'desktop', label: <Monitor className="h-3.5 w-3.5" />, title: 'Desktop width (M)' },
  { value: 'mobile', label: <Smartphone className="h-3.5 w-3.5" />, title: 'Mobile 390px (M)' },
];

export function LivePreviewCanvas() {
  const resetTick = useThemeStore((s) => s.previewViewResetTick);
  return <CanvasStage key={resetTick} />;
}

function CanvasStage() {
  const tokens = useThemeStore((s) => s.tokens);
  const past = useThemeStore((s) => s.past);
  const importBaseline = useThemeStore((s) => s.importBaseline);
  const previewMode = useThemeStore((s) => s.previewMode);
  const previewViewport = useThemeStore((s) => s.previewViewport);
  const zoom = useThemeStore((s) => s.previewZoom);
  const setPreviewZoom = useThemeStore((s) => s.setPreviewZoom);
  const setPreviewViewport = useThemeStore((s) => s.setPreviewViewport);

  const split = previewMode === 'split';
  const mobile = previewViewport === 'mobile';
  const compareTokens = importBaseline ?? past[past.length - 1] ?? null;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragTarget | null>(null);
  const syncingScrollRef = useRef(false);

  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [frameOffsets, setFrameOffsets] = useState<Record<ThemeMode, Point>>({
    light: { x: 0, y: 0 },
    dark: { x: 0, y: 0 },
  });
  const [topFrame, setTopFrame] = useState<ThemeMode>('dark');
  const [draggingMode, setDraggingMode] = useState<ThemeMode | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [spacePressed, setSpacePressed] = useState(false);
  const [holdingCompare, setHoldingCompare] = useState(false);
  const [hoveredPick, setHoveredPick] = useState<{ mode: ThemeMode; role: ThemeRole } | null>(
    null,
  );

  const isMoved =
    pan.x !== 0 ||
    pan.y !== 0 ||
    frameOffsets.light.x !== 0 ||
    frameOffsets.light.y !== 0 ||
    frameOffsets.dark.x !== 0 ||
    frameOffsets.dark.y !== 0;

  const fitScreensToCanvas = useCallback(
    (onlyShrink = false) => {
      const stage = stageRef.current;
      if (!stage) return;
      const stageW = stage.clientWidth;
      const stageH = stage.clientHeight;
      if (stageW === 0 || stageH === 0) return;

      const naturalW = mobile ? (split ? 804 : 390) : split ? 1104 : 920;
      const naturalH = mobile ? 680 : split ? 560 : 600;
      const rawFit = Math.min((stageW - 48) / naturalW, (stageH - 48) / naturalH);
      const stepped = Math.max(
        PREVIEW_ZOOM_MIN,
        Math.min(1, Math.floor(rawFit * 20) / 20),
      );

      if (onlyShrink && stepped >= useThemeStore.getState().previewZoom) return;
      setPan({ x: 0, y: 0 });
      setFrameOffsets({ light: { x: 0, y: 0 }, dark: { x: 0, y: 0 } });
      setPreviewZoom(stepped);
    },
    [split, mobile, setPreviewZoom],
  );

  // Auto-shrink Split View smoothly if both frames would clip on narrower screens.
  useEffect(() => {
    if (previewMode !== 'split') return;
    const raf = window.requestAnimationFrame(() => fitScreensToCanvas(true));
    return () => window.cancelAnimationFrame(raf);
  }, [previewMode, previewViewport, fitScreensToCanvas]);

  // Hold Space to pan the canvas from anywhere; hold C to blink Compare Original.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (event.code === 'Space') {
        event.preventDefault();
        setSpacePressed(true);
      } else if (event.key.toLowerCase() === 'c' && !event.metaKey && !event.ctrlKey) {
        setHoldingCompare(true);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') setSpacePressed(false);
      if (event.key.toLowerCase() === 'c') setHoldingCompare(false);
    };
    const onBlur = () => {
      setSpacePressed(false);
      setHoldingCompare(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Scroll over empty dotted canvas background pans the canvas; scrolling inside a webpage
  // scrolls that webpage normally.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-pv-scroll="true"]')) return;

      event.preventDefault();
      setPan((prev) => ({
        x: prev.x - event.deltaX,
        y: prev.y - event.deltaY,
      }));
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, []);

  const beginPan = (event: ReactPointerEvent<HTMLElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    dragRef.current = {
      kind: 'pan',
      startX: event.clientX,
      startY: event.clientY,
      origin: pan,
    };
    setIsPanning(true);
    stage.setPointerCapture(event.pointerId);
  };

  const beginFrameDrag = (mode: ThemeMode, event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || spacePressed) return;
    const stage = stageRef.current;
    if (!stage) return;
    event.stopPropagation();
    dragRef.current = {
      kind: 'frame',
      mode,
      startX: event.clientX,
      startY: event.clientY,
      origin: frameOffsets[mode],
    };
    setTopFrame(mode);
    setDraggingMode(mode);
    stage.setPointerCapture(event.pointerId);
  };

  const handleStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button === 1 || spacePressed) {
      event.preventDefault();
      beginPan(event);
      return;
    }
    if (event.button !== 0) return;

    const target = event.target as HTMLElement;
    if (target.closest('[data-canvas-frame="true"]')) return;
    beginPan(event);
  };

  const handleStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const active = dragRef.current;
    if (!active) return;

    const dx = event.clientX - active.startX;
    const dy = event.clientY - active.startY;

    if (active.kind === 'pan') {
      setPan({ x: active.origin.x + dx, y: active.origin.y + dy });
    } else {
      setFrameOffsets((prev) => ({
        ...prev,
        [active.mode]: {
          x: active.origin.x + dx / zoom,
          y: active.origin.y + dy / zoom,
        },
      }));
    }
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setIsPanning(false);
    setDraggingMode(null);
    if (stageRef.current?.hasPointerCapture(event.pointerId)) {
      stageRef.current.releasePointerCapture(event.pointerId);
    }
  };

  const handleStagePointerOver = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current || spacePressed) return;
    const target = event.target as HTMLElement | null;
    const pickEl = target?.closest('[data-pick]') as HTMLElement | null;
    const frameEl = target?.closest('[data-frame-mode]') as HTMLElement | null;
    const role = pickEl?.getAttribute('data-pick') as ThemeRole | null;
    const mode = frameEl?.getAttribute('data-frame-mode') as ThemeMode | null;

    if (role && mode) {
      setHoveredPick((prev) =>
        prev?.mode === mode && prev.role === role ? prev : { mode, role },
      );
    } else {
      setHoveredPick(null);
    }
  };

  // Sync vertical scroll between Light and Dark frames in Split View.
  const handleStageScrollCapture = (event: UIEvent<HTMLDivElement>) => {
    if (!split || syncingScrollRef.current) return;
    const source = event.target as HTMLElement | null;
    if (!source?.matches('[data-pv-scroll="true"]')) return;

    const sourceFrame = source.closest('[data-frame-mode]') as HTMLElement | null;
    const sourceMode = sourceFrame?.getAttribute('data-frame-mode') as ThemeMode | null;
    if (!sourceMode) return;

    const otherMode: ThemeMode = sourceMode === 'light' ? 'dark' : 'light';
    const otherScroller = stageRef.current?.querySelector(
      `[data-frame-mode="${otherMode}"] [data-pv-scroll="true"]`,
    ) as HTMLElement | null;
    if (!otherScroller) return;

    syncingScrollRef.current = true;
    otherScroller.scrollTop = source.scrollTop;
    window.requestAnimationFrame(() => {
      syncingScrollRef.current = false;
    });
  };

  const renderFrame = (mode: ThemeMode) => {
    const offset = frameOffsets[mode];
    const sizeClass = mobile
      ? 'h-[min(74dvh,680px)] w-[390px]'
      : split
        ? 'h-[min(66dvh,560px)] w-[min(88vw,540px)]'
        : 'h-[min(72dvh,600px)] w-[min(92vw,920px)]';

    return (
      <div
        key={mode}
        data-canvas-frame="true"
        data-frame-mode={mode}
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          zIndex: topFrame === mode ? 20 : 10,
        }}
        className={`pointer-events-auto relative shrink-0 select-auto transition-[width,height] duration-150 ${sizeClass} ${
          spacePressed ? 'pointer-events-none' : ''
        }`}
      >
        <PreviewSite
          mode={mode}
          overrideTokens={holdingCompare && compareTokens ? compareTokens[mode] : undefined}
          isDragging={draggingMode === mode}
          onTitleBarPointerDown={(e) => beginFrameDrag(mode, e)}
        />
      </div>
    );
  };

  const hoveredHex = hoveredPick ? tokens[hoveredPick.mode][hoveredPick.role] : null;
  const hoveredLabel = hoveredPick ? ROLE_LABEL_BY_ID.get(hoveredPick.role) : null;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      {/* Pinned preview bar: screen tabs, hover/compare, viewport toggle, and zoom/fit */}
      <div className="z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--cp-border)] bg-[var(--cp-bg)]/90 px-4 py-2.5 backdrop-blur-xs lg:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <PreviewScreenTabs />
          <ToggleGroup
            ariaLabel="Viewport width"
            value={previewViewport}
            options={VIEWPORT_OPTIONS}
            onChange={setPreviewViewport}
          />
        </div>

        <div className="flex items-center gap-2.5">
          {holdingCompare && compareTokens ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              Showing previous palette
            </span>
          ) : hoveredPick && hoveredHex && hoveredLabel ? (
            <span className="hidden items-center gap-1.5 rounded-full border border-[var(--cp-border)] bg-[var(--cp-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--cp-text)] xl:inline-flex">
              <span
                className="h-2.5 w-2.5 rounded-full border border-black/15"
                style={{ backgroundColor: hoveredHex }}
              />
              Edit {hoveredLabel}
              <span className="font-mono text-[10px] text-[var(--cp-muted)]">{hoveredHex}</span>
            </span>
          ) : (
            <p className="hidden items-center gap-1.5 text-[11px] font-medium text-[var(--cp-muted)] xl:flex">
              <MousePointerClick className="h-3.5 w-3.5" />
              Drag canvas or window bar to move · Click element to edit
            </p>
          )}

          {compareTokens && (
            <Tooltip label="Hold to compare previous" shortcut="C">
              <button
                type="button"
                onPointerDown={() => setHoldingCompare(true)}
                onPointerUp={() => setHoldingCompare(false)}
                onPointerLeave={() => setHoldingCompare(false)}
                onPointerCancel={() => setHoldingCompare(false)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors select-none cursor-pointer ${
                  holdingCompare
                    ? 'border-[var(--cp-primary)] bg-[var(--cp-primary)]/10 text-[var(--cp-primary)]'
                    : 'border-[var(--cp-border)] bg-[var(--cp-surface)] text-[var(--cp-text)] hover:bg-[var(--cp-surface-subtle)]'
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Compare</span>
              </button>
            </Tooltip>
          )}

          <PreviewZoomControls isMoved={isMoved} onFit={() => fitScreensToCanvas(false)} />
        </div>
      </div>

      {/* Interactive Pan + Zoom Artboard */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerOver={handleStagePointerOver}
        onPointerLeave={() => setHoveredPick(null)}
        onScrollCapture={handleStageScrollCapture}
        style={{
          backgroundImage: 'radial-gradient(var(--cp-grid-dot) 1px, transparent 1px)',
          backgroundSize: `${16 * zoom}px ${16 * zoom}px`,
          backgroundPosition: `${pan.x}px ${pan.y}px`,
        }}
        className={`relative flex-1 overflow-hidden select-none ${
          isPanning || spacePressed ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
          className="pointer-events-none flex h-full w-full items-center justify-center p-6"
        >
          <div className={split ? 'flex items-center gap-6' : 'flex items-center justify-center'}>
            {(previewMode === 'light' || split) && renderFrame('light')}
            {(previewMode === 'dark' || split) && renderFrame('dark')}
          </div>
        </div>
      </div>
    </div>
  );
}
