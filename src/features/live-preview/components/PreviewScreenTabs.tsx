import { PREVIEW_SCREENS, useThemeStore } from '@/shared/theme';
import { ToggleGroup, type ToggleOption } from '@/shared/ui';

const OPTIONS: readonly ToggleOption<(typeof PREVIEW_SCREENS)[number]['id']>[] =
  PREVIEW_SCREENS.map((screen) => ({
    value: screen.id,
    label: screen.label,
    title: `${screen.label} page (${screen.shortcut})`,
  }));

export function PreviewScreenTabs() {
  const activeScreen = useThemeStore((s) => s.activeScreen);
  const setActiveScreen = useThemeStore((s) => s.setActiveScreen);

  return (
    <ToggleGroup
      ariaLabel="Preview page"
      value={activeScreen}
      onChange={setActiveScreen}
      options={OPTIONS}
    />
  );
}
