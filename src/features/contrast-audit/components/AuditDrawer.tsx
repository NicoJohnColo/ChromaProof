import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ScanEye, Sparkles } from 'lucide-react';
import {
  auditThemeMode,
  computeSingleCheckFix,
  computeThemeSmartFixes,
  useThemeStore,
  type ThemeMode,
} from '@/shared/theme';
import {
  Badge,
  Button,
  Drawer,
  Kbd,
  ToggleGroup,
  showToast,
} from '@/shared/ui';

export function AuditDrawer() {
  const open = useThemeStore((s) => s.auditDrawerOpen);
  const setOpen = useThemeStore((s) => s.setAuditDrawerOpen);

  const tokens = useThemeStore((s) => s.tokens);
  const editingMode = useThemeStore((s) => s.editingMode);
  const cvdMode = useThemeStore((s) => s.cvdMode);
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const auditOverlay = useThemeStore((s) => s.auditOverlay);

  const setToken = useThemeStore((s) => s.setToken);
  const replaceTokens = useThemeStore((s) => s.replaceTokens);
  const editToken = useThemeStore((s) => s.editToken);
  const toggleAuditOverlay = useThemeStore((s) => s.toggleAuditOverlay);

  const [tabOverride, setTabOverride] = useState<ThemeMode | null>(null);
  const activeMode = tabOverride ?? editingMode;

  const lightReport = auditThemeMode(tokens.light, cvdMode);
  const darkReport = auditThemeMode(tokens.dark, cvdMode);
  const report = activeMode === 'light' ? lightReport : darkReport;
  const totalFails = lightReport.failCount + darkReport.failCount;

  const sortedChecks = [...report.checks].sort(
    (a, b) => Number(a.passes) - Number(b.passes),
  );

  const handleFixAll = () => {
    const { tokens: fixed, fixedCount } = computeThemeSmartFixes(tokens, gamutTarget);
    if (fixedCount === 0) return;
    replaceTokens(fixed);
    showToast(
      `Fixed ${fixedCount} contrast ${fixedCount === 1 ? 'issue' : 'issues'}`,
      'success',
    );
  };

  return (
    <Drawer
      open={open}
      onClose={() => {
        setTabOverride(null);
        setOpen(false);
      }}
      title="Contrast Audit"
      description="WCAG 2.1 & APCA Lc across Light and Dark tokens."
      footer={
        totalFails > 0 ? (
          <Button variant="primary" className="w-full" onClick={handleFixAll}>
            <Sparkles className="h-3.5 w-3.5" />
            Smart Fix All ({totalFails} {totalFails === 1 ? 'issue' : 'issues'})
          </Button>
        ) : (
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            All Light & Dark pairs pass target contrast
          </div>
        )
      }
    >
      <div className="space-y-3">
        <ToggleGroup
          ariaLabel="Inspect Light or Dark audit"
          value={activeMode}
          onChange={setTabOverride}
          fullWidth
          options={[
            {
              value: 'light',
              label:
                lightReport.failCount > 0
                  ? `Light (${lightReport.failCount})`
                  : 'Light · Pass',
            },
            {
              value: 'dark',
              label:
                darkReport.failCount > 0
                  ? `Dark (${darkReport.failCount})`
                  : 'Dark · Pass',
            },
          ]}
        />

        {/* X-Ray Overlay Toggle */}
        <button
          type="button"
          role="switch"
          aria-checked={auditOverlay}
          onClick={toggleAuditOverlay}
          className="flex w-full items-center justify-between gap-2 rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-3 py-2 text-left transition-colors hover:border-[var(--cp-primary)]/40 cursor-pointer"
        >
          <span className="flex items-center gap-2 text-xs font-semibold">
            <ScanEye className="h-3.5 w-3.5 text-[var(--cp-primary)]" />
            X-Ray pins on preview
            <Kbd>X</Kbd>
          </span>
          <span
            className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
              auditOverlay ? 'bg-[var(--cp-primary)]' : 'bg-[var(--cp-border)]'
            }`}
          >
            <span
              className={`inline-block h-3 w-3 rounded-full bg-white transition-transform ${
                auditOverlay ? 'translate-x-3.5' : 'translate-x-0.5'
              }`}
            />
          </span>
        </button>

        {/* Active CVD Collisions */}
        {cvdMode !== 'none' && report.collisions.length > 0 && (
          <div className="space-y-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 p-2.5">
            {report.collisions.map((warning) => (
              <div
                key={warning.id}
                className="flex items-center justify-between gap-2 text-[11px] font-semibold text-amber-800 dark:text-amber-300"
              >
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  {warning.label}
                </span>
                <span className="font-mono tabular-nums">ΔE {warning.deltaE}</span>
              </div>
            ))}
          </div>
        )}

        {/* Pair Check List */}
        <div className="space-y-1.5">
          {sortedChecks.map((check) => (
            <div
              key={check.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-2.5 py-2 transition-colors hover:border-[var(--cp-primary)]/40"
            >
              <button
                type="button"
                onClick={() => editToken(activeMode, check.fgRole)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-black/15 text-[10px] font-bold"
                  style={{ backgroundColor: check.bgHex, color: check.fgHex }}
                >
                  Aa
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-[var(--cp-text)]">
                    {check.label}
                  </span>
                  <span className="block font-mono text-[10px] tabular-nums text-[var(--cp-muted)]">
                    {check.result.ratio.toFixed(2)}:1 · Lc {check.result.apcaLc}
                  </span>
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-1.5">
                <Badge tone={check.passes ? 'pass' : 'fail'}>
                  {check.passes ? check.result.wcagLevel : `Need ${check.targetRatio}:1`}
                </Badge>
                {!check.passes && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const fixedHex = computeSingleCheckFix(
                        check,
                        tokens[activeMode],
                        gamutTarget,
                      );
                      setToken(activeMode, check.fgRole, fixedHex);
                      showToast(`Fixed ${check.label.toLowerCase()}`, 'success');
                    }}
                  >
                    Fix
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Drawer>
  );
}
