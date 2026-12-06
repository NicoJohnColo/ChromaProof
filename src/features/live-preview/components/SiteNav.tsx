import type { MouseEvent } from 'react';
import type { PreviewScreen } from '@/shared/theme';
import { usePick, usePreview } from '../previewContext';
import { BrandMark, PvButton } from './kit';

const LINKS: ReadonlyArray<{ id: PreviewScreen; label: string }> = [
  { id: 'landing', label: 'Product' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'dashboard', label: 'Dashboard' },
];

/** Marketing-site navbar shared by the Landing, Login and Pricing screens. */
export function SiteNav() {
  const { screen, navigate } = usePreview();
  const pick = usePick();

  const go = (target: PreviewScreen) => (event: MouseEvent) => {
    event.stopPropagation();
    navigate(target);
  };

  return (
    <header
      {...pick('surface')}
      className="z-10 flex shrink-0 items-center justify-between gap-3 border-b border-[var(--pv-border)] bg-[var(--pv-surface)] px-4 py-3 @xl:px-6"
    >
      <button
        type="button"
        onClick={go('landing')}
        className="flex cursor-pointer items-center gap-2"
      >
        <BrandMark />
        <span className="font-display text-sm font-extrabold tracking-tight text-[var(--pv-text)]">
          Acme
        </span>
      </button>

      <nav aria-label="Mini-site navigation" className="hidden items-center gap-5 text-xs @xl:flex">
        {LINKS.map((link) => (
          <button
            key={link.id}
            type="button"
            onClick={go(link.id)}
            className={`cursor-pointer transition-colors ${
              screen === link.id
                ? 'font-bold text-[var(--pv-text)]'
                : 'font-semibold text-[var(--pv-muted)]'
            }`}
          >
            {link.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={go('login')}
          className="cursor-pointer px-1.5 text-xs font-semibold text-[var(--pv-text)]"
        >
          Log in
        </button>
        <PvButton size="sm" onClick={() => navigate('pricing')}>
          Get started
        </PvButton>
      </div>
    </header>
  );
}
