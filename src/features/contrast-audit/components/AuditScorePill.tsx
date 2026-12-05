import { auditThemeMode, useThemeStore } from '@/shared/theme';

export function AuditScorePill() {
  const tokens = useThemeStore((s) => s.tokens);
  const cvdMode = useThemeStore((s) => s.cvdMode);
  const auditDrawerOpen = useThemeStore((s) => s.auditDrawerOpen);
  const setAuditDrawerOpen = useThemeStore((s) => s.setAuditDrawerOpen);

  const lightReport = auditThemeMode(tokens.light, cvdMode);
  const darkReport = auditThemeMode(tokens.dark, cvdMode);

  const totalChecks = lightReport.checks.length + darkReport.checks.length;
  const totalPass = lightReport.passCount + darkReport.passCount;
  const totalFail = lightReport.failCount + darkReport.failCount;
  const totalCollisions = lightReport.collisions.length + darkReport.collisions.length;

  const hasErrors = totalFail > 0;
  const hasWarnings = !hasErrors && totalCollisions > 0;

  const dotClass = hasErrors
    ? 'bg-rose-500'
    : hasWarnings
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  const label = hasErrors
    ? `${totalFail} ${totalFail === 1 ? 'issue' : 'issues'}`
    : hasWarnings
      ? `${totalCollisions} CVD`
      : `${totalPass}/${totalChecks}`;

  return (
    <button
      type="button"
      aria-expanded={auditDrawerOpen}
      aria-label="Toggle contrast audit drawer"
      onClick={() => setAuditDrawerOpen(!auditDrawerOpen)}
      className={`inline-flex h-8 items-center gap-2 rounded-lg border px-2.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
        auditDrawerOpen
          ? 'border-[var(--cp-primary)]/40 bg-[var(--cp-primary)]/10 text-[var(--cp-primary)]'
          : hasErrors
            ? 'border-rose-500/35 bg-rose-500/8 text-rose-700 hover:bg-rose-500/14 dark:text-rose-300'
            : 'border-[var(--cp-border)] bg-[var(--cp-surface)] text-[var(--cp-text)] hover:bg-[var(--cp-surface-subtle)]'
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${dotClass}`} />
      <span className="font-mono">{label}</span>
    </button>
  );
}
