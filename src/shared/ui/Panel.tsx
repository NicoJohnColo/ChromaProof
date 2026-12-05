import type { ReactNode } from 'react';

export interface PanelProps {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Panel({ title, action, children, className = '' }: PanelProps) {
  return (
    <section
      className={`rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] shadow-xs ${className}`}
    >
      {(title || action) && (
        <header className="flex items-center justify-between gap-2 border-b border-[var(--cp-border)] px-3.5 py-2.5">
          {title ? (
            <h2 className="font-display text-xs font-bold tracking-wide text-[var(--cp-text)]">
              {title}
            </h2>
          ) : (
            <span />
          )}
          {action}
        </header>
      )}
      <div className="p-3.5">{children}</div>
    </section>
  );
}
