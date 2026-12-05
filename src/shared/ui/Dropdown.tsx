import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Popover, type PopoverPlacement } from './Popover';

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  leading?: ReactNode;
}

export interface DropdownProps<T extends string> {
  value: T | null;
  options: readonly DropdownOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  /** Content rendered inside the trigger button. */
  trigger: ReactNode;
  placement?: PopoverPlacement;
  active?: boolean;
  fullWidth?: boolean;
  menuClassName?: string;
}

export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  trigger,
  placement = 'bottom-start',
  active = false,
  fullWidth = false,
  menuClassName = 'w-64',
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
          fullWidth ? 'w-full justify-between' : ''
        } ${
          active
            ? 'border-[var(--cp-primary)]/40 bg-[var(--cp-primary)]/10 text-[var(--cp-primary)]'
            : 'border-[var(--cp-border)] bg-[var(--cp-surface)] text-[var(--cp-text)] hover:bg-[var(--cp-surface-subtle)]'
        }`}
      >
        <span className="inline-flex min-w-0 items-center gap-1.5 truncate">{trigger}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60" />
      </button>

      <Popover
        open={open}
        anchorRef={triggerRef}
        onClose={close}
        placement={placement}
        offset={6}
        ariaLabel={ariaLabel}
        className={`p-1 ${menuClassName}`}
      >
        <div role="menu" aria-label={ariaLabel}>
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  selected ? 'bg-[var(--cp-surface-subtle)]' : 'hover:bg-[var(--cp-surface-subtle)]'
                }`}
              >
                {option.leading && <span className="mt-0.5 shrink-0">{option.leading}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold">{option.label}</span>
                  {option.description && (
                    <span className="mt-0.5 block text-[11px] leading-snug text-[var(--cp-muted)]">
                      {option.description}
                    </span>
                  )}
                </span>
                {selected && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cp-primary)]" />}
              </button>
            );
          })}
        </div>
      </Popover>
    </>
  );
}
