import { useMemo, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import {
  THEME_PRESETS,
  THEME_ROLE_META,
  useThemeStore,
  type ThemeRole,
} from '@/shared/theme';
import {
  Dropdown,
  Popover,
  ToggleGroup,
  type DropdownOption,
} from '@/shared/ui';
import { OklchSliders } from './OklchSliders';

export interface TokenRailProps {
  /** Optional footer action slot (e.g. image swatch extractor) injected by app composition. */
  bottomSlot?: ReactNode;
}

export function TokenRail({ bottomSlot }: TokenRailProps) {
  const tokens = useThemeStore((s) => s.tokens);
  const activePresetId = useThemeStore((s) => s.activePresetId);
  const selectedRole = useThemeStore((s) => s.selectedRole);
  const editingMode = useThemeStore((s) => s.editingMode);
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const tokenEditorOpen = useThemeStore((s) => s.tokenEditorOpen);

  const applyPreset = useThemeStore((s) => s.applyPreset);
  const selectRole = useThemeStore((s) => s.selectRole);
  const setTokenEditorOpen = useThemeStore((s) => s.setTokenEditorOpen);
  const setEditingMode = useThemeStore((s) => s.setEditingMode);
  const setGamutTarget = useThemeStore((s) => s.setGamutTarget);
  const setToken = useThemeStore((s) => s.setToken);

  const buttonRefs = useRef<Partial<Record<ThemeRole, HTMLButtonElement | null>>>({});
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const modeTokens = tokens[editingMode];
  const activeMeta =
    THEME_ROLE_META.find((item) => item.role === selectedRole) ?? THEME_ROLE_META[0]!;
  const activePreset = THEME_PRESETS.find((preset) => preset.id === activePresetId);

  const presetOptions = useMemo<DropdownOption<string>[]>(
    () =>
      THEME_PRESETS.map((preset) => ({
        value: preset.id,
        label: preset.name,
        description: preset.description,
        leading: (
          <span className="flex -space-x-1">
            {[preset.tokens.light.bg, preset.tokens.light.primary, preset.tokens.dark.bg].map(
              (hex, i) => (
                <span
                  key={i}
                  className="h-3 w-3 rounded-full border border-black/15"
                  style={{ backgroundColor: hex }}
                />
              ),
            )}
          </span>
        ),
      })),
    [],
  );

  const resolvedAnchorRef = useMemo(
    () => ({
      get current() {
        return buttonRefs.current[selectedRole] ?? anchorEl;
      },
    }),
    [selectedRole, anchorEl],
  );

  const handleSwatchClick = (role: ThemeRole, el: HTMLButtonElement) => {
    setAnchorEl(el);
    if (tokenEditorOpen && selectedRole === role) {
      setTokenEditorOpen(false);
      return;
    }
    selectRole(role);
    setTokenEditorOpen(true);
  };

  return (
    <>
      <aside
        aria-label="Theme color tokens"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-[var(--cp-border)] bg-[var(--cp-surface)] px-3 py-2 lg:static lg:w-[236px] lg:shrink-0 lg:flex-col lg:items-stretch lg:gap-3 lg:border-t-0 lg:border-r lg:p-3"
      >
        {/* Preset + Mode controls */}
        <div className="flex shrink-0 items-center gap-1.5 lg:flex-col lg:items-stretch lg:gap-2">
          <div className="w-36 sm:w-44 lg:w-full">
            <Dropdown
              ariaLabel="Theme preset"
              value={activePresetId}
              options={presetOptions}
              onChange={applyPreset}
              fullWidth
              placement="bottom-start"
              menuClassName="w-72"
              trigger={
                <span className="truncate">
                  {activePreset ? activePreset.name : 'Custom theme'}
                </span>
              }
            />
          </div>

          <ToggleGroup
            ariaLabel="Editing theme mode"
            value={editingMode}
            onChange={setEditingMode}
            fullWidth
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
        </div>

        {/* 10 Semantic Swatches */}
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex-col lg:items-stretch lg:overflow-x-visible lg:overflow-y-auto">
          {THEME_ROLE_META.map((meta) => {
            const hex = modeTokens[meta.role];
            const isSelected = tokenEditorOpen && selectedRole === meta.role;

            return (
              <button
                key={meta.role}
                ref={(node) => {
                  buttonRefs.current[meta.role] = node;
                }}
                type="button"
                aria-expanded={isSelected}
                onClick={(e) => handleSwatchClick(meta.role, e.currentTarget)}
                className={`group flex shrink-0 items-center justify-between gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--cp-primary)] bg-[var(--cp-primary)]/10 text-[var(--cp-text)]'
                    : 'border-transparent hover:bg-[var(--cp-surface-subtle)]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-4 w-4 shrink-0 rounded border border-black/15 shadow-2xs"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="truncate text-xs font-semibold text-[var(--cp-text)]">
                    {meta.label}
                  </span>
                </span>
                <span className="hidden font-mono text-[10px] tabular-nums text-[var(--cp-muted)] lg:inline">
                  {hex}
                </span>
              </button>
            );
          })}
        </div>

        {/* Optional footer action (Image Swatch Picker) */}
        {bottomSlot && (
          <div className="shrink-0 lg:border-t lg:border-[var(--cp-border)] lg:pt-2.5">
            {bottomSlot}
          </div>
        )}
      </aside>

      {/* Floating OKLCH Editor Popover */}
      <Popover
        open={tokenEditorOpen}
        anchorRef={resolvedAnchorRef}
        onClose={() => setTokenEditorOpen(false)}
        placement="right-start"
        offset={10}
        ariaLabel={`Edit ${activeMeta.label} color`}
        className="w-72 p-3"
      >
        <div className="mb-2.5 flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-xs font-bold text-[var(--cp-text)]">
              {activeMeta.label}
            </h3>
            <p className="text-[11px] text-[var(--cp-muted)]">{activeMeta.description}</p>
          </div>
          <button
            type="button"
            onClick={() => setTokenEditorOpen(false)}
            aria-label="Close color editor"
            className="rounded-md p-1 text-[var(--cp-muted)] hover:bg-[var(--cp-surface-subtle)] hover:text-[var(--cp-text)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mb-3 flex items-center justify-between gap-2">
          <ToggleGroup
            ariaLabel="Editing mode"
            value={editingMode}
            onChange={setEditingMode}
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
          <ToggleGroup
            ariaLabel="Gamut target"
            value={gamutTarget}
            onChange={setGamutTarget}
            options={[
              { value: 'srgb', label: 'sRGB' },
              { value: 'p3', label: 'P3' },
            ]}
          />
        </div>

        <OklchSliders
          hex={modeTokens[selectedRole]}
          gamutTarget={gamutTarget}
          onChange={(nextHex) => setToken(editingMode, selectedRole, nextHex)}
        />
      </Popover>
    </>
  );
}
