import { useCallback, useRef, useState, type FormEvent } from 'react';
import { WandSparkles } from 'lucide-react';
import { isValidHex, normalizeHex } from '@/shared/color';
import { generateThemeFromBrand, useThemeStore } from '@/shared/theme';
import { Button, Popover, showToast } from '@/shared/ui';

const QUICK_SWATCHES = ['#4F46E5', '#0EA5E9', '#10B981', '#F59E0B', '#E11D48', '#8B5CF6'];

export function BrandGeneratorTrigger() {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);

  const primaryHex = useThemeStore((s) => s.tokens.light.primary);
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const replaceTokens = useThemeStore((s) => s.replaceTokens);

  const [brandInput, setBrandInput] = useState(primaryHex);
  const close = useCallback(() => setOpen(false), []);

  const validHex = isValidHex(brandInput) ? (normalizeHex(brandInput) ?? primaryHex) : null;

  const applyBrand = (hex: string) => {
    const generated = generateThemeFromBrand(hex, gamutTarget);
    replaceTokens(generated);
    setBrandInput(generated.light.primary);
    setOpen(false);
    showToast(`Generated Light & Dark theme from ${hex}`, 'success');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validHex) return;
    applyBrand(validHex);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setBrandInput(primaryHex);
          setOpen((prev) => !prev);
        }}
        title="Generate full Light & Dark palette from 1 brand HEX"
        className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--cp-border)] px-2 text-xs font-semibold text-[var(--cp-muted)] transition-colors hover:border-[var(--cp-primary)]/50 hover:text-[var(--cp-text)] cursor-pointer"
      >
        <WandSparkles className="h-3.5 w-3.5" />
        <span className="hidden lg:inline">From brand</span>
      </button>

      <Popover
        open={open}
        anchorRef={triggerRef}
        onClose={close}
        placement="right-start"
        offset={10}
        ariaLabel="Generate theme from brand color"
        className="w-72 p-3"
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <h3 className="font-display text-xs font-bold">1-Color Brand Generator</h3>
            <p className="text-[11px] text-[var(--cp-muted)]">
              Enter 1 brand HEX to build an accessible Light &amp; Dark palette.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label="Pick brand color"
              value={validHex ?? primaryHex}
              onChange={(e) => setBrandInput(e.target.value.toUpperCase())}
              className="h-8 w-9 shrink-0 cursor-pointer rounded-md border border-[var(--cp-border)] bg-transparent p-0.5"
            />
            <input
              type="text"
              aria-label="Brand HEX"
              value={brandInput}
              onChange={(e) => setBrandInput(e.target.value)}
              spellCheck={false}
              placeholder="#4F46E5"
              className="h-8 min-w-0 flex-1 rounded-md border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-2 font-mono text-xs text-[var(--cp-text)] focus:border-[var(--cp-primary)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                title={`Use ${swatch}`}
                onClick={() => applyBrand(swatch)}
                className="h-6 w-6 rounded-md border border-black/15 transition-transform hover:scale-110 cursor-pointer"
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={!validHex}>
            <WandSparkles className="h-3.5 w-3.5" />
            Generate Light &amp; Dark
          </Button>
        </form>
      </Popover>
    </>
  );
}
