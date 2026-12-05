import type { ReactNode } from 'react';

export interface BadgeProps {
  tone?: 'neutral' | 'pass' | 'warn' | 'fail' | 'accent';
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<NonNullable<BadgeProps['tone']>, string> = {
  neutral:
    'bg-[var(--cp-surface-subtle)] text-[var(--cp-muted)] border-[var(--cp-border)]',
  pass: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
  warn: 'bg-amber-500/12 text-amber-800 border-amber-500/30 dark:text-amber-300',
  fail: 'bg-rose-500/12 text-rose-700 border-rose-500/30 dark:text-rose-300',
  accent:
    'bg-[var(--cp-primary)]/12 text-[var(--cp-primary)] border-[var(--cp-primary)]/30',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
