import { useState } from 'react';
import { AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import {
  smartFixLightness,
  smartFixTintedLightness,
  type CvdMode,
} from '@/shared/color';
import {
  auditThemeMode,
  useThemeStore,
  type AuditCheck,
  type ThemeMode,
  type ThemeModeTokens,
} from '@/shared/theme';
import { buildPreviewCssVars } from '../utils/buildPreviewCssVars';

export interface MiniUiTemplateProps {
  mode: ThemeMode;
  tokens: ThemeModeTokens;
  cvdMode: CvdMode;
  auditOverlay: boolean;
}

export function MiniUiTemplate({
  mode,
  tokens,
  cvdMode,
  auditOverlay,
}: MiniUiTemplateProps) {
  const [workspaceName, setWorkspaceName] = useState('acme-design-tokens');
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const setToken = useThemeStore((s) => s.setToken);
  const selectRole = useThemeStore((s) => s.selectRole);
  const setEditingMode = useThemeStore((s) => s.setEditingMode);

  const cssVars = buildPreviewCssVars(tokens, cvdMode);
  const report = auditThemeMode(tokens, cvdMode);

  const checkById = new Map<string, AuditCheck>(
    report.checks.map((item) => [item.id, item]),
  );

  const quickFix = (check: AuditCheck | undefined) => {
    if (!check || check.passes) return;
    const fix =
      check.kind === 'tinted-badge'
        ? smartFixTintedLightness(
            tokens[check.fgRole],
            tokens.surface,
            0.12,
            check.targetRatio,
            gamutTarget,
          )
        : smartFixLightness(
            tokens[check.fgRole],
            check.bgHex,
            check.targetRatio,
            gamutTarget,
          );
    setEditingMode(mode);
    setToken(mode, check.fgRole, fix.hex);
  };

  return (
    <div
      style={cssVars}
      className="rounded-2xl border border-[var(--pv-border)] bg-[var(--pv-bg)] text-[var(--pv-text)] shadow-sm overflow-hidden transition-colors"
    >
      {/* Mini App Navbar */}
      <nav
        className="flex items-center justify-between border-b border-[var(--pv-border)] bg-[var(--pv-surface)] px-4 py-2.5"
        aria-label={`${mode} preview navigation`}
      >
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: 'var(--pv-primary)' }}
          />
          <span className="font-display text-xs font-bold tracking-tight">Acme Cloud</span>
          <span className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase bg-[var(--pv-bg)] text-[var(--pv-muted)] border border-[var(--pv-border)]">
            {mode}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[var(--pv-muted)]">
          <span>Overview</span>
          <span className="font-semibold text-[var(--pv-primary)]">Publish</span>
        </div>
      </nav>

      {/* Main Card Content */}
      <div className="p-4 space-y-3.5">
        <div className="rounded-xl border border-[var(--pv-border)] bg-[var(--pv-surface)] p-4 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-[var(--pv-text)]">
                Release Environment
              </h3>
              <p className="mt-0.5 text-xs text-[var(--pv-muted)]">
                Verify legibility across surfaces, inputs, and status badges.
              </p>
            </div>
            {auditOverlay && (
              <InlineAuditPill
                check={checkById.get('text-on-surface')}
                onSelect={() => {
                  setEditingMode(mode);
                  selectRole('text');
                }}
                onFix={() => quickFix(checkById.get('text-on-surface'))}
              />
            )}
          </div>

          {/* Input Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={`preview-input-${mode}`}
                className="text-xs font-semibold text-[var(--pv-text)]"
              >
                Token namespace
              </label>
              {auditOverlay && (
                <InlineAuditPill
                  check={checkById.get('muted-on-surface')}
                  onSelect={() => {
                    setEditingMode(mode);
                    selectRole('muted');
                  }}
                  onFix={() => quickFix(checkById.get('muted-on-surface'))}
                />
              )}
            </div>
            <input
              id={`preview-input-${mode}`}
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="w-full rounded-lg border border-[var(--pv-border)] bg-[var(--pv-bg)] px-3 py-2 font-mono text-xs text-[var(--pv-text)] focus:outline-2 focus:outline-offset-1 focus:outline-[var(--pv-primary)]"
            />
            <p className="text-[11px] text-[var(--pv-muted)]">
              Published variables export directly to CSS & Tailwind v4.
            </p>
          </div>

          {/* Actions Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingMode(mode);
                  selectRole('primary');
                }}
                className="rounded-lg bg-[var(--pv-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--pv-on-primary)] transition-opacity hover:opacity-90 cursor-pointer"
              >
                Deploy Theme
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingMode(mode);
                  selectRole('border');
                }}
                className="rounded-lg border border-[var(--pv-border)] bg-[var(--pv-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--pv-text)] cursor-pointer"
              >
                Preview Diff
              </button>
            </div>
            {auditOverlay && (
              <InlineAuditPill
                check={checkById.get('onPrimary-on-primary')}
                onSelect={() => {
                  setEditingMode(mode);
                  selectRole('onPrimary');
                }}
                onFix={() => quickFix(checkById.get('onPrimary-on-primary'))}
              />
            )}
          </div>
        </div>

        {/* Status Badges & Inline Alert */}
        <div className="rounded-xl border border-[var(--pv-border)] bg-[var(--pv-surface)] p-3.5 space-y-3">
          <div className="flex items-center justify-between text-[11px] text-[var(--pv-muted)]">
            <span className="font-semibold">Status Hierarchy</span>
            {auditOverlay && (
              <span className="font-mono tabular-nums">
                {report.passCount}/{report.checks.length} checks passing
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge
              label="Synced"
              colorVar="var(--pv-success)"
              tintVar="var(--pv-success-tint)"
              check={auditOverlay ? checkById.get('success-badge') : undefined}
              onFix={() => quickFix(checkById.get('success-badge'))}
            />
            <StatusBadge
              label="Low Contrast"
              colorVar="var(--pv-warning)"
              tintVar="var(--pv-warning-tint)"
              check={auditOverlay ? checkById.get('warning-badge') : undefined}
              onFix={() => quickFix(checkById.get('warning-badge'))}
            />
            <StatusBadge
              label="Blocked"
              colorVar="var(--pv-danger)"
              tintVar="var(--pv-danger-tint)"
              check={auditOverlay ? checkById.get('danger-badge') : undefined}
              onFix={() => quickFix(checkById.get('danger-badge'))}
            />
          </div>

          <div
            role="status"
            style={{
              backgroundColor:
                report.failCount === 0
                  ? 'var(--pv-success-tint)'
                  : 'var(--pv-danger-tint)',
              borderColor:
                report.failCount === 0 ? 'var(--pv-success)' : 'var(--pv-danger)',
              color:
                report.failCount === 0 ? 'var(--pv-success)' : 'var(--pv-danger)',
            }}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-medium"
          >
            {report.failCount === 0 ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>
              {report.failCount === 0
                ? 'All semantic surfaces pass target WCAG contrast.'
                : `${report.failCount} color pair${report.failCount > 1 ? 's' : ''} need lightness adjustment.`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface InlineAuditPillProps {
  check?: AuditCheck;
  onSelect: () => void;
  onFix: () => void;
}

function InlineAuditPill({ check, onSelect, onFix }: InlineAuditPillProps) {
  if (!check) return null;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums shadow-2xs backdrop-blur-xs ${
        check.passes
          ? 'border-emerald-500/35 bg-emerald-950/80 text-emerald-200'
          : 'border-rose-500/45 bg-rose-950/85 text-rose-100'
      }`}
    >
      <button type="button" onClick={onSelect} className="cursor-pointer">
        {check.result.wcagLevel} {check.result.ratio.toFixed(1)}
      </button>
      {!check.passes && (
        <button
          type="button"
          onClick={onFix}
          title="Smart Fix Lightness"
          className="inline-flex items-center gap-0.5 rounded-full bg-indigo-500 px-1.5 py-0.5 font-sans text-[9px] font-semibold text-white hover:bg-indigo-400 cursor-pointer"
        >
          <Sparkles className="h-2.5 w-2.5" />
          Fix
        </button>
      )}
    </span>
  );
}

interface StatusBadgeProps {
  label: string;
  colorVar: string;
  tintVar: string;
  check?: AuditCheck;
  onFix: () => void;
}

function StatusBadge({ label, colorVar, tintVar, check, onFix }: StatusBadgeProps) {
  return (
    <span
      style={{ backgroundColor: tintVar, color: colorVar, borderColor: colorVar }}
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
    >
      <span>{label}</span>
      {check && (
        <button
          type="button"
          onClick={check.passes ? undefined : onFix}
          className={`rounded-full px-1.5 font-mono text-[9px] font-semibold tabular-nums ${
            check.passes
              ? 'bg-black/10'
              : 'bg-rose-600 text-white hover:bg-rose-500 cursor-pointer'
          }`}
        >
          {check.passes
            ? `${check.result.ratio.toFixed(1)}`
            : `Fix ${check.result.ratio.toFixed(1)}`}
        </button>
      )}
    </span>
  );
}
