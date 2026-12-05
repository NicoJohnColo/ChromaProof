import type { ReactNode } from 'react';

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-1 font-mono text-[10px] font-medium text-[var(--cp-muted)]">
      {children}
    </kbd>
  );
}
