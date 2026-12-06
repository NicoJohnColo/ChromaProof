import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
} from 'react';
import { ImagePlus, Upload, WandSparkles } from 'lucide-react';
import {
  mapExtractedSwatchesToTheme,
  THEME_ROLE_META,
  useThemeStore,
  type ThemeRole,
} from '@/shared/theme';
import { Button, Popover, showToast } from '@/shared/ui';
import { extractPaletteFromFile } from '../utils/extractColorsFromImage';

export function ImageExtractTrigger() {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [open, setOpen] = useState(false);
  const [swatches, setSwatches] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const selectedRole = useThemeStore((s) => s.selectedRole);
  const editingMode = useThemeStore((s) => s.editingMode);
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const selectRole = useThemeStore((s) => s.selectRole);
  const setToken = useThemeStore((s) => s.setToken);
  const replaceTokens = useThemeStore((s) => s.replaceTokens);

  const close = useCallback(() => setOpen(false), []);

  const activeLabel =
    THEME_ROLE_META.find((r) => r.role === selectedRole)?.label ?? selectedRole;

  const processFile = async (file: File) => {
    setError(null);
    try {
      const extracted = await extractPaletteFromFile(file);
      setSwatches(extracted);
      if (extracted.length === 0) {
        setError('No readable pixels found in this image.');
      }
    } catch {
      setError('Unsupported or unreadable image file.');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
    e.target.value = '';
  };

  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const imageItem = [...e.clipboardData.items].find((item) =>
      item.type.startsWith('image/'),
    );
    const file = imageItem?.getAsFile();
    if (file) void processFile(file);
  };

  const handleAutoMapTheme = () => {
    if (swatches.length === 0) return;
    const theme = mapExtractedSwatchesToTheme(swatches, gamutTarget);
    replaceTokens(theme);
    setOpen(false);
    showToast('Built accessible Light & Dark theme from image', 'success');
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        title="Extract colors from an image"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--cp-border)] px-2 text-xs font-semibold text-[var(--cp-muted)] transition-colors hover:border-[var(--cp-primary)]/50 hover:text-[var(--cp-text)] cursor-pointer"
      >
        <ImagePlus className="h-3.5 w-3.5" />
        <span className="hidden lg:inline">From image</span>
      </button>

      <Popover
        open={open}
        anchorRef={triggerRef}
        onClose={close}
        placement="right-start"
        offset={10}
        ariaLabel="Extract swatches from image"
        className="w-72 p-3"
      >
        <div onPaste={handlePaste} tabIndex={0} className="space-y-3 focus:outline-none">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-xs font-bold">From image</h3>
              <p className="text-[11px] text-[var(--cp-muted)]">
                Upload or paste (Ctrl+V) locally.
              </p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => inputRef.current?.click()}>
              <Upload className="h-3.5 w-3.5" />
              Upload
            </Button>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex items-center justify-between gap-2 text-[11px]">
            <label htmlFor="cp-extract-role" className="font-medium text-[var(--cp-muted)]">
              Apply to ({editingMode}):
            </label>
            <select
              id="cp-extract-role"
              value={selectedRole}
              onChange={(e) => selectRole(e.target.value as ThemeRole)}
              className="rounded-md border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-2 py-1 text-xs font-medium text-[var(--cp-text)] focus:border-[var(--cp-primary)] focus:outline-none"
            >
              {THEME_ROLE_META.map((meta) => (
                <option key={meta.role} value={meta.role}>
                  {meta.label}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-[11px] text-rose-500">{error}</p>}

          {swatches.length > 0 ? (
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {swatches.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    title={`Apply ${hex} to ${activeLabel}`}
                    onClick={() => {
                      setToken(editingMode, selectedRole, hex);
                      showToast(`Applied ${hex} to ${activeLabel}`, 'success');
                    }}
                    className="h-7 w-7 rounded-lg border border-black/15 transition-transform hover:scale-110 cursor-pointer"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <Button variant="primary" size="sm" className="w-full" onClick={handleAutoMapTheme}>
                <WandSparkles className="h-3.5 w-3.5" />
                Build accessible theme
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="w-full rounded-lg border border-dashed border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-3 py-4 text-center text-[11px] text-[var(--cp-muted)] cursor-pointer hover:border-[var(--cp-primary)]/50"
            >
              Click to pick an image or press Ctrl+V
            </button>
          )}
        </div>
      </Popover>
    </>
  );
}
