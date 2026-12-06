import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Contrast,
  Copy,
  Eye,
  GitBranch,
  Layers,
  Sparkles,
  Terminal,
  WandSparkles,
} from 'lucide-react';
import { isValidHex, normalizeHex } from '@/shared/color';
import { useThemeStore } from '@/shared/theme';
import { Badge, Button, ChromaLogo, showToast } from '@/shared/ui';
import { SmartFixTeaser } from './SmartFixTeaser';

export interface LandingPageProps {
  onTryAsGuest: () => void;
  onTryBrokenDemo: () => void;
  onTryBrandHex: (brandHex: string) => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    icon: Layers,
    title: 'Pick or extract colors',
    description:
      'Start with a preset, tweak perceptual OKLCH sliders, or upload/paste an image to sample swatches locally.',
  },
  {
    step: '02',
    icon: Eye,
    title: 'Audit Light, Dark & CVD',
    description:
      'Inspect WCAG 2.1 ratios, APCA Lc, and Protanopia/Deuteranopia/Tritanopia badge collisions in real time.',
  },
  {
    step: '03',
    icon: Sparkles,
    title: 'Smart Fix & export code',
    description:
      'Lock Hue and Chroma while nudging Lightness to pass AA/AAA, then copy Tailwind v4, CSS, or shadcn/ui tokens.',
  },
] as const;

const TECH_STACK = [
  'React 19',
  'TypeScript',
  'Tailwind CSS v4',
  'Zustand',
  'culori (OKLCH/CVD)',
  'apca-w3',
  'Vitest',
] as const;

const REPO_URL = 'https://github.com/NicoJohnColo/ChromaProof';
const CLONE_CMD = 'git clone https://github.com/NicoJohnColo/ChromaProof.git';

export function LandingPage({
  onTryAsGuest,
  onTryBrokenDemo,
  onTryBrandHex,
}: LandingPageProps) {
  const studioDark = useThemeStore((s) => s.studioDark);
  const toggleStudioDark = useThemeStore((s) => s.toggleStudioDark);
  const [copiedClone, setCopiedClone] = useState(false);
  const [brandHexInput, setBrandHexInput] = useState('#4F46E5');
  const copyTimerRef = useRef<number | null>(null);

  const validBrandHex = isValidHex(brandHexInput) ? normalizeHex(brandHexInput) : null;

  const handleBrandSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validBrandHex) return;
    onTryBrandHex(validBrandHex);
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyClone = async () => {
    try {
      await navigator.clipboard.writeText(CLONE_CMD);
      setCopiedClone(true);
      showToast('Clone command copied', 'success');
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedClone(false), 1600);
    } catch {
      showToast('Clipboard access blocked', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--cp-bg)] text-[var(--cp-text)]">
      {/* Minimal Sticky Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--cp-border)] bg-[var(--cp-surface)]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#" className="text-[var(--cp-text)] no-underline">
            <ChromaLogo size="sm" />
          </a>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-6 text-xs font-semibold text-[var(--cp-muted)] sm:flex"
          >
            <a href="#how-it-works" className="transition-colors hover:text-[var(--cp-text)]">
              How it works
            </a>
            <a href="#developers" className="transition-colors hover:text-[var(--cp-text)]">
              Developers
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleStudioDark}
              aria-label={studioDark ? 'Switch to light backdrop' : 'Switch to dark backdrop'}
              title="Toggle light / dark page"
            >
              <Contrast className="h-3.5 w-3.5" />
            </Button>
            <Button variant="primary" size="sm" onClick={onTryAsGuest}>
              Try as Guest
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Hero */}
        <section className="py-14 text-center sm:py-20">
          <div className="mb-4 inline-flex items-center gap-2">
            <Badge tone="accent">Zero-signup guest studio</Badge>
            <Badge tone="neutral">100% client-side</Badge>
          </div>

          <h1 className="mx-auto max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Test website colors on a real UI, not five flat squares.
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[var(--cp-muted)] sm:text-base">
            Edit Light &amp; Dark themes in perceptual OKLCH, catch WCAG &amp; APCA contrast
            issues, simulate color-vision deficiency, and export clean CSS or Tailwind v4 tokens.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" onClick={onTryAsGuest} className="h-10 px-5 text-sm">
              Try as Guest
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" onClick={onTryBrokenDemo} className="h-10 px-4 text-sm">
              <Sparkles className="h-4 w-4 text-[var(--cp-primary)]" />
              Try broken theme demo
            </Button>
          </div>

          <form
            onSubmit={handleBrandSubmit}
            className="mx-auto mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] p-1.5 shadow-2xs"
          >
            <input
              type="color"
              aria-label="Choose your brand color"
              value={validBrandHex ?? '#4F46E5'}
              onChange={(e) => setBrandHexInput(e.target.value.toUpperCase())}
              className="h-7 w-8 cursor-pointer rounded border border-[var(--cp-border)] bg-transparent p-0.5"
            />
            <input
              type="text"
              aria-label="Enter brand HEX"
              value={brandHexInput}
              onChange={(e) => setBrandHexInput(e.target.value)}
              spellCheck={false}
              placeholder="#4F46E5"
              className="h-7 w-24 rounded-md bg-[var(--cp-surface-subtle)] px-2 font-mono text-xs text-[var(--cp-text)] focus:outline-none"
            />
            <Button type="submit" size="sm" variant="secondary" disabled={!validBrandHex}>
              <WandSparkles className="h-3.5 w-3.5 text-[var(--cp-primary)]" />
              Launch with brand HEX
            </Button>
          </form>

          <p className="mt-3 text-[11px] text-[var(--cp-muted)]">
            No account needed · Drafts save locally in your browser
          </p>

          <div className="mt-10">
            <SmartFixTeaser />
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-t border-[var(--cp-border)] py-14 sm:py-16"
        >
          <div className="mb-8 max-w-xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--cp-primary)]">
              How it works
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
              From raw brand palette to accessible tokens in three steps.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--cp-primary)]/10 text-[var(--cp-primary)]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--cp-muted)]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--cp-muted)]">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Developers Info */}
        <section
          id="developers"
          className="scroll-mt-20 border-t border-[var(--cp-border)] py-14 sm:py-16"
        >
          <div className="mb-8 max-w-xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--cp-primary)]">
              Developers
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
              Built for front-end teams, open to inspect and extend.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Architecture & Stack */}
            <div className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-[var(--cp-primary)]" />
                <h3 className="font-display text-sm font-bold">Architecture &amp; Engine</h3>
              </div>

              <p className="text-xs leading-relaxed text-[var(--cp-muted)]">
                ChromaProof runs 100% client-side with zero backend or telemetry. State persists
                in <code className="font-mono text-[11px]">localStorage</code> and shares via
                compact <code className="font-mono text-[11px]">#theme=</code> URL hashes, while
                ESLint enforces strict unidirectional feature slices (
                <code className="font-mono text-[11px]">app → features → shared</code>).
              </p>

              <div className="flex flex-wrap gap-1.5">
                {TECH_STACK.map((tech) => (
                  <Badge key={tech} tone="neutral">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Maintainer, Repo & Local Setup */}
            <div className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-[var(--cp-primary)]" />
                  <h3 className="font-display text-sm font-bold">Developer Info &amp; Repo</h3>
                </div>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--cp-border)] px-2.5 py-1 text-xs font-semibold text-[var(--cp-text)] transition-colors hover:bg-[var(--cp-surface-subtle)]"
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  GitHub
                  <ArrowUpRight className="h-3 w-3 text-[var(--cp-muted)]" />
                </a>
              </div>

              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
                <dt className="text-[var(--cp-muted)]">Maintainer</dt>
                <dd className="font-semibold">Nico John Colo</dd>
                <dt className="text-[var(--cp-muted)]">Exports</dt>
                <dd className="font-mono text-[11px]">Tailwind v4 · CSS Vars · shadcn/ui</dd>
                <dt className="text-[var(--cp-muted)]">Storage</dt>
                <dd>Client-only (localStorage + URL hash)</dd>
              </dl>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface-subtle)] px-3 py-2">
                <code className="truncate font-mono text-[11px] text-[var(--cp-text)]">
                  {CLONE_CMD}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyClone()}
                  aria-label="Copy git clone command"
                  className="shrink-0 rounded p-1 text-[var(--cp-muted)] transition-colors hover:text-[var(--cp-text)] cursor-pointer"
                >
                  {copiedClone ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[var(--cp-border)] py-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-[var(--cp-muted)] sm:px-6">
          <span className="inline-flex items-center gap-2">
            <ChromaLogo size="sm" showWordmark={false} />
            ChromaProof · Built by Nico John Colo
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onTryAsGuest}
              className="font-semibold text-[var(--cp-text)] hover:text-[var(--cp-primary)] cursor-pointer"
            >
              Open Studio
            </button>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--cp-text)]"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
