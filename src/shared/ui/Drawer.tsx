import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Non-modal right-side drawer. The page stays interactive so users can watch the
 * preview update while working through the drawer contents.
 */
export function Drawer({ open, onClose, title, description, footer, children }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <aside
      role="complementary"
      aria-label={typeof title === 'string' ? title : undefined}
      className="cp-drawer fixed top-14 right-0 bottom-0 z-40 flex w-[360px] max-w-full flex-col border-l border-[var(--cp-border)] bg-[var(--cp-surface)] text-[var(--cp-text)] shadow-[-16px_0_40px_-24px_rgba(0,0,0,0.35)]"
    >
      <header className="flex items-start justify-between gap-3 border-b border-[var(--cp-border)] px-4 py-3">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-bold">{title}</h2>
          {description && (
            <p className="mt-0.5 text-[11px] text-[var(--cp-muted)]">{description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="-mr-1 rounded-md p-1 text-[var(--cp-muted)] transition-colors hover:bg-[var(--cp-surface-subtle)] hover:text-[var(--cp-text)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">{children}</div>
      {footer && (
        <footer className="border-t border-[var(--cp-border)] px-4 py-3">{footer}</footer>
      )}
    </aside>,
    document.body,
  );
}
