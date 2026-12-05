import type { ReactNode } from 'react';

export interface ToggleOption<T extends string> {
  value: T;
  label: ReactNode;
}

export interface ToggleGroupProps<T extends string> {
  value: T;
  options: readonly ToggleOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function ToggleGroup<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: ToggleGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] p-0.5"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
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
