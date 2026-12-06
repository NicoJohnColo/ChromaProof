import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';

export type PopoverPlacement = 'right-start' | 'bottom-start' | 'bottom-end';

export interface PopoverProps {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  placement?: PopoverPlacement;
  offset?: number;
  ariaLabel?: string;
  /** CSS selector for elements whose pointerdown switches popover content instead of closing it. */
  ignoreOutsideSelector?: string;
  className?: string;
  children: ReactNode;
}

const VIEWPORT_MARGIN = 8;

/**
 * Portal-based floating panel anchored to an element. Positions itself inside the
 * viewport (flipping when needed) and closes on outside pointer-down or Escape.
 */
export function Popover({
  open,
  anchorRef,
  onClose,
  placement = 'bottom-start',
  offset = 8,
  ariaLabel,
  ignoreOutsideSelector,
  className = '',
  children,
}: PopoverProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const anchor = anchorRef.current;
    if (!panel || !anchor) return;

    const position = () => {
      const a = anchor.getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let top: number;
      let left: number;

      if (placement === 'right-start' && a.right + offset + p.width <= vw - VIEWPORT_MARGIN) {
        top = a.top;
        left = a.right + offset;
      } else {
        top = a.bottom + offset;
        left = placement === 'bottom-end' ? a.right - p.width : a.left;
        if (top + p.height > vh - VIEWPORT_MARGIN && a.top - offset - p.height >= VIEWPORT_MARGIN) {
          top = a.top - offset - p.height;
        }
      }

      const maxLeft = vw - p.width - VIEWPORT_MARGIN;
      const maxTop = vh - p.height - VIEWPORT_MARGIN;
      panel.style.left = `${Math.max(VIEWPORT_MARGIN, Math.min(left, maxLeft))}px`;
      panel.style.top = `${Math.max(VIEWPORT_MARGIN, Math.min(top, maxTop))}px`;
    };

    position();
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open, anchorRef, placement, offset]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      if (ignoreOutsideSelector && target instanceof Element && target.closest(ignoreOutsideSelector)) {
        return;
      }
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, anchorRef, ignoreOutsideSelector]);

  if (!open) return null;

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-label={ariaLabel}
      style={{ position: 'fixed' }}
      className={`cp-pop z-50 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] text-[var(--cp-text)] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.25)] ${className}`}
    >
      {children}
    </div>,
    document.body,
  );
}
