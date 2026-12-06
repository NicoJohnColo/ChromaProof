import { useCallback, useRef, useState, type FormEvent } from 'react';
import { BookmarkPlus, Check, ChevronDown, Trash } from 'lucide-react';
import { THEME_PRESETS, useThemeStore, type ThemePreset } from '@/shared/theme';
import { Button, Popover, showToast } from '@/shared/ui';

export function PresetMenu() {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState('');

  const activePresetId = useThemeStore((s) => s.activePresetId);
  const savedThemes = useThemeStore((s) => s.savedThemes);
  const applyPreset = useThemeStore((s) => s.applyPreset);
  const saveCurrentTheme = useThemeStore((s) => s.saveCurrentTheme);
  const deleteSavedTheme = useThemeStore((s) => s.deleteSavedTheme);

  const close = useCallback(() => setOpen(false), []);

  const allPresets = [...THEME_PRESETS, ...savedThemes];
  const activePreset = allPresets.find((preset) => preset.id === activePresetId);

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    saveCurrentTheme(trimmed);
    setNameDraft('');
    showToast(`Saved "${trimmed}"`, 'success');
  };

  const renderPresetRow = (preset: ThemePreset, removable: boolean) => {
    const selected = preset.id === activePresetId;
    return (
      <div
        key={preset.id}
        className={`flex items-center gap-1 rounded-lg px-1.5 py-1 transition-colors ${
          selected ? 'bg-[var(--cp-surface-subtle)]' : 'hover:bg-[var(--cp-surface-subtle)]'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            applyPreset(preset.id);
            setOpen(false);
          }}
          className="flex min-w-0 flex-1 items-start gap-2.5 px-1 py-1 text-left cursor-pointer"
        >
          <span className="mt-0.5 flex shrink-0 -space-x-1">
            {[preset.tokens.light.bg, preset.tokens.light.primary, preset.tokens.dark.bg].map(
              (hex, i) => (
                <span
                  key={i}
                  className="h-3 w-3 rounded-full border border-black/15"
                  style={{ backgroundColor: hex }}
                />
              ),
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold">{preset.name}</span>
            <span className="block truncate text-[11px] text-[var(--cp-muted)]">
              {preset.description}
            </span>
          </span>
          {selected && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cp-primary)]" />}
        </button>

        {removable && (
          <button
            type="button"
            aria-label={`Delete ${preset.name}`}
            title="Delete saved theme"
            onClick={() => {
              deleteSavedTheme(preset.id);
              showToast(`Removed "${preset.name}"`);
            }}
            className="shrink-0 rounded p-1 text-[var(--cp-muted)] hover:bg-[var(--cp-surface)] hover:text-rose-500 cursor-pointer"
          >
            <Trash className="h-3 w-3" />
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Theme presets and saved themes"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-8 w-full items-center justify-between gap-1.5 rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface)] px-2.5 text-xs font-semibold text-[var(--cp-text)] transition-colors hover:bg-[var(--cp-surface-subtle)] cursor-pointer"
      >
        <span className="truncate">{activePreset ? activePreset.name : 'Custom theme'}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60" />
      </button>

      <Popover
        open={open}
        anchorRef={triggerRef}
        onClose={close}
        placement="bottom-start"
        offset={6}
        ariaLabel="Presets and saved themes"
        className="w-76 p-2"
      >
        <div className="space-y-2">
          <div>
            <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--cp-muted)]">
              Starter presets
            </p>
            <div className="space-y-0.5">
              {THEME_PRESETS.map((preset) => renderPresetRow(preset, false))}
            </div>
          </div>

          {savedThemes.length > 0 && (
            <div className="border-t border-[var(--cp-border)] pt-2">
              <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--cp-muted)]">
                Saved themes
              </p>
              <div className="max-h-40 space-y-0.5 overflow-y-auto">
                {savedThemes.map((preset) => renderPresetRow(preset, true))}
              </div>
            </div>
          )}

          <form
            onSubmit={handleSave}
            className="flex items-center gap-1.5 border-t border-[var(--cp-border)] pt-2"
          >
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Save current theme as…"
              aria-label="Save current theme name"
              className="h-7 min-w-0 flex-1 rounded-md border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-2 text-xs text-[var(--cp-text)] placeholder:text-[var(--cp-muted)] focus:border-[var(--cp-primary)] focus:outline-none"
            />
            <Button type="submit" size="sm" variant="primary" disabled={!nameDraft.trim()}>
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save
            </Button>
          </form>
        </div>
      </Popover>
    </>
  );
}
