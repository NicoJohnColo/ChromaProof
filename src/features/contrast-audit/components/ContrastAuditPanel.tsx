import { Sparkles } from 'lucide-react';
import { auditThemeMode, useThemeStore } from '@/shared/theme';
import { Badge, Button, Panel } from '@/shared/ui';
import { computeModeSmartFixes, computeSingleCheckFix } from '../utils/smartFixActions';

export function ContrastAuditPanel() {
  const tokens = useThemeStore((s) => s.tokens);
  const editingMode = useThemeStore((s) => s.editingMode);
  const cvdMode = useThemeStore((s) => s.cvdMode);
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const setToken = useThemeStore((s) => s.setToken);
  const replaceModeTokens = useThemeStore((s) => s.replaceModeTokens);
  const selectRole = useThemeStore((s) => s.selectRole);

  const modeTokens = tokens[editingMode];
  const report = auditThemeMode(modeTokens, cvdMode);

  const handleFixAll = () => {
    const fixed = computeModeSmartFixes(modeTokens, gamutTarget);
    replaceModeTokens(editingMode, fixed);
  };

  return (
    <Panel
      title={`Contrast Audit (${editingMode === 'light' ? 'Light' : 'Dark'})`}
      action={
        <div className="flex items-center gap-2">
          <Badge tone={report.failCount === 0 ? 'pass' : 'fail'}>
            {report.passCount}/{report.checks.length} Pass
          </Badge>
          {report.failCount > 0 && (
            <Button variant="primary" size="sm" onClick={handleFixAll}>
              <Sparkles className="h-3.5 w-3.5" />
              Smart Fix All
            </Button>
          )}
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {report.checks.map((check) => (
          <div
            key={check.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-2.5 py-2 hover:border-[var(--cp-primary)]/50"
          >
            <button
              type="button"
              onClick={() => selectRole(check.fgRole)}
              className="min-w-0 flex flex-1 items-center gap-2 text-left cursor-pointer"
            >
              <span
                className="flex h-6 w-6 items-center justify-center rounded border border-[var(--cp-border)] text-[10px] font-bold shrink-0"
                style={{ backgroundColor: check.bgHex, color: check.fgHex }}
              >
                Aa
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium text-[var(--cp-text)]">
                  {check.label}
                </span>
                <span className="block font-mono text-[10px] tabular-nums text-[var(--cp-muted)]">
                  WCAG {check.result.ratio.toFixed(2)}:1 · APCA Lc {check.result.apcaLc}
                </span>
              </span>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <Badge tone={check.passes ? 'pass' : 'fail'}>
                {check.passes ? check.result.wcagLevel : `Need ${check.targetRatio}:1`}
              </Badge>
              {!check.passes && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const fixedHex = computeSingleCheckFix(check, modeTokens, gamutTarget);
                    setToken(editingMode, check.fgRole, fixedHex);
                  }}
                >
                  Fix
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
