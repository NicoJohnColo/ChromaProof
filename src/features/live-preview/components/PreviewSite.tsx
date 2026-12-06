import { useEffect, useRef, type PointerEvent } from 'react';
import type { ThemeMode, ThemeModeTokens } from '@/shared/theme';
import { BrowserFrame } from './BrowserFrame';
import { PreviewProvider } from './PreviewProvider';
import { SiteNav } from './SiteNav';
import { usePreview } from '../previewContext';
import { DashboardScreen } from '../screens/DashboardScreen';
import { LandingScreen } from '../screens/LandingScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { PricingScreen } from '../screens/PricingScreen';

function ScreenView() {
  const { screen } = usePreview();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [screen]);

  if (screen === 'dashboard') {
    return <DashboardScreen />;
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <SiteNav />
      <div
        ref={scrollRef}
        data-pv-scroll="true"
        className="@container min-h-0 flex-1 overflow-y-auto"
      >
        {screen === 'login' ? (
          <LoginScreen />
        ) : screen === 'pricing' ? (
          <PricingScreen />
        ) : (
          <LandingScreen />
        )}
      </div>
    </div>
  );
}

export interface PreviewSiteProps {
  mode: ThemeMode;
  overrideTokens?: ThemeModeTokens;
  onTitleBarPointerDown?: (event: PointerEvent<HTMLDivElement>) => void;
  isDragging?: boolean;
}

/** One themed mini-website (Light or Dark) inside a movable browser frame. */
export function PreviewSite({
  mode,
  overrideTokens,
  onTitleBarPointerDown,
  isDragging,
}: PreviewSiteProps) {
  return (
    <PreviewProvider mode={mode} overrideTokens={overrideTokens}>
      <BrowserFrame
        mode={mode}
        onTitleBarPointerDown={onTitleBarPointerDown}
        isDragging={isDragging}
      >
        <ScreenView />
      </BrowserFrame>
    </PreviewProvider>
  );
}
