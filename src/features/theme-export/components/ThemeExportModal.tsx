import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Link2, X } from 'lucide-react';
import { encodeThemeShareHash, useThemeStore } from '@/shared/theme';
import { Button, ToggleGroup, showToast } from '@/shared/ui';
import { formatThemeExport, type ExportFormat } from '../utils/formatThemeExport';

export function ThemeExportModal() {
  const exportModalOpen = useThemeStore((s) => s.exportModalOpen);
  const setExportModalOpen = useThemeStore((s) => s.setExportModalOpen);
  const tokens = useThemeStore((s) => s.tokens);

  const [format, setFormat] = useState<ExportFormat>('tailwind');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const codeTimerRef = useRef<number | null>(null);
  const urlTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!exportModalOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExportModalOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exportModalOpen, setExportModalOpen]);

  useEffect(() => {
    return () => {
      if (codeTimerRef.current !== null) window.clearTimeout(codeTimerRef.current);
      if (urlTimerRef.current !== null) window.clearTimeout(urlTimerRef.current);
    };
  }, []);

  if (!exportModalOpen) return null;

  const code = formatThemeExport(tokens, format);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      showToast('Copied tokens to clipboard', 'success');
      if (codeTimerRef.current !== null) window.clearTimeout(codeTimerRef.current);
      codeTimerRef.current = window.setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      showToast('Clipboard access blocked', 'error');
    }
  };

  const handleCopyShareUrl = async () => {
    try {
      const hash = encodeThemeShareHash(tokens);
      window.history.replaceState(null, '', hash);
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      showToast('Share link copied', 'success');
      if (urlTimerRef.current !== null) window.clearTimeout(urlTimerRef.current);
      urlTimerRef.current = window.setTimeout(() => setCopiedUrl(false), 1600);
    } catch {
      showToast('Clipboard access blocked', 'error');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export Light and Dark Theme Tokens"
      onClick={() => setExportModalOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-[var(--cp-border)] bg-[var(--cp-surface)] shadow-xl overflow-hidden"
      >
        <header className="flex items-center justify-between border-b border-[var(--cp-border)] px-4 py-3">
          <div>
            <h2 className="font-display text-sm font-bold text-[var(--cp-text)]">
              Export Theme Tokens
            </h2>
            <p className="text-xs text-[var(--cp-muted)]">
              Ready-to-paste Light & Dark OKLCH tokens.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Close export modal"
            onClick={() => setExportModalOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </header>

        <div className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ToggleGroup
              ariaLabel="Export token format"
              value={format}
              onChange={setFormat}
              options={[
                { value: 'tailwind', label: 'Tailwind v4' },
                { value: 'css', label: 'CSS Variables' },
                { value: 'shadcn', label: 'shadcn/ui' },
              ]}
            />
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => void handleCopyShareUrl()}>
                {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                {copiedUrl ? 'Link Copied' : 'Copy Share Link'}
              </Button>
              <Button variant="primary" size="sm" onClick={() => void handleCopyCode()}>
                {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCode ? 'Copied' : 'Copy Tokens'}
              </Button>
            </div>
          </div>

          <pre className="max-h-96 overflow-auto rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] p-3.5 font-mono text-[11px] leading-relaxed text-[var(--cp-text)]">
            <code>{code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
