import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Link2, Sparkles, X } from 'lucide-react';
import {
  computeThemeSmartFixes,
  encodeThemeShareHash,
  useThemeStore,
} from '@/shared/theme';
import { Badge, Button, ToggleGroup, showToast } from '@/shared/ui';
import {
  diffThemeTokens,
  formatThemeExport,
  type ExportColorNotation,
  type ExportFormat,
} from '../utils/formatThemeExport';
import { parseCssTokens } from '../utils/parseCssImport';

type ModalTab = 'export' | 'import';

const SAMPLE_IMPORT_PLACEHOLDER = `:root {
  --color-bg: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-text: #0F172A;
  --color-muted: #94A3B8;
  --color-primary: #60A5FA;
  --color-on-primary: #FFFFFF;
}`;

export function ThemeExportModal() {
  const exportModalOpen = useThemeStore((s) => s.exportModalOpen);
  const setExportModalOpen = useThemeStore((s) => s.setExportModalOpen);
  const tokens = useThemeStore((s) => s.tokens);
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const importBaseline = useThemeStore((s) => s.importBaseline);
  const replaceTokens = useThemeStore((s) => s.replaceTokens);
  const setImportBaseline = useThemeStore((s) => s.setImportBaseline);
  const setAuditDrawerOpen = useThemeStore((s) => s.setAuditDrawerOpen);

  const [tab, setTab] = useState<ModalTab>('export');
  const [format, setFormat] = useState<ExportFormat>('tailwind');
  const [notation, setNotation] = useState<ExportColorNotation>('oklch');
  const [cssDraft, setCssDraft] = useState('');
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

  const code = formatThemeExport(tokens, format, notation);
  const parsed = cssDraft.trim() ? parseCssTokens(cssDraft, gamutTarget) : null;
  const repairDiffs = importBaseline ? diffThemeTokens(importBaseline, tokens) : [];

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

  const handleDownload = () => {
    const ext = format === 'json' ? 'json' : 'css';
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chromaproof-tokens.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded chromaproof-tokens.${ext}`, 'success');
  };

  const applyImport = (autoFix: boolean) => {
    if (!parsed || parsed.matchedCount === 0) return;
    setImportBaseline(parsed.tokens);
    if (autoFix) {
      const { tokens: fixed, fixedCount } = computeThemeSmartFixes(parsed.tokens, gamutTarget);
      replaceTokens(fixed);
      setExportModalOpen(false);
      setAuditDrawerOpen(true);
      showToast(
        fixedCount > 0
          ? `Imported & fixed ${fixedCount} contrast ${fixedCount === 1 ? 'issue' : 'issues'}`
          : 'Imported CSS tokens (all checks pass)',
        'success',
      );
      return;
    }

    replaceTokens(parsed.tokens);
    setExportModalOpen(false);
    setAuditDrawerOpen(true);
    showToast(
      parsed.derivedDark
        ? `Imported ${parsed.matchedCount} tokens (Dark derived)`
        : `Imported ${parsed.matchedCount} CSS tokens`,
      'success',
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Import or Export Light and Dark Theme Tokens"
      onClick={() => setExportModalOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-[var(--cp-border)] bg-[var(--cp-surface)] shadow-xl overflow-hidden"
      >
        <header className="flex items-center justify-between gap-3 border-b border-[var(--cp-border)] px-4 py-3">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-sm font-bold text-[var(--cp-text)]">
              Theme Code
            </h2>
            <ToggleGroup
              ariaLabel="Import or Export"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'export', label: 'Export' },
                { value: 'import', label: 'Import CSS' },
              ]}
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Close modal"
            onClick={() => setExportModalOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </header>

        {tab === 'export' ? (
          <div className="space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <ToggleGroup
                  ariaLabel="Export token format"
                  value={format}
                  onChange={setFormat}
                  options={[
                    { value: 'tailwind', label: 'Tailwind v4' },
                    { value: 'css', label: 'CSS' },
                    { value: 'light-dark', label: 'light-dark()' },
                    { value: 'shadcn', label: 'shadcn/ui' },
                    { value: 'json', label: 'JSON' },
                  ]}
                />
                {format !== 'json' && (
                  <ToggleGroup
                    ariaLabel="Color notation"
                    value={notation}
                    onChange={setNotation}
                    options={[
                      { value: 'oklch', label: 'OKLCH' },
                      { value: 'hex', label: 'HEX' },
                    ]}
                  />
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleCopyShareUrl()}
                >
                  {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                  {copiedUrl ? 'Link Copied' : 'Share'}
                </Button>
                <Button variant="secondary" size="sm" onClick={handleDownload}>
                  <Download className="h-3.5 w-3.5" />
                </Button>
                <Button variant="primary" size="sm" onClick={() => void handleCopyCode()}>
                  {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedCode ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>

            {repairDiffs.length > 0 && (
              <div className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[var(--cp-text)]">
                    Changes since CSS import ({repairDiffs.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setImportBaseline(null)}
                    className="text-[var(--cp-muted)] hover:text-[var(--cp-text)] cursor-pointer"
                  >
                    Clear diff
                  </button>
                </div>
                <div className="flex max-h-20 flex-wrap gap-1.5 overflow-y-auto">
                  {repairDiffs.map((entry) => (
                    <span
                      key={`${entry.mode}-${entry.role}`}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--cp-border)] bg-[var(--cp-surface)] px-2 py-0.5 font-mono text-[10px]"
                    >
                      <span className="text-[var(--cp-muted)]">
                        {entry.mode}.{entry.role}:
                      </span>
                      <span className="line-through opacity-60">{entry.fromHex}</span>
                      <span>→</span>
                      <span className="font-semibold">{entry.toHex}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <pre className="max-h-96 overflow-auto rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] p-3.5 font-mono text-[11px] leading-relaxed text-[var(--cp-text)]">
              <code>{code}</code>
            </pre>
          </div>
        ) : (
          <div className="space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[var(--cp-muted)]">
                Paste <code className="font-mono">:root</code> /{' '}
                <code className="font-mono">.dark</code> CSS variables, Tailwind{' '}
                <code className="font-mono">@theme</code>, or{' '}
                <code className="font-mono">shadcn/ui</code> tokens.
              </p>
              {parsed && (
                <Badge tone={parsed.matchedCount > 0 ? 'pass' : 'warn'}>
                  {parsed.matchedCount > 0
                    ? `Matched ${parsed.matchedCount} token${parsed.matchedCount === 1 ? '' : 's'}${
                        parsed.derivedDark ? ' · Dark auto-derived' : ''
                      }`
                    : 'No matching tokens found'}
                </Badge>
              )}
            </div>

            <textarea
              value={cssDraft}
              onChange={(e) => setCssDraft(e.target.value)}
              placeholder={SAMPLE_IMPORT_PLACEHOLDER}
              rows={11}
              spellCheck={false}
              className="w-full rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] p-3 font-mono text-xs text-[var(--cp-text)] placeholder:text-[var(--cp-muted)]/60 focus:border-[var(--cp-primary)] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setCssDraft(SAMPLE_IMPORT_PLACEHOLDER)}
                className="text-xs font-semibold text-[var(--cp-primary)] hover:underline cursor-pointer"
              >
                Load sample broken CSS
              </button>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!parsed || parsed.matchedCount === 0}
                  onClick={() => applyImport(false)}
                >
                  Apply to Studio
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!parsed || parsed.matchedCount === 0}
                  onClick={() => applyImport(true)}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Apply &amp; Fix Contrast
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
