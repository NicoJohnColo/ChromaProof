import {
  Bell,
  ChartColumn,
  FileText,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import { AuditPin } from '../components/AuditPin';
import { BrandMark, PvBadge, PvButton, PvCard, type PvBadgeTone } from '../components/kit';
import { usePick } from '../previewContext';

const NAV = [
  { icon: LayoutDashboard, label: 'Overview', active: true },
  { icon: ChartColumn, label: 'Analytics', active: false },
  { icon: Users, label: 'Customers', active: false },
  { icon: FileText, label: 'Invoices', active: false },
  { icon: Settings, label: 'Settings', active: false },
] as const;

const KPIS: ReadonlyArray<{
  label: string;
  value: string;
  trend: string;
  tone: Exclude<PvBadgeTone, 'primary' | 'neutral'>;
  pin: string;
}> = [
  { label: 'Revenue', value: '$48.2k', trend: '+12.4%', tone: 'success', pin: 'success-badge' },
  { label: 'Active users', value: '2,847', trend: '+4.1%', tone: 'success', pin: '' },
  { label: 'Pending', value: '36', trend: 'Review', tone: 'warning', pin: 'warning-badge' },
  { label: 'Churn', value: '2.3%', trend: '+0.6%', tone: 'danger', pin: 'danger-badge' },
];

const BARS = [38, 54, 46, 70, 62, 88, 74] as const;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

const ROWS: ReadonlyArray<{
  name: string;
  plan: string;
  status: string;
  tone: Exclude<PvBadgeTone, 'primary' | 'neutral'>;
  amount: string;
}> = [
  { name: 'Northwind Ltd', plan: 'Business', status: 'Paid', tone: 'success', amount: '$1,240' },
  { name: 'Globex Corp', plan: 'Team', status: 'Pending', tone: 'warning', amount: '$480' },
  { name: 'Initech', plan: 'Starter', status: 'Overdue', tone: 'danger', amount: '$96' },
  { name: 'Umbrella Co', plan: 'Business', status: 'Paid', tone: 'success', amount: '$2,010' },
];

export function DashboardScreen() {
  const pick = usePick();

  return (
    <div className="flex h-full min-h-0">
      {/* Sidebar */}
      <aside
        {...pick('surface')}
        className="flex w-12 shrink-0 flex-col gap-1 overflow-y-auto border-r border-[var(--pv-border)] bg-[var(--pv-surface)] p-2 @2xl:w-48 @2xl:p-3"
      >
        <div className="mb-2 flex items-center gap-2 px-1 py-1.5">
          <BrandMark />
          <span className="hidden font-display text-sm font-extrabold tracking-tight text-[var(--pv-text)] @2xl:inline">
            Acme
          </span>
        </div>

        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              {...pick(item.active ? 'text' : 'muted')}
              className={`relative flex items-center gap-2.5 rounded-lg px-2 py-2 text-left text-xs font-semibold ${
                item.active
                  ? 'bg-[var(--pv-bg)] text-[var(--pv-text)]'
                  : 'text-[var(--pv-muted)]'
              }`}
            >
              {item.active && (
                <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-[var(--pv-primary)]" />
              )}
              <Icon className="h-4 w-4 shrink-0" />
              <span className="hidden @2xl:inline">{item.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Main */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header
          {...pick('surface')}
          className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--pv-border)] bg-[var(--pv-surface)] px-4 py-2.5"
        >
          <div
            {...pick('border')}
            className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[var(--pv-border)] bg-[var(--pv-bg)] px-2.5 @xl:max-w-xs @xl:flex-none @xl:basis-72"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[var(--pv-muted)]" />
            <input
              aria-label="Search dashboard"
              placeholder="Search customers, invoices…"
              className="min-w-0 flex-1 bg-transparent text-xs text-[var(--pv-text)] placeholder:text-[var(--pv-muted)] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <Bell className="h-4 w-4 text-[var(--pv-muted)]" />
            <span
              {...pick('primary')}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--pv-primary)] text-[10px] font-bold text-[var(--pv-on-primary)]"
            >
              AK
            </span>
          </div>
        </header>

        <div
          data-pv-scroll="true"
          className="@container min-h-0 flex-1 space-y-4 overflow-y-auto p-4 @xl:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2
                {...pick('text')}
                className="font-display text-lg font-extrabold text-[var(--pv-text)]"
              >
                Overview
              </h2>
              <p {...pick('muted')} className="text-xs text-[var(--pv-muted)]">
                Performance for the last 7 days.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AuditPin id="text-on-bg" />
              <PvButton size="sm">
                <Plus className="h-3.5 w-3.5" />
                New report
              </PvButton>
              <AuditPin id="onPrimary-on-primary" />
            </div>
          </div>

          {/* KPI cards */}
          <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
            {KPIS.map((kpi, index) => (
              <PvCard key={kpi.label} className="p-3.5">
                <p {...pick('muted')} className="text-[11px] font-semibold text-[var(--pv-muted)]">
                  {kpi.label}
                </p>
                <p
                  {...pick('text')}
                  className="mt-1 font-display text-xl font-extrabold text-[var(--pv-text)]"
                >
                  {kpi.value}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <PvBadge tone={kpi.tone}>{kpi.trend}</PvBadge>
                  {kpi.pin && <AuditPin id={kpi.pin} />}
                  {index === 0 && <AuditPin id="muted-on-surface" />}
                </div>
              </PvCard>
            ))}
          </div>

          {/* Chart */}
          <PvCard className="p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 {...pick('text')} className="font-display text-sm font-bold text-[var(--pv-text)]">
                Weekly revenue
              </h3>
              <div className="flex items-center gap-1.5">
                <AuditPin id="text-on-surface" />
                <AuditPin id="primary-on-surface" />
              </div>
            </div>
            <div className="flex h-32 items-end gap-2">
              {BARS.map((height, index) => (
                <div key={DAYS[index]} className="flex h-full flex-1 flex-col items-center gap-1.5">
                  <div
                    {...pick('border')}
                    className="relative w-full flex-1 overflow-hidden rounded-md bg-[var(--pv-bg)]"
                  >
                    <div
                      {...pick('primary')}
                      style={{ height: `${height}%` }}
                      className="absolute inset-x-0 bottom-0 rounded-md bg-[var(--pv-primary)]"
                    />
                  </div>
                  <span className="text-[10px] text-[var(--pv-muted)]">{DAYS[index]}</span>
                </div>
              ))}
            </div>
          </PvCard>

          {/* Recent invoices */}
          <PvCard className="overflow-hidden">
            <div className="border-b border-[var(--pv-border)] px-4 py-3">
              <h3 {...pick('text')} className="font-display text-sm font-bold text-[var(--pv-text)]">
                Recent invoices
              </h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr {...pick('muted')} className="bg-[var(--pv-bg)] text-[11px] text-[var(--pv-muted)]">
                  <th className="px-4 py-2 font-semibold">Customer</th>
                  <th className="hidden px-2 py-2 font-semibold @xl:table-cell">Plan</th>
                  <th className="px-2 py-2 font-semibold">Status</th>
                  <th className="px-4 py-2 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row.name} className="border-t border-[var(--pv-border)]">
                    <td className="px-4 py-2.5 font-semibold text-[var(--pv-text)]">{row.name}</td>
                    <td className="hidden px-2 py-2.5 text-[var(--pv-muted)] @xl:table-cell">
                      {row.plan}
                    </td>
                    <td className="px-2 py-2.5">
                      <PvBadge tone={row.tone}>{row.status}</PvBadge>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-[var(--pv-text)]">
                      {row.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PvCard>
        </div>
      </div>
    </div>
  );
}
