import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { LEAD_STATUSES, type AdminRecordItem, type LeadStatus } from '../../types/audit';
import {
  buildAdminLeadWhatsappUrl,
  formatDateTime,
  formatSourceLabel,
} from '../../utils/leadUtils';

interface AdminLeadDrawerProps {
  lead: AdminRecordItem | null;
  onClose: () => void;
  onStatusChange: (auditId: string, status: LeadStatus) => Promise<void>;
}

function getStatusBarClass(status: string): string {
  if (status === 'In place') return 'bg-accent';
  if (status === 'Partly set') return 'bg-warn';
  return 'bg-risk';
}

function getStatusTextClass(status: string): string {
  if (status === 'In place') return 'text-accent';
  if (status === 'Partly set') return 'text-warn';
  return 'text-risk';
}

export function AdminLeadDrawer({
  lead,
  onClose,
  onStatusChange,
}: AdminLeadDrawerProps) {
  const [savingStatus, setSavingStatus] = useState(false);

  useEffect(() => {
    if (!lead) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lead, onClose]);

  if (!lead) return null;

  const waFollowupUrl =
    !lead.isAnonymous && lead.whatsappNumber
      ? buildAdminLeadWhatsappUrl({
          contactName: lead.contactName,
          businessName: lead.businessName,
          businessTypeLabel: lead.businessTypeLabel,
          whatsappNumber: lead.whatsappNumber,
          score: lead.score,
          biggestLeak: lead.biggestLeak,
        })
      : null;

  async function handleStatusChange(nextStatus: LeadStatus) {
    if (!lead || nextStatus === lead.status) return;
    setSavingStatus(true);
    try {
      await onStatusChange(lead.auditId, nextStatus);
    } finally {
      setSavingStatus(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-ink/35"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-step-forward flex h-full w-full max-w-xl flex-col border-l border-border-strong bg-surface">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 border-b border-border-hair px-5 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0">
            <p className="small-caps text-xs font-medium text-ink-muted">
              {lead.isAnonymous ? 'Anonymous audit' : 'Captured lead'} · {lead.businessTypeLabel}
            </p>
            <h2
              id="lead-detail-title"
              className="mt-1 truncate font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
            >
              {lead.businessName || 'Anonymous submission'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close lead details"
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-border-hair bg-surface-subtle text-ink-secondary transition-colors duration-150 hover:border-ink hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {/* Score & status pipeline */}
          <div className="grid grid-cols-1 gap-5 border-b border-border-hair pb-6 sm:grid-cols-2 sm:items-end">
            <div>
              <p className="small-caps text-xs font-medium text-ink-muted">
                Audit score
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-4xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
                  {lead.score}
                </span>
                <span className="font-display text-lg text-ink-muted tabular-nums">/ 100</span>
              </div>
              <p className="mt-1 text-xs text-ink-secondary">{lead.band}</p>
            </div>

            <div>
              <label
                htmlFor="drawer-status-select"
                className="small-caps block text-xs font-medium text-ink-muted"
              >
                Status pipeline
              </label>
              <select
                id="drawer-status-select"
                value={lead.status}
                disabled={savingStatus}
                onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
                className="mt-2 block min-h-[44px] w-full border border-border-strong bg-surface-subtle px-3 py-2 text-sm font-medium text-ink transition-colors duration-150 focus:border-accent focus:bg-surface focus:outline-none disabled:opacity-60"
              >
                {LEAD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Contact details & one-tap WhatsApp */}
          <dl className="grid grid-cols-1 gap-4 border-b border-border-hair py-6 text-sm sm:grid-cols-2">
            <div>
              <dt className="small-caps text-[11px] font-medium text-ink-muted">Contact</dt>
              <dd className="mt-1 font-medium text-ink">
                {lead.contactName || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt className="small-caps text-[11px] font-medium text-ink-muted">WhatsApp</dt>
              <dd className="mt-1 font-medium text-ink tabular-nums">
                {lead.whatsappNumber || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt className="small-caps text-[11px] font-medium text-ink-muted">Source</dt>
              <dd className="mt-1 text-ink">
                {formatSourceLabel(lead.source)}
                {lead.ref ? ` · ref: ${lead.ref}` : ''}
              </dd>
            </div>
            <div>
              <dt className="small-caps text-[11px] font-medium text-ink-muted">Completed</dt>
              <dd className="mt-1 text-ink tabular-nums">{formatDateTime(lead.createdAt)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="small-caps text-[11px] font-medium text-ink-muted">Biggest leak</dt>
              <dd className="mt-1 font-medium text-ink">{lead.biggestLeak}</dd>
            </div>
          </dl>

          {waFollowupUrl && (
            <div className="border-b border-border-hair py-5">
              <a
                href={waFollowupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-accent px-5 py-3 text-sm font-medium text-surface transition-colors duration-150 hover:bg-accent-hover active:scale-[0.985]"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                <span>Open WhatsApp chat with {lead.contactName.trim() || lead.businessName.trim() || 'lead'}</span>
              </a>
              <p className="mt-2 text-center text-xs text-ink-muted">
                Prefilled with a short follow-up referencing their score and biggest leak.
              </p>
            </div>
          )}

          {/* All 8 answers */}
          <div className="pt-6">
            <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-ink">
              All eight answers
            </h3>

            <div className="mt-4 divide-y divide-border-hair border-y border-border-hair">
              {lead.answers.map((ans) => (
                <div key={ans.key} className="py-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="small-caps text-xs font-medium text-ink-muted">
                      {ans.topicLabel}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span className="flex items-center gap-1" aria-hidden="true">
                        {[1, 2, 3].map((step) => (
                          <span
                            key={step}
                            className={`h-[3px] w-3 ${
                              ans.score >= step
                                ? getStatusBarClass(ans.status)
                                : 'bg-border-hair'
                            }`}
                          />
                        ))}
                      </span>
                      <span className={`text-xs font-medium ${getStatusTextClass(ans.status)}`}>
                        {ans.status}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-ink">{ans.selectedLabel}</p>
                  {ans.score < 3 && (
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      Fix first: {ans.firstFix}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
