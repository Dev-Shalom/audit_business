import type {
  AdminChartsData,
  AdminOverviewData,
  AdminRecordItem,
  AreaBreakdown,
  BusinessTypeId,
  LeadStatus,
  ScoreBand,
} from '../types/audit';

const DEFAULT_HEADERS: HeadersInit = {
  'Content-Type': 'application/json',
  'X-Requested-With': 'XMLHttpRequest',
};

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      ...DEFAULT_HEADERS,
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // Ignore non-JSON error bodies.
    }
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return (await res.json()) as T;
}

export function recordAuditStart(payload: {
  businessType: BusinessTypeId;
  source: string;
  ref: string | null;
}) {
  return requestJson<{ auditId: string; clientToken: string }>('/api/audits/start', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function saveCompletedAudit(payload: {
  auditId?: string;
  clientToken?: string;
  businessType: BusinessTypeId;
  score: number;
  band: ScoreBand;
  biggestLeak: string;
  answers: AreaBreakdown[];
  source: string;
  ref: string | null;
}) {
  return requestJson<{ auditId: string; clientToken: string }>('/api/audits/save', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function attachLeadDetails(payload: {
  auditId: string;
  clientToken: string;
  businessName: string;
  contactName: string;
  whatsappNumber: string;
  businessType: BusinessTypeId;
}) {
  return requestJson<{ ok: boolean; leadId: string }>('/api/audits/lead', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function recordWhatsappClick(payload: {
  auditId: string;
  clientToken: string;
}) {
  return requestJson<{ ok: boolean }>('/api/audits/whatsapp', {
    method: 'POST',
    keepalive: true,
    body: JSON.stringify(payload),
  });
}

export function fetchAdminSession() {
  return requestJson<{
    authenticated: boolean;
    setupRequired: boolean;
    storageMode: 'convex' | 'local';
  }>('/api/admin/session');
}

export function setupAdminPassword(password: string) {
  return requestJson<{ ok: boolean; authenticated: boolean }>('/api/admin/setup', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function loginAdmin(password: string) {
  return requestJson<{ ok: boolean; authenticated: boolean }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function logoutAdmin() {
  return requestJson<{ ok: boolean }>('/api/admin/logout', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export function fetchAdminOverview() {
  return requestJson<AdminOverviewData>('/api/admin/overview');
}

export function fetchAdminCharts() {
  return requestJson<AdminChartsData>('/api/admin/charts');
}

export interface LeadFilters {
  search?: string;
  status?: string;
  businessType?: string;
  source?: string;
  sortBy?: 'date' | 'score';
  sortDir?: 'asc' | 'desc';
  includeAnonymous?: boolean;
}

function buildFilterQuery(filters: LeadFilters): string {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.businessType && filters.businessType !== 'all') {
    params.set('businessType', filters.businessType);
  }
  if (filters.source && filters.source !== 'all') params.set('source', filters.source);
  if (filters.sortBy) params.set('sortBy', filters.sortBy);
  if (filters.sortDir) params.set('sortDir', filters.sortDir);
  if (filters.includeAnonymous === false) params.set('includeAnonymous', 'false');
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function fetchAdminLeads(filters: LeadFilters) {
  return requestJson<{ items: AdminRecordItem[] }>(
    `/api/admin/leads${buildFilterQuery(filters)}`
  );
}

export function fetchAdminLeadDetail(auditId: string) {
  return requestJson<AdminRecordItem>(`/api/admin/leads/${encodeURIComponent(auditId)}`);
}

export function updateAdminLeadStatus(auditId: string, status: LeadStatus) {
  return requestJson<{ ok: boolean; status: LeadStatus }>(
    `/api/admin/leads/${encodeURIComponent(auditId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
}

export function getAdminCsvExportUrl(filters: LeadFilters): string {
  return `/api/admin/leads/export${buildFilterQuery(filters)}`;
}
