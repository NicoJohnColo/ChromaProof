import { Eye } from 'lucide-react';
import type { CvdMode } from '@/shared/color';
import { auditThemeMode, useThemeStore } from '@/shared/theme';
import { Dropdown, type DropdownOption } from '@/shared/ui';

const CVD_OPTIONS: readonly DropdownOption<CvdMode>[] = [
  { value: 'none', label: 'Normal vision', description: 'Unfiltered color perception' },
  { value: 'deuteranopia', label: 'Deuteranopia', description: 'Green-weak (most common)' },
  { value: 'protanopia', label: 'Protanopia', description: 'Red-weak' },
  { value: 'tritanopia', label: 'Tritanopia', description: 'Blue-yellow' },
];

const SHORT_LABEL: Record<CvdMode, string> = {
  none: 'CVD',
  deuteranopia: 'Deuteranopia',
  protanopia: 'Protanopia',
  tritanopia: 'Tritanopia',
};

export function CvdMenu() {
  const tokens = useThemeStore((s) => s.tokens);
  const editingMode = useThemeStore((s) => s.editingMode);
  const cvdMode = useThemeStore((s) => s.cvdMode);
  const setCvdMode = useThemeStore((s) => s.setCvdMode);

  const hasCollision =
    cvdMode !== 'none' && auditThemeMode(tokens[editingMode], cvdMode).collisions.length > 0;

  return (
    <Dropdown
      ariaLabel="Color-vision deficiency simulation"
      value={cvdMode}
      options={CVD_OPTIONS}
      onChange={setCvdMode}
      placement="bottom-end"
      active={cvdMode !== 'none'}
      menuClassName="w-60"
      trigger={
        <>
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{SHORT_LABEL[cvdMode]}</span>
          {hasCollision && (
            <span
              title="Status badges look similar in this simulation"
              className="h-1.5 w-1.5 rounded-full bg-amber-500"
            />
          )}
        </>
      }
    />
  );
}
