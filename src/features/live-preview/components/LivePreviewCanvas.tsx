import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { MousePointerClick } from 'lucide-react';
import { useThemeStore, type ThemeMode } from '@/shared/theme';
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

export function LivePreviewCanvas() {
  const resetTick = useThemeStore((s) => s.previewViewResetTick);
  return <CanvasStage key={resetTick} />;
}

function CanvasStage() {
  const previewMode = useThemeStore((s) => s.previewMode);
  const zoom = useThemeStore((s) => s.previewZoom);
  const split = previewMode === 'split';

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragTarget | null>(null);

  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [frameOffsets, setFrameOffsets] = useState<Record<ThemeMode, Point>>({
    light: { x: 0, y: 0 },
    dark: { x: 0, y: 0 },
  });
  const [topFrame, setTopFrame] = useState<ThemeMode>('dark');
  const [draggingMode, setDraggingMode] = useState<ThemeMode | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [spacePressed, setSpacePressed] = useState(false);

  const isMoved =
    pan.x !== 0 ||
    pan.y !== 0 ||
    frameOffsets.light.x !== 0 ||
    frameOffsets.light.y !== 0 ||
    frameOffsets.dark.x !== 0 ||
    frameOffsets.dark.y !== 0;

  // Hold Space to pan the canvas from anywhere (Figma-style hand tool).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || isTypingTarget(event.target)) return;
      event.preventDefault();
      setSpacePressed(true);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') setSpacePressed(false);
    };
    const onBlur = () => setSpacePressed(false);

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

  const renderFrame = (mode: ThemeMode) => {
    const offset = frameOffsets[mode];
    return (
      <div
        key={mode}
        data-canvas-frame="true"
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          zIndex: topFrame === mode ? 20 : 10,
        }}
        className={`pointer-events-auto relative shrink-0 select-auto ${
          split
            ? 'h-[min(66dvh,560px)] w-[min(88vw,560px)]'
            : 'h-[min(72dvh,600px)] w-[min(92vw,920px)]'
        } ${spacePressed ? 'pointer-events-none' : ''}`}
      >
        <PreviewSite
          mode={mode}
          isDragging={draggingMode === mode}
          onTitleBarPointerDown={(e) => beginFrameDrag(mode, e)}
        />
      </div>
    );
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      {/* Pinned preview bar: screen tabs and zoom/recenter stay fixed */}
      <div className="z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--cp-border)] bg-[var(--cp-bg)]/90 px-4 py-2.5 backdrop-blur-xs lg:px-6">
        <PreviewScreenTabs />
        <div className="flex items-center gap-3">
          <p className="hidden items-center gap-1.5 text-[11px] font-medium text-[var(--cp-muted)] xl:flex">
            <MousePointerClick className="h-3.5 w-3.5" />
            Drag canvas or window bar to move · Click element to edit
          </p>
          <PreviewZoomControls isMoved={isMoved} />
        </div>
      </div>

      {/* Interactive Pan + Zoom Artboard */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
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
