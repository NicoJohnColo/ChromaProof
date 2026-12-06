import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Sparkles, WandSparkles, X } from 'lucide-react';
import { smartFixLightness, smartFixTintedLightness } from '@/shared/color';
import {
  BADGE_TINT_ALPHA,
  deriveDarkFromLight,
  getRoleContrastContext,
  THEME_ROLE_META,
  useThemeStore,
  type ThemeRole,
} from '@/shared/theme';
import {
  Badge,
  Button,
  Popover,
  ToggleGroup,
  Tooltip,
  showToast,
} from '@/shared/ui';
import { BrandGeneratorTrigger } from './BrandGeneratorTrigger';
import { OklchSliders } from './OklchSliders';
import { PresetMenu } from './PresetMenu';

export interface TokenRailProps {
  /** Optional footer action slot (e.g. image swatch extractor) injected by app composition. */
  bottomSlot?: ReactNode;
}

export function TokenRail({ bottomSlot }: TokenRailProps) {
  const tokens = useThemeStore((s) => s.tokens);
  const selectedRole = useThemeStore((s) => s.selectedRole);
  const editingMode = useThemeStore((s) => s.editingMode);
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const tokenEditorOpen = useThemeStore((s) => s.tokenEditorOpen);

  const selectRole = useThemeStore((s) => s.selectRole);
  const setTokenEditorOpen = useThemeStore((s) => s.setTokenEditorOpen);
  const setEditingMode = useThemeStore((s) => s.setEditingMode);
  const setGamutTarget = useThemeStore((s) => s.setGamutTarget);
  const setToken = useThemeStore((s) => s.setToken);
  const replaceModeTokens = useThemeStore((s) => s.replaceModeTokens);
  const beginTokenBatch = useThemeStore((s) => s.beginTokenBatch);
  const endTokenBatch = useThemeStore((s) => s.endTokenBatch);

  const buttonRefs = useRef<Partial<Record<ThemeRole, HTMLButtonElement | null>>>({});
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const modeTokens = tokens[editingMode];
  const activeMeta =
    THEME_ROLE_META.find((item) => item.role === selectedRole) ?? THEME_ROLE_META[0]!;

  const contrastCtx = getRoleContrastContext(selectedRole, modeTokens);
  const canAutoFixRole = contrastCtx.kind !== 'backdrop' && !contrastCtx.passes;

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

  const handleDeriveDark = () => {
    const dark = deriveDarkFromLight(tokens.light, gamutTarget);
    replaceModeTokens('dark', dark);
    setEditingMode('dark');
    showToast('Derived Dark mode from Light', 'success');
  };

  const handleFixCurrent = () => {
    const activeHex = modeTokens[selectedRole];
    const solved =
      contrastCtx.kind === 'tinted-badge'
        ? smartFixTintedLightness(
            activeHex,
            modeTokens.surface,
            BADGE_TINT_ALPHA,
            contrastCtx.targetRatio,
            gamutTarget,
          )
        : smartFixLightness(
            activeHex,
            contrastCtx.againstHex,
            contrastCtx.targetRatio,
            gamutTarget,
          );
    setToken(editingMode, selectedRole, solved.hex);
    showToast(`Fixed ${activeMeta.label.toLowerCase()} contrast`, 'success');
  };

  return (
    <>
      <aside
        aria-label="Theme color tokens"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-[var(--cp-border)] bg-[var(--cp-surface)] px-3 py-2 lg:static lg:w-[236px] lg:shrink-0 lg:flex-col lg:items-stretch lg:gap-3 lg:border-t-0 lg:border-r lg:p-3"
      >
        {/* Preset + Mode + Derive Dark */}
        <div className="flex shrink-0 items-center gap-1.5 lg:flex-col lg:items-stretch lg:gap-2">
          <div className="w-36 sm:w-44 lg:w-full">
            <PresetMenu />
          </div>

          <div className="flex items-center gap-1.5">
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
            <Tooltip label="Derive Dark from Light">
              <Button
                variant="secondary"
                size="icon"
                onClick={handleDeriveDark}
                aria-label="Derive Dark mode from Light mode"
              >
                <WandSparkles className="h-3.5 w-3.5" />
              </Button>
            </Tooltip>
          </div>
        </div>

        {/* 10 Semantic Swatches */}
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex-col lg:items-stretch lg:overflow-x-visible lg:overflow-y-auto">
          {THEME_ROLE_META.map((meta) => {
            const hex = modeTokens[meta.role];
            const isSelected = tokenEditorOpen && selectedRole === meta.role;

            return (
              <button
                key={meta.role}
                data-keep-popover="true"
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

        {/* Footer quick generators */}
        <div className="flex shrink-0 items-center gap-1.5 lg:border-t lg:border-[var(--cp-border)] lg:pt-2.5">
          <BrandGeneratorTrigger />
          {bottomSlot && <div className="flex-1">{bottomSlot}</div>}
        </div>
      </aside>

      {/* Floating OKLCH Editor Popover */}
      <Popover
        open={tokenEditorOpen}
        anchorRef={resolvedAnchorRef}
        onClose={() => setTokenEditorOpen(false)}
        ignoreOutsideSelector='[data-keep-popover="true"], [data-pick]'
        placement="right-start"
        offset={10}
        ariaLabel={`Edit ${activeMeta.label} color`}
        className="w-76 p-3"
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

        <div className="mb-2.5 flex items-center justify-between gap-2">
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

        {/* Live Contrast Readout + Quick Fix */}
        <div className="mb-2.5 flex items-center justify-between gap-2 rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-2.5 py-1.5">
          <div className="flex min-w-0 items-center gap-1.5 text-[11px]">
            <span className="truncate font-semibold text-[var(--cp-muted)]">
              {contrastCtx.pairLabel}
            </span>
            <span className="font-mono font-semibold tabular-nums text-[var(--cp-text)]">
              {contrastCtx.result.ratio.toFixed(2)}:1
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Badge tone={contrastCtx.passes ? 'pass' : 'fail'}>
              {contrastCtx.passes
                ? contrastCtx.result.wcagLevel
                : `Need ${contrastCtx.targetRatio}:1`}
            </Badge>
            {canAutoFixRole && (
              <Button size="sm" variant="primary" onClick={handleFixCurrent}>
                <Sparkles className="h-3 w-3" />
                Fix
              </Button>
            )}
          </div>
        </div>

        <OklchSliders
          hex={modeTokens[selectedRole]}
          gamutTarget={gamutTarget}
          safeZone={
            contrastCtx.kind === 'backdrop'
              ? undefined
              : {
                  againstHex: contrastCtx.againstHex,
                  targetRatio: contrastCtx.targetRatio,
                  isTinted: contrastCtx.kind === 'tinted-badge',
                  surfaceHex: modeTokens.surface,
                }
          }
          onChange={(nextHex) => setToken(editingMode, selectedRole, nextHex)}
          onBatchStart={beginTokenBatch}
          onBatchEnd={endTokenBatch}
        />
      </Popover>
    </>
  );
}
