import { AlertTriangle, Eye } from 'lucide-react';
import type { CvdMode } from '@/shared/color';
import { auditThemeMode, useThemeStore } from '@/shared/theme';
import { Badge, ToggleGroup } from '@/shared/ui';

const CVD_OPTIONS: ReadonlyArray<{ value: CvdMode; label: string }> = [
  { value: 'none', label: 'Normal' },
  { value: 'deuteranopia', label: 'Deuteranopia' },
  { value: 'protanopia', label: 'Protanopia' },
  { value: 'tritanopia', label: 'Tritanopia' },
];

export function CvdSimulatorBar() {
  const tokens = useThemeStore((s) => s.tokens);
  const editingMode = useThemeStore((s) => s.editingMode);
  const cvdMode = useThemeStore((s) => s.cvdMode);
  const setCvdMode = useThemeStore((s) => s.setCvdMode);

  const report = auditThemeMode(tokens[editingMode], cvdMode);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] px-3.5 py-2.5 shadow-xs">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold text-[var(--cp-text)]">
          <Eye className="h-3.5 w-3.5 text-[var(--cp-muted)]" />
          CVD Simulation
        </span>
        <ToggleGroup
          ariaLabel="Color-vision deficiency simulation"
          value={cvdMode}
          options={CVD_OPTIONS}
          onChange={setCvdMode}
        />
      </div>

      {cvdMode !== 'none' && (
        <div className="flex flex-wrap items-center gap-1.5">
          {report.collisions.length === 0 ? (
            <Badge tone="pass">Status badges distinguishable (ΔE ≥ 10)</Badge>
          ) : (
            report.collisions.map((warning) => (
              <Badge key={warning.id} tone="warn">
                <AlertTriangle className="h-3 w-3" />
                {warning.label} (ΔE {warning.deltaE})
              </Badge>
            ))
          )}
        </div>
      )}
    </div>
  );
}
