import { useState } from 'react';
import { AlertCircle, GitBranch, Globe, Lock, Mail } from 'lucide-react';
import { AuditPin } from '../components/AuditPin';
import { PvButton, PvCard } from '../components/kit';
import { usePick, usePreview } from '../previewContext';

export function LoginScreen() {
  const pick = usePick();
  const { navigate, mode } = usePreview();
  const [email, setEmail] = useState('alex@acme.io');
  const [password, setPassword] = useState('');

  return (
    <div className="flex min-h-full flex-col px-4 py-8">
      <PvCard className="mx-auto my-auto w-full max-w-sm p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2
                {...pick('text')}
                className="font-display text-xl font-extrabold text-[var(--pv-text)]"
              >
                Welcome back
              </h2>
              <p {...pick('muted')} className="mt-0.5 text-xs text-[var(--pv-muted)]">
                Sign in to continue to your workspace.
              </p>
            </div>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <AuditPin id="text-on-surface" />
            <AuditPin id="muted-on-surface" />
          </div>

          {/* Validation alert */}
          <div
            role="alert"
            {...pick('danger')}
            className="mt-4 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold"
            style={{
              color: 'var(--pv-danger)',
              backgroundColor: 'var(--pv-danger-tint)',
            }}
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span className="flex-1">Incorrect email or password.</span>
            <AuditPin id="danger-badge" />
          </div>

          <form
            className="mt-4 space-y-3"
            onSubmit={(event) => event.preventDefault()}
            aria-label={`${mode} sign-in form`}
          >
            <label className="block">
              <span {...pick('text')} className="mb-1 block text-xs font-semibold text-[var(--pv-text)]">
                Email
              </span>
              <span
                {...pick('primary')}
                className="flex h-9 items-center gap-2 rounded-lg border border-[var(--pv-primary)] bg-[var(--pv-bg)] px-2.5 shadow-[0_0_0_3px_var(--pv-surface),0_0_0_5px_var(--pv-primary)]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--pv-muted)]" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-xs text-[var(--pv-text)] focus:outline-none"
                />
              </span>
              <span className="mt-2 block">
                <AuditPin id="primary-on-surface" />
              </span>
            </label>

            <label className="block">
              <span className="mb-1 flex items-center justify-between text-xs">
                <span {...pick('text')} className="font-semibold text-[var(--pv-text)]">
                  Password
                </span>
                <button
                  type="button"
                  {...pick('primary')}
                  className="cursor-pointer font-semibold text-[var(--pv-primary)]"
                >
                  Forgot password?
                </button>
              </span>
              <span
                {...pick('border')}
                className="flex h-9 items-center gap-2 rounded-lg border border-[var(--pv-border)] bg-[var(--pv-bg)] px-2.5"
              >
                <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--pv-muted)]" />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className="min-w-0 flex-1 bg-transparent text-xs text-[var(--pv-text)] placeholder:text-[var(--pv-muted)] focus:outline-none"
                />
              </span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[var(--pv-muted)]">
              <input type="checkbox" defaultChecked className="accent-[var(--pv-primary)]" />
              Remember me for 30 days
            </label>

            <PvButton type="submit" fullWidth>
              Sign in
            </PvButton>
            <div className="flex justify-center">
              <AuditPin id="onPrimary-on-primary" />
            </div>
          </form>

          <div className="my-4 flex items-center gap-3 text-[11px] text-[var(--pv-muted)]">
            <span className="h-px flex-1 bg-[var(--pv-border)]" />
            or continue with
            <span className="h-px flex-1 bg-[var(--pv-border)]" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <PvButton variant="secondary" size="sm">
              <Globe className="h-3.5 w-3.5" />
              Google
            </PvButton>
            <PvButton variant="secondary" size="sm">
              <GitBranch className="h-3.5 w-3.5" />
              GitHub
            </PvButton>
          </div>

          <p className="mt-4 text-center text-xs text-[var(--pv-muted)]">
            New to Acme?{' '}
            <button
              type="button"
              onClick={() => navigate('pricing')}
              className="cursor-pointer font-semibold text-[var(--pv-primary)]"
            >
              Create an account
            </button>
          </p>
        </PvCard>
    </div>
  );
}
