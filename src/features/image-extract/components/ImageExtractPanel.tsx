import { useRef, useState, type ChangeEvent, type ClipboardEvent } from 'react';
import { ImagePlus } from 'lucide-react';
import { THEME_ROLE_META, useThemeStore } from '@/shared/theme';
import { Button, Panel } from '@/shared/ui';
import { extractPaletteFromFile } from '../utils/extractColorsFromImage';

export function ImageExtractPanel() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [swatches, setSwatches] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const selectedRole = useThemeStore((s) => s.selectedRole);
  const editingMode = useThemeStore((s) => s.editingMode);
  const setToken = useThemeStore((s) => s.setToken);

  const activeLabel =
    THEME_ROLE_META.find((r) => r.role === selectedRole)?.label ?? selectedRole;

  const processFile = async (file: File) => {
    setError(null);
    try {
      const extracted = await extractPaletteFromFile(file);
      setSwatches(extracted);
    } catch {
      setError('Unsupported or unreadable image file.');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const imageItem = [...e.clipboardData.items].find((item) =>
      item.type.startsWith('image/'),
    );
    const file = imageItem?.getAsFile();
    if (file) {
      void processFile(file);
    }
  };

  return (
    <Panel
      title="Image Swatch Picker"
      action={
        <Button size="sm" variant="secondary" onClick={() => inputRef.current?.click()}>
          <ImagePlus className="h-3.5 w-3.5" />
          Upload
        </Button>
      }
    >
      <div
        onPaste={handlePaste}
        tabIndex={0}
        className="rounded-lg border border-dashed border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] p-2.5 text-center focus:border-[var(--cp-primary)] focus:outline-none"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <p className="text-[11px] text-[var(--cp-muted)]">
          Upload or focus here & paste (Ctrl+V) an image to pull swatches locally.
        </p>

        {error && <p className="mt-1.5 text-[11px] text-rose-500">{error}</p>}

        {swatches.length > 0 && (
          <div className="mt-2.5">
            <p className="mb-1.5 text-[10px] text-[var(--cp-muted)]">
              Click a swatch to assign to <strong>{activeLabel}</strong> ({editingMode}):
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {swatches.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  title={`Apply ${hex} to ${activeLabel}`}
                  onClick={() => setToken(editingMode, selectedRole, hex)}
                  className="h-6 w-6 rounded-md border border-[var(--cp-border)] cursor-pointer transition-transform hover:scale-110"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}
