import {
  THEME_PRESETS,
  THEME_ROLE_META,
  useThemeStore,
} from '@/shared/theme';
import { Panel, ToggleGroup } from '@/shared/ui';
import { OklchSliders } from './OklchSliders';

export function ColorEditorPanel() {
  const tokens = useThemeStore((s) => s.tokens);
  const activePresetId = useThemeStore((s) => s.activePresetId);
  const selectedRole = useThemeStore((s) => s.selectedRole);
  const editingMode = useThemeStore((s) => s.editingMode);
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const applyPreset = useThemeStore((s) => s.applyPreset);
  const selectRole = useThemeStore((s) => s.selectRole);
  const setEditingMode = useThemeStore((s) => s.setEditingMode);
  const setGamutTarget = useThemeStore((s) => s.setGamutTarget);
  const setToken = useThemeStore((s) => s.setToken);

  const modeTokens = tokens[editingMode];
  const activeMeta =
    THEME_ROLE_META.find((item) => item.role === selectedRole) ?? THEME_ROLE_META[0]!;
  const activePreset = THEME_PRESETS.find((preset) => preset.id === activePresetId);

  return (
    <div className="space-y-3">
      <Panel
        title="Starter Preset"
        action={
          <ToggleGroup
            ariaLabel="Editing theme mode"
            value={editingMode}
            onChange={setEditingMode}
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
        }
      >
        <select
          aria-label="Starter theme preset"
          value={activePresetId ?? ''}
          onChange={(e) => {
            if (e.target.value) applyPreset(e.target.value);
          }}
          className="w-full rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-2.5 py-2 text-xs font-medium text-[var(--cp-text)] focus:border-[var(--cp-primary)] focus:outline-none cursor-pointer"
        >
          <option value="" disabled>
            Custom Theme
          </option>
          {THEME_PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.name}
            </option>
          ))}
        </select>
        <p className="mt-2 text-[11px] leading-snug text-[var(--cp-muted)]">
          {activePreset
            ? activePreset.description
            : 'Custom edited tokens. Pick a preset anytime to reset.'}
        </p>
      </Panel>

      <Panel title={`Tokens · ${editingMode === 'light' ? 'Light' : 'Dark'}`}>
        <div className="grid grid-cols-2 gap-1.5">
          {THEME_ROLE_META.map((meta) => {
            const active = meta.role === selectedRole;
            const hex = modeTokens[meta.role];
            return (
              <button
                key={meta.role}
                type="button"
                onClick={() => selectRole(meta.role)}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--cp-primary)] bg-[var(--cp-primary)]/10 ring-1 ring-[var(--cp-primary)]/25'
                    : 'border-[var(--cp-border)] hover:bg-[var(--cp-surface-subtle)]'
                }`}
              >
                <span
                  className="h-4 w-4 rounded-sm border border-black/15 shrink-0"
                  style={{ backgroundColor: hex }}
                />
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-semibold text-[var(--cp-text)]">
                    {meta.label}
                  </span>
                  <span className="block font-mono text-[10px] tabular-nums text-[var(--cp-muted)]">
                    {hex}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel
        title={activeMeta.label}
        action={
          <ToggleGroup
            ariaLabel="Target color gamut"
            value={gamutTarget}
            onChange={setGamutTarget}
            options={[
              { value: 'srgb', label: 'sRGB' },
              { value: 'p3', label: 'P3' },
            ]}
          />
        }
      >
        <p className="mb-2.5 text-[11px] text-[var(--cp-muted)]">{activeMeta.description}</p>
        <OklchSliders
          hex={modeTokens[selectedRole]}
          gamutTarget={gamutTarget}
          onChange={(nextHex) => setToken(editingMode, selectedRole, nextHex)}
        />
      </Panel>
    </div>
  );
}
