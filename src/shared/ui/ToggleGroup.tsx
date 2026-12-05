import type { ReactNode } from 'react';

export interface ToggleOption<T extends string> {
  value: T;
  label: ReactNode;
  /** Accessible name & native tooltip (required for icon-only options). */
  title?: string;
}

export interface ToggleGroupProps<T extends string> {
  value: T;
  options: readonly ToggleOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  fullWidth?: boolean;
}

export function ToggleGroup<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  fullWidth = false,
}: ToggleGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`items-center rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] p-0.5 ${
        fullWidth ? 'flex w-full' : 'inline-flex'
      }`}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            title={option.title}
            aria-label={option.title}
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`inline-flex h-7 items-center justify-center gap-1 rounded-md px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              fullWidth ? 'flex-1' : ''
            } ${
              active
                ? 'bg-[var(--cp-surface)] text-[var(--cp-text)] shadow-xs'
                : 'text-[var(--cp-muted)] hover:text-[var(--cp-text)]'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
