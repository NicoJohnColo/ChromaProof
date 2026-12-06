import { useState } from 'react';
import { Check } from 'lucide-react';
import { AuditPin } from '../components/AuditPin';
import { PvBadge, PvButton, PvCard } from '../components/kit';
import { usePick } from '../previewContext';

const TIERS = [
  {
    name: 'Starter',
    monthly: 0,
    yearly: 0,
    blurb: 'For individuals exploring Acme.',
    features: ['1 workspace', 'Basic reports', 'Community support'],
    cta: 'Start free',
    featured: false,
  },
  {
    name: 'Pro',
    monthly: 24,
    yearly: 19,
    blurb: 'For growing teams that need more.',
    features: ['Unlimited workspaces', 'Advanced analytics', 'Priority support', 'Custom roles'],
    cta: 'Start Pro trial',
    featured: true,
  },
  {
    name: 'Business',
    monthly: 79,
    yearly: 64,
    blurb: 'For organizations with security needs.',
    features: ['SSO & audit logs', 'Dedicated manager', '99.9% uptime SLA', 'Custom contracts'],
    cta: 'Contact sales',
    featured: false,
  },
] as const;

const FAQ = [
  {
    q: 'Can I change plans later?',
    a: 'Yes. Upgrade or downgrade at any time. Changes apply on your next billing cycle.',
  },
  {
    q: 'Do you offer refunds?',
    a: 'Every paid plan comes with a 14-day money-back guarantee, no questions asked.',
  },
] as const;

export function PricingScreen() {
  const pick = usePick();
  const [yearly, setYearly] = useState(true);

  return (
    <div className="min-h-full">
      <section className="px-5 pb-6 pt-9 text-center @xl:px-10">
        <h1
          {...pick('text')}
          className="font-display text-2xl font-extrabold tracking-tight text-[var(--pv-text)] @xl:text-4xl"
        >
          Simple pricing for every team
        </h1>
        <p {...pick('muted')} className="mx-auto mt-2 max-w-md text-sm text-[var(--pv-muted)]">
          Start free and upgrade when you grow. Cancel anytime.
        </p>
        <div className="mt-1.5 flex justify-center gap-1.5">
          <AuditPin id="text-on-bg" />
          <AuditPin id="muted-on-bg" />
        </div>

        {/* Billing toggle */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <div
            {...pick('border')}
            role="group"
            aria-label="Billing period"
            className="inline-flex rounded-full border border-[var(--pv-border)] bg-[var(--pv-surface)] p-0.5"
          >
            {(['Monthly', 'Yearly'] as const).map((label) => {
              const active = (label === 'Yearly') === yearly;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={(event) => {
                    event.stopPropagation();
                    setYearly(label === 'Yearly');
                  }}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--pv-primary)] text-[var(--pv-on-primary)]'
                      : 'text-[var(--pv-muted)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <PvBadge tone="success">Save 20%</PvBadge>
          <AuditPin id="success-badge" />
        </div>
      </section>

      {/* Tiers */}
      <section className="grid gap-3 px-5 pb-6 @2xl:grid-cols-3 @xl:px-10">
        {TIERS.map((tier) => {
          const price = yearly ? tier.yearly : tier.monthly;
          return (
            <PvCard key={tier.name} highlight={tier.featured} className="relative flex flex-col p-4">
              {tier.featured && (
                <PvBadge tone="primary" className="absolute -top-2.5 left-4">
                  Most popular
                </PvBadge>
              )}

              <h3 {...pick('text')} className="font-display text-sm font-bold text-[var(--pv-text)]">
                {tier.name}
              </h3>
              <p {...pick('muted')} className="mt-0.5 text-xs text-[var(--pv-muted)]">
                {tier.blurb}
              </p>

              <p className="mt-3 flex items-baseline gap-1">
                <span
                  {...pick('text')}
                  className="font-display text-3xl font-extrabold tabular-nums text-[var(--pv-text)]"
                >
                  ${price}
                </span>
                <span className="text-xs text-[var(--pv-muted)]">/ month</span>
              </p>

              <ul className="my-4 flex-1 space-y-2">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-xs text-[var(--pv-text)]">
                    <Check
                      {...pick('success')}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--pv-success)]"
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              <PvButton variant={tier.featured ? 'primary' : 'secondary'} fullWidth>
                {tier.cta}
              </PvButton>

              {tier.featured && (
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  <AuditPin id="onPrimary-on-primary" />
                  <AuditPin id="primary-on-surface" />
                  <AuditPin id="text-on-surface" />
                  <AuditPin id="muted-on-surface" />
                </div>
              )}
            </PvCard>
          );
        })}
      </section>

      {/* FAQ */}
      <section className="px-5 pb-8 @xl:px-10">
        <PvCard className="divide-y divide-[var(--pv-border)]">
          {FAQ.map((item) => (
            <div key={item.q} className="p-4">
              <h3 {...pick('text')} className="text-sm font-bold text-[var(--pv-text)]">
                {item.q}
              </h3>
              <p {...pick('muted')} className="mt-1 text-xs leading-relaxed text-[var(--pv-muted)]">
                {item.a}
              </p>
            </div>
          ))}
        </PvCard>
      </section>

      <footer className="border-t border-[var(--pv-border)] px-5 py-4 text-[11px] text-[var(--pv-muted)] @xl:px-10">
        © 2026 Acme Inc. All rights reserved.
      </footer>
    </div>
  );
}
