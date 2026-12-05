import { useThemeStore } from '@/shared/theme';
import { MiniUiTemplate } from './MiniUiTemplate';

export function LivePreviewCanvas() {
  const tokens = useThemeStore((s) => s.tokens);
  const previewMode = useThemeStore((s) => s.previewMode);
  const cvdMode = useThemeStore((s) => s.cvdMode);
  const auditOverlay = useThemeStore((s) => s.auditOverlay);

  return (
    <div
      className={
        previewMode === 'split'
          ? 'mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 xl:grid-cols-2'
          : 'mx-auto w-full max-w-2xl'
      }
    >
      {(previewMode === 'light' || previewMode === 'split') && (
        <MiniUiTemplate
          mode="light"
          tokens={tokens.light}
          cvdMode={cvdMode}
          auditOverlay={auditOverlay}
        />
      )}
      {(previewMode === 'dark' || previewMode === 'split') && (
        <MiniUiTemplate
          mode="dark"
          tokens={tokens.dark}
          cvdMode={cvdMode}
          auditOverlay={auditOverlay}
        />
      )}
    </div>
  );
}
