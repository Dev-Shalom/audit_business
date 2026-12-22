import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  LogOut,
  Search,
} from 'lucide-react';
import { BUSINESS_TYPES } from '../../data/auditData';
import {
  LEAD_STATUSES,
  type AdminChartsData,
  type AdminOverviewData,
  type AdminRecordItem,
  type LeadStatus,
} from '../../types/audit';
import {
  fetchAdminCharts,
  fetchAdminLeads,
  fetchAdminOverview,
  fetchAdminSession,
  getAdminCsvExportUrl,
  logoutAdmin,
  updateAdminLeadStatus,
  type LeadFilters,
} from '../../utils/api';
import { formatShortDate, formatSourceLabel } from '../../utils/leadUtils';
import { AdminCharts } from './AdminCharts';
import { AdminLeadDrawer } from './AdminLeadDrawer';
import { AdminLogin } from './AdminLogin';

interface AdminPageProps {
  onNavigateHome: () => void;
}

function getStatusColorClass(status: LeadStatus): string {
  switch (status) {
    case 'Won':
    case 'Demo booked':
      return 'text-accent';
    case 'Proposal sent':
    case 'Contacted':
      return 'text-warn';
    case 'Lost':
      return 'text-risk';
    case 'New':
    default:
      return 'text-ink';
  }
}

export function AdminPage({ onNavigateHome }: AdminPageProps) {
  const [authState, setAuthState] = useState<'loading' | 'unauth' | 'auth'>('loading');
  const [setupRequired, setSetupRequired] = useState(false);
  const [storageMode, setStorageMode] = useState<'convex' | 'local' | 'unknown'>('unknown');
  const [sessionError, setSessionError] = useState<string | null>(null);

  const [tab, setTab] = useState<'overview' | 'leads'>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [charts, setCharts] = useState<AdminChartsData | null>(null);
  const [leads, setLeads] = useState<AdminRecordItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<AdminRecordItem | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [sortOption, setSortOption] = useState<'date-desc' | 'date-asc' | 'score-asc' | 'score-desc'>('date-desc');
  const [includeAnonymous, setIncludeAnonymous] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const res = await fetchAdminSession();
      setSessionError(null);
      setSetupRequired(res.setupRequired);
      setStorageMode(res.storageMode);
      setAuthState(res.authenticated ? 'auth' : 'unauth');
    } catch (err) {
      setStorageMode('unknown');
      setSessionError(
        err instanceof Error ? err.message : 'Could not reach the admin API.'
      );
      setAuthState('unauth');
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const currentFilters: LeadFilters = {
    search: search.trim() || undefined,
    status: statusFilter,
    businessType: typeFilter,
    source: sourceFilter,
    sortBy: sortOption.startsWith('score') ? 'score' : 'date',
    sortDir: sortOption.endsWith('asc') ? 'asc' : 'desc',
    includeAnonymous,
  };

  const loadDashboard = useCallback(async () => {
    if (authState !== 'auth') return;
    setLoadingData(true);
    setDataError(null);
    try {
      const [ov, ch, list] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminCharts(),
        fetchAdminLeads({
          search: search.trim() || undefined,
          status: statusFilter,
          businessType: typeFilter,
          source: sourceFilter,
          sortBy: sortOption.startsWith('score') ? 'score' : 'date',
          sortDir: sortOption.endsWith('asc') ? 'asc' : 'desc',
          includeAnonymous,
        }),
      ]);
      setOverview(ov);
      setCharts(ch);
      setLeads(list.items);
      setStorageMode(ov.storageMode);
    } catch (err) {
      const status = (err as Error & { status?: number })?.status;
      if (status === 401) {
        setAuthState('unauth');
        return;
      }
      setDataError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoadingData(false);
    }
  }, [authState, search, statusFilter, typeFilter, sourceFilter, sortOption, includeAnonymous]);

  useEffect(() => {
    if (authState !== 'auth') return;
    const timer = window.setTimeout(() => {
      loadDashboard();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [authState, loadDashboard]);

  async function handleLogout() {
    await logoutAdmin();
    setOverview(null);
    setCharts(null);
    setLeads([]);
    setSelectedLead(null);
    await checkSession();
  }

  async function handleStatusChange(auditId: string, nextStatus: LeadStatus) {
    await updateAdminLeadStatus(auditId, nextStatus);
    setLeads((prev) =>
      prev.map((item) => (item.auditId === auditId ? { ...item, status: nextStatus } : item))
    );
    setSelectedLead((prev) =>
      prev && prev.auditId === auditId ? { ...prev, status: nextStatus } : prev
    );
  }

  if (authState === 'loading') {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-canvas text-sm text-ink-muted">
        Checking admin session...
      </div>
    );
  }

  if (authState === 'unauth') {
    return (
      <AdminLogin
        setupRequired={setupRequired}
        storageMode={storageMode}
        initialError={sessionError}
        onAuthenticated={() => {
          setSetupRequired(false);
          setSessionError(null);
          setAuthState('auth');
        }}
        onNavigateHome={onNavigateHome}
      />
    );
  }

  const exportUrl = getAdminCsvExportUrl(currentFilters);
  const funnelMax = Math.max(1, overview?.funnel.started ?? 0);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-border-hair bg-canvas">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="shrink-0 whitespace-nowrap font-display text-[1.0625rem] font-semibold tracking-[-0.025em] text-ink transition-opacity duration-150 hover:opacity-70"
            >
              Shalom Uwagboe
            </button>
            <span className="hidden text-border-strong sm:inline" aria-hidden="true">/</span>
            <span className="small-caps hidden text-xs font-medium text-ink-muted sm:inline">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={onNavigateHome}
              className="link-glide hidden whitespace-nowrap text-sm font-medium text-ink-secondary transition-colors duration-150 hover:text-ink md:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Audit page</span>
            </button>

            <a
              href={exportUrl}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap border border-border-strong bg-surface px-3.5 py-1.5 text-sm font-medium text-ink transition-colors duration-150 hover:border-accent hover:text-accent active:scale-[0.98]"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Export CSV</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap border border-border-hair bg-surface-subtle px-3 py-1.5 text-sm font-medium text-ink-secondary transition-colors duration-150 hover:border-ink hover:text-ink active:scale-[0.98]"
              aria-label="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
        {/* Heading + Tab switch */}
        <div className="flex flex-col gap-5 border-b border-border-strong pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="small-caps text-xs font-medium text-ink-muted">
              Operations audit dashboard
              {storageMode === 'local' ? ' · Local preview storage' : ' · Convex'}
            </p>
            <h1 className="mt-1.5 font-display text-[2rem] font-semibold leading-tight tracking-[-0.026em] text-ink">
              Leads and analytics
            </h1>
          </div>

          <div className="flex items-center gap-6" role="tablist" aria-label="Admin sections">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'overview'}
              onClick={() => setTab('overview')}
              className={`border-b-2 pb-1.5 text-sm font-medium transition-colors duration-150 ${
                tab === 'overview'
                  ? 'border-accent text-ink'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'leads'}
              onClick={() => setTab('leads')}
              className={`border-b-2 pb-1.5 text-sm font-medium transition-colors duration-150 ${
                tab === 'leads'
                  ? 'border-accent text-ink'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              Leads ({leads.length})
            </button>
          </div>
        </div>

        {dataError && (
          <div
            role="alert"
            className="mt-6 border border-risk-border bg-risk-soft px-4 py-3 text-sm text-risk"
          >
            {dataError}
          </div>
        )}

        {tab === 'overview' && overview && (
          <div className="mt-8 space-y-8">
            {/* Clean hairline metric row */}
            <section
              className="grid grid-cols-2 divide-y divide-border-hair border border-border-strong bg-surface sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0"
              aria-label="Key audit figures"
            >
              <div className="p-5">
                <p className="small-caps text-[11px] font-medium text-ink-muted">Audits done</p>
                <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
                  {overview.totalCompleted}
                </p>
              </div>
              <div className="border-l border-border-hair p-5 lg:border-l-0">
                <p className="small-caps text-[11px] font-medium text-ink-muted">Leads captured</p>
                <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-accent tabular-nums">
                  {overview.totalLeads}
                </p>
              </div>
              <div className="p-5 sm:border-l sm:border-border-hair lg:border-l-0">
                <p className="small-caps text-[11px] font-medium text-ink-muted">Capture rate</p>
                <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
                  {overview.captureRate}%
                </p>
              </div>
              <div className="border-l border-border-hair p-5 sm:border-l-0 lg:border-l-0">
                <p className="small-caps text-[11px] font-medium text-ink-muted">Avg score</p>
                <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
                  {overview.averageScore}
                </p>
              </div>
              <div className="p-5 sm:border-l sm:border-border-hair lg:border-l-0">
                <p className="small-caps text-[11px] font-medium text-ink-muted">Today</p>
                <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
                  {overview.auditsToday}
                </p>
              </div>
              <div className="border-l border-border-hair p-5 lg:border-l-0">
                <p className="small-caps text-[11px] font-medium text-ink-muted">This week</p>
                <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
                  {overview.auditsThisWeek}
                </p>
              </div>
            </section>

            {/* Funnel */}
            <section className="animate-rise border border-border-strong bg-surface p-5 sm:p-6">
              <div className="border-b border-border-hair pb-3">
                <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-ink">
                  Audit funnel
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  From first business click through WhatsApp follow-up
                </p>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Started', count: overview.funnel.started },
                  { label: 'Finished', count: overview.funnel.finished },
                  { label: 'Captured', count: overview.funnel.captured },
                  { label: 'Messaged on WhatsApp', count: overview.funnel.messagedOnWhatsapp },
                ].map((step) => {
                  const pct =
                    overview.funnel.started > 0
                      ? Math.round((step.count / funnelMax) * 100)
                      : 0;
                  return (
                    <div key={step.label}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="small-caps text-xs font-medium text-ink-muted">
                          {step.label}
                        </span>
                        <span className="text-xs text-ink-muted tabular-nums">{pct}%</span>
                      </div>
                      <p className="mt-1 font-display text-2xl font-semibold text-ink tabular-nums">
                        {step.count}
                      </p>
                      <div className="mt-2 h-2 w-full bg-surface-muted">
                        <div
                          className="h-full bg-accent transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                          style={{ width: `${step.count > 0 ? Math.max(4, pct) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Charts */}
            {charts && <AdminCharts charts={charts} />}
          </div>
        )}

        {/* Leads Section (always shown on Leads tab, also summarized below on Overview) */}
        <section className="mt-10" aria-labelledby="leads-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2
              id="leads-heading"
              className="font-display text-xl font-semibold tracking-[-0.015em] text-ink"
            >
              {tab === 'overview' ? 'Recent audits and leads' : 'All audits and leads'}
            </h2>
            {tab === 'overview' && leads.length > 0 && (
              <button
                type="button"
                onClick={() => setTab('leads')}
                className="link-glide text-sm font-medium text-accent"
              >
                <span>Open full table</span>
              </button>
            )}
          </div>

          {/* Search & filter controls */}
          <div className="mt-4 grid grid-cols-1 gap-3 border border-border-strong bg-surface p-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-center">
            <div className="relative lg:col-span-4">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search business, contact, phone, leak..."
                aria-label="Search leads"
                className="block min-h-[42px] w-full border border-border-hair bg-surface-subtle pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:bg-surface focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="min-h-[42px] border border-border-hair bg-surface-subtle px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none lg:col-span-2"
            >
              <option value="all">All statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by business type"
              className="min-h-[42px] border border-border-hair bg-surface-subtle px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none lg:col-span-2"
            >
              <option value="all">All types</option>
              {BUSINESS_TYPES.map((bt) => (
                <option key={bt.id} value={bt.id}>
                  {bt.label}
                </option>
              ))}
            </select>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              aria-label="Filter by source"
              className="min-h-[42px] border border-border-hair bg-surface-subtle px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none lg:col-span-2"
            >
              <option value="all">All sources</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">Email</option>
              <option value="portfolio">Portfolio</option>
              <option value="status">Status</option>
              <option value="direct">Direct</option>
            </select>

            <select
              value={sortOption}
              onChange={(e) =>
                setSortOption(
                  e.target.value as 'date-desc' | 'date-asc' | 'score-asc' | 'score-desc'
                )
              }
              aria-label="Sort leads"
              className="min-h-[42px] border border-border-hair bg-surface-subtle px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none lg:col-span-2"
            >
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="score-asc">Lowest score</option>
              <option value="score-desc">Highest score</option>
            </select>

            <div className="sm:col-span-2 lg:col-span-12">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                <input
                  type="checkbox"
                  checked={includeAnonymous}
                  onChange={(e) => setIncludeAnonymous(e.target.checked)}
                  className="h-3.5 w-3.5 accent-accent"
                />
                <span>Include anonymous skipped audits</span>
              </label>
            </div>
          </div>

          {/* Table / Mobile ledger */}
          <div className="mt-4 border border-border-strong bg-surface">
            {loadingData && leads.length === 0 ? (
              <div className="px-6 py-14 text-center text-sm text-ink-muted">
                Loading audit records...
              </div>
            ) : leads.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="font-display text-lg font-semibold text-ink">
                  No matching records yet
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ink-secondary">
                  {search || statusFilter !== 'all' || typeFilter !== 'all' || sourceFilter !== 'all'
                    ? 'Try clearing one of the filters or search terms to see more records.'
                    : 'When a school or business owner completes the audit, their score and details will appear here automatically.'}
                </p>
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-border-strong bg-surface-subtle">
                      <tr>
                        <th className="small-caps px-3 py-3 text-[11px] font-medium text-ink-muted">Date</th>
                        <th className="small-caps px-3 py-3 text-[11px] font-medium text-ink-muted">Business</th>
                        <th className="small-caps px-3 py-3 text-[11px] font-medium text-ink-muted">Contact</th>
                        <th className="small-caps px-3 py-3 text-[11px] font-medium text-ink-muted">WhatsApp</th>
                        <th className="small-caps px-3 py-3 text-[11px] font-medium text-ink-muted">Type</th>
                        <th className="small-caps px-3 py-3 text-[11px] font-medium text-ink-muted">Score</th>
                        <th className="small-caps px-3 py-3 text-[11px] font-medium text-ink-muted">Biggest leak</th>
                        <th className="small-caps px-3 py-3 text-[11px] font-medium text-ink-muted">Source</th>
                        <th className="small-caps px-3 py-3 text-[11px] font-medium text-ink-muted">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-hair">
                      {(tab === 'overview' ? leads.slice(0, 8) : leads).map((item) => (
                        <tr
                          key={item.auditId}
                          onClick={() => setSelectedLead(item)}
                          className="cursor-pointer transition-colors duration-150 hover:bg-accent-soft/40"
                        >
                          <td className="whitespace-nowrap px-3 py-3 text-xs text-ink-secondary tabular-nums">
                            {formatShortDate(item.createdAt)}
                          </td>
                          <td className="max-w-[160px] truncate px-3 py-3 font-medium text-ink" title={item.businessName || 'Anonymous'}>
                            {item.businessName || (
                              <span className="font-normal text-ink-muted">Anonymous</span>
                            )}
                          </td>
                          <td className="max-w-[130px] truncate px-3 py-3 text-ink-secondary" title={item.contactName || 'Skipped'}>
                            {item.contactName || 'Skipped'}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-xs text-ink-secondary tabular-nums">
                            {item.whatsappNumber || 'None'}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-xs text-ink-secondary">
                            {item.businessTypeLabel}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 font-display font-semibold text-ink tabular-nums">
                            {item.score}
                          </td>
                          <td className="max-w-[175px] truncate px-3 py-3 text-xs text-ink-secondary" title={item.biggestLeak}>
                            {item.biggestLeak}
                          </td>
                          <td
                            className="max-w-[145px] truncate whitespace-nowrap px-3 py-3 text-xs text-ink-secondary"
                            title={`${formatSourceLabel(item.source)}${item.ref ? ` · ${item.ref}` : ''}`}
                          >
                            {formatSourceLabel(item.source)}
                            {item.ref ? ` · ${item.ref}` : ''}
                          </td>
                          <td
                            className="whitespace-nowrap px-3 py-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <select
                              value={item.status}
                              aria-label={`Status for ${item.businessName || 'anonymous audit'}`}
                              onChange={(e) =>
                                handleStatusChange(item.auditId, e.target.value as LeadStatus)
                              }
                              className={`min-h-[34px] border border-border-hair bg-surface px-2 py-1 text-xs font-medium focus:border-accent focus:outline-none ${getStatusColorClass(
                                item.status
                              )}`}
                            >
                              {LEAD_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile & tablet ledger rows */}
                <div className="divide-y divide-border-hair lg:hidden">
                  {(tab === 'overview' ? leads.slice(0, 8) : leads).map((item) => (
                    <button
                      key={item.auditId}
                      type="button"
                      onClick={() => setSelectedLead(item)}
                      className="block w-full px-4 py-4 text-left transition-colors duration-150 hover:bg-accent-soft/40"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-display text-base font-semibold text-ink">
                            {item.businessName || 'Anonymous audit'}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-secondary">
                            {item.contactName ? `${item.contactName} · ` : ''}
                            {item.businessTypeLabel} · {formatSourceLabel(item.source)}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-xl font-semibold text-ink tabular-nums">
                          {item.score}
                        </span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="truncate text-ink-muted">{item.biggestLeak}</span>
                        <span className={`font-medium ${getStatusColorClass(item.status)}`}>
                          {item.status}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <AdminLeadDrawer
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
