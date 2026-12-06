import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import type { ThemeRole } from '@/shared/theme';
import { usePick, usePreview } from '../previewContext';

/* Small themed building blocks shared by every mini-website screen.
 * All colors come from the isolated --pv-* variables, and each block is click-to-edit. */

export function PvCard({
  children,
  className = '',
  highlight = false,
}: {
  children: ReactNode;
  className?: string;
  highlight?: boolean;
}) {
  const pick = usePick();
  return (
    <div
      {...pick(highlight ? 'primary' : 'surface')}
      className={`rounded-xl border bg-[var(--pv-surface)] ${
        highlight ? 'border-2 border-[var(--pv-primary)]' : 'border-[var(--pv-border)]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function PvButton({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  onClick,
  className = '',
  children,
}: {
  variant?: 'primary' | 'secondary' | 'inverse';
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  type?: 'button' | 'submit';
  /** When provided the button acts (e.g. navigates) instead of selecting its token. */
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}) {
  const { edit } = usePreview();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (onClick) onClick();
    else edit(variant === 'secondary' ? 'border' : 'primary');
  };

  const variantClass =
    variant === 'primary'
      ? 'border-transparent bg-[var(--pv-primary)] text-[var(--pv-on-primary)]'
      : variant === 'inverse'
        ? 'border-transparent bg-[var(--pv-on-primary)] text-[var(--pv-primary)]'
        : 'border-[var(--pv-border)] bg-[var(--pv-surface)] text-[var(--pv-text)]';

  return (
    <button
      type={type}
      data-pick={variant === 'secondary' ? 'border' : 'primary'}
      onClick={handleClick}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border font-semibold transition-opacity hover:opacity-90 ${
        size === 'sm' ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-sm'
      } ${fullWidth ? 'w-full' : ''} ${variantClass} ${className}`}
    >
      {children}
    </button>
  );
}

export type PvBadgeTone = 'success' | 'warning' | 'danger' | 'primary' | 'neutral';

export function PvBadge({
  tone,
  children,
  className = '',
}: {
  tone: PvBadgeTone;
  children: ReactNode;
  className?: string;
}) {
  const pick = usePick();
  const role: ThemeRole = tone === 'neutral' ? 'muted' : tone;

  const style: CSSProperties =
    tone === 'primary'
      ? { backgroundColor: 'var(--pv-primary)', color: 'var(--pv-on-primary)' }
      : tone === 'neutral'
        ? { backgroundColor: 'var(--pv-bg)', color: 'var(--pv-muted)' }
        : { backgroundColor: `var(--pv-${tone}-tint)`, color: `var(--pv-${tone})` };

  return (
    <span
      {...pick(role)}
      style={style}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${
        tone === 'neutral' ? 'border border-[var(--pv-border)]' : ''
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function BrandMark({ className = '' }: { className?: string }) {
  const pick = usePick();
  return (
    <span
      {...pick('primary')}
      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--pv-primary)] text-[11px] font-extrabold text-[var(--pv-on-primary)] ${className}`}
    >
      A
    </span>
  );
}
