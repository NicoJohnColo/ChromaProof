import type { ReactNode } from 'react';

export interface TooltipProps {
  label: string;
  shortcut?: string;
  align?: 'center' | 'end';
  children: ReactNode;
}

/** Lightweight hover/focus tooltip rendered below its trigger. */
export function Tooltip({ label, shortcut, align = 'center', children }: TooltipProps) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute top-full z-50 mt-2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-[11px] font-medium text-zinc-50 opacity-0 shadow-lg transition-opacity delay-300 duration-150 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100 dark:bg-zinc-100 dark:text-zinc-900 ${
          align === 'end' ? 'right-0' : 'left-1/2 -translate-x-1/2'
        }`}
      >
        {label}
        {shortcut && (
          <span className="rounded bg-white/15 px-1 font-mono text-[10px] dark:bg-black/10">
            {shortcut}
          </span>
        )}
      </span>
    </span>
  );
}
