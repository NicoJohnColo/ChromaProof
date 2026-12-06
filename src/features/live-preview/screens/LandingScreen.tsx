import { ArrowRight, Layers, ShieldCheck, Zap } from 'lucide-react';
import { AuditPin } from '../components/AuditPin';
import { PvBadge, PvButton, PvCard } from '../components/kit';
import { usePick, usePreview } from '../previewContext';

const FEATURES = [
  {
    icon: Zap,
    title: 'Instant setup',
    body: 'Connect your tools in minutes with guided onboarding and sensible defaults.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by default',
    body: 'Role-based access, audit logs, and SSO keep every workspace protected.',
  },
  {
    icon: Layers,
    title: 'One shared source',
    body: 'Docs, tasks, and reports live together so nothing falls through the cracks.',
  },
] as const;

const STATS = [
  { value: '12k+', label: 'Teams onboarded' },
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '4.8/5', label: 'Customer rating' },
] as const;

export function LandingScreen() {
  const pick = usePick();
  const { navigate } = usePreview();

  return (
    <div className="min-h-full">
      {/* Hero */}
      <section className="px-5 pb-8 pt-10 text-center @xl:px-10 @xl:pt-14">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <PvBadge tone="success">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--pv-success)]" />
            Now in public beta
          </PvBadge>
          <AuditPin id="success-badge" />
        </div>

        <h1
          {...pick('text')}
          className="mx-auto mt-4 max-w-xl font-display text-3xl font-extrabold leading-tight tracking-tight text-[var(--pv-text)] @xl:text-5xl"
        >
          Ship faster with a workspace your whole team loves.
        </h1>
        <div className="mt-2 flex justify-center">
          <AuditPin id="text-on-bg" />
        </div>

        <p
          {...pick('muted')}
          className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--pv-muted)] @xl:text-base"
        >
          Plan, build, and review in one place. Acme keeps docs, tasks, and reports in sync
          so your team can focus on shipping.
        </p>
        <div className="mt-1.5 flex justify-center">
          <AuditPin id="muted-on-bg" />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <PvButton onClick={() => navigate('pricing')}>
            Start free trial
            <ArrowRight className="h-4 w-4" />
          </PvButton>
          <PvButton variant="secondary" onClick={() => navigate('dashboard')}>
            View live demo
          </PvButton>
          <AuditPin id="onPrimary-on-primary" />
        </div>
      </section>

      {/* Feature cards */}
      <section className="grid gap-3 px-5 pb-6 @2xl:grid-cols-3 @xl:px-10">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <PvCard key={feature.title} className="p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span
                  {...pick('primary')}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--pv-border)] bg-[var(--pv-bg)] text-[var(--pv-primary)]"
                >
                  <Icon className="h-4 w-4" />
                </span>
                {index === 0 && <AuditPin id="primary-on-surface" />}
              </div>
              <h3
                {...pick('text')}
                className="font-display text-sm font-bold text-[var(--pv-text)]"
              >
                {feature.title}
              </h3>
              <p
                {...pick('muted')}
                className="mt-1 text-xs leading-relaxed text-[var(--pv-muted)]"
              >
                {feature.body}
              </p>
              {index === 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <AuditPin id="text-on-surface" />
                  <AuditPin id="muted-on-surface" />
                </div>
              )}
            </PvCard>
          );
        })}
      </section>

      {/* Stats strip */}
      <section className="px-5 pb-6 @xl:px-10">
        <PvCard className="grid grid-cols-3 divide-x divide-[var(--pv-border)] py-4 text-center">
          {STATS.map((stat) => (
            <div key={stat.label} className="px-2">
              <p
                {...pick('text')}
                className="font-display text-lg font-extrabold text-[var(--pv-text)] @xl:text-2xl"
              >
                {stat.value}
              </p>
              <p {...pick('muted')} className="mt-0.5 text-[11px] text-[var(--pv-muted)]">
                {stat.label}
              </p>
            </div>
          ))}
        </PvCard>
      </section>

      {/* CTA band */}
      <section className="px-5 pb-8 @xl:px-10">
        <div
          {...pick('primary')}
          className="flex flex-col items-start justify-between gap-4 rounded-xl bg-[var(--pv-primary)] p-5 text-[var(--pv-on-primary)] @xl:flex-row @xl:items-center"
        >
          <div>
            <h2 className="font-display text-lg font-extrabold">Ready to try Acme?</h2>
            <p className="mt-0.5 text-xs">Free for 14 days. No credit card required.</p>
          </div>
          <PvButton variant="inverse" onClick={() => navigate('pricing')}>
            Get started
            <ArrowRight className="h-4 w-4" />
          </PvButton>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--pv-border)] px-5 py-4 text-[11px] text-[var(--pv-muted)] @xl:px-10">
        <span {...pick('muted')}>© 2026 Acme Inc. All rights reserved.</span>
        <span className="flex gap-4">
          <span>Privacy</span>
          <span>Terms</span>
          <span>Contact</span>
        </span>
      </footer>
    </div>
  );
}
