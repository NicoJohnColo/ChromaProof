import { useEffect, useState } from 'react';
import { LandingPage } from '@/features/landing';
import { generateThemeFromBrand, useThemeStore } from '@/shared/theme';
import { Toaster, showToast } from '@/shared/ui';
import { StudioShell } from './StudioShell';

type AppView = 'landing' | 'studio';

function resolveViewFromHash(): AppView {
  if (typeof window === 'undefined') return 'landing';
  const hash = window.location.hash;
  if (hash === '#studio' || hash.startsWith('#theme=')) {
    return 'studio';
  }
  return 'landing';
}

export function App() {
  const [view, setView] = useState<AppView>(resolveViewFromHash);

  const studioDark = useThemeStore((s) => s.studioDark);
  const gamutTarget = useThemeStore((s) => s.gamutTarget);
  const applyPreset = useThemeStore((s) => s.applyPreset);
  const replaceTokens = useThemeStore((s) => s.replaceTokens);
  const setAuditOverlay = useThemeStore((s) => s.setAuditOverlay);
  const setAuditDrawerOpen = useThemeStore((s) => s.setAuditDrawerOpen);
  const setTokenEditorOpen = useThemeStore((s) => s.setTokenEditorOpen);
  const setExportModalOpen = useThemeStore((s) => s.setExportModalOpen);

  useEffect(() => {
    document.documentElement.setAttribute('data-studio-theme', studioDark ? 'dark' : 'light');
  }, [studioDark]);

  useEffect(() => {
    const onHashChange = () => setView(resolveViewFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const enterStudio = () => {
    setView('studio');
    if (!window.location.hash.startsWith('#theme=')) {
      window.history.pushState(null, '', '#studio');
    }
    window.scrollTo({ top: 0 });
  };

  const enterBrokenDemo = () => {
    applyPreset('pastel-broken');
    setAuditOverlay(true);
    setAuditDrawerOpen(true);
    enterStudio();
  };

  const enterWithBrandHex = (brandHex: string) => {
    replaceTokens(generateThemeFromBrand(brandHex, gamutTarget));
    enterStudio();
    showToast(`Generated theme from ${brandHex}`, 'success');
  };

  const goHome = () => {
    setTokenEditorOpen(false);
    setAuditDrawerOpen(false);
    setExportModalOpen(false);
    setView('landing');
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      {view === 'landing' ? (
        <LandingPage
          onTryAsGuest={enterStudio}
          onTryBrokenDemo={enterBrokenDemo}
          onTryBrandHex={enterWithBrandHex}
        />
      ) : (
        <StudioShell onGoHome={goHome} />
      )}
      <Toaster />
    </>
  );
}
