import { ConvexHttpClient } from 'convex/browser';
import { anyApi } from 'convex/server';
import type {
  AdminChartsData,
  AdminOverviewData,
  AdminRecordItem,
  AreaBreakdown,
  BusinessTypeId,
  ScoreBand,
} from '../src/types/audit';

function getClient(): ConvexHttpClient {
  const url = (process.env.CONVEX_URL || process.env.VITE_CONVEX_URL || '').trim();
  if (!url) {
    throw new Error('CONVEX_URL is not configured');
  }
  return new ConvexHttpClient(url);
}

export function isConvexConfigured(): boolean {
  return Boolean((process.env.CONVEX_URL || process.env.VITE_CONVEX_URL || '').trim());
}

export const convexAdapter = {
  async recordStart(input: {
    businessType: BusinessTypeId;
    businessTypeLabel: string;
    source: string;
    ref?: string | null;
  }) {
    const client = getClient();
    return client.mutation(anyApi.audits.recordStart, {
      businessType: input.businessType,
      businessTypeLabel: input.businessTypeLabel,
      source: input.source,
      ref: input.ref ?? undefined,
    }) as Promise<{ auditId: string; clientToken: string }>;
  },

  async saveAudit(input: {
    auditId?: string;
    clientToken?: string;
    businessType: BusinessTypeId;
    businessTypeLabel: string;
    score: number;
    band: ScoreBand;
    biggestLeak: string;
    answers: AreaBreakdown[];
    source: string;
    ref?: string | null;
  }) {
    const client = getClient();
    return client.mutation(anyApi.audits.saveAudit, {
      auditId: input.auditId,
      clientToken: input.clientToken,
      businessType: input.businessType,
      businessTypeLabel: input.businessTypeLabel,
      score: input.score,
      band: input.band,
      biggestLeak: input.biggestLeak,
      answers: input.answers,
      source: input.source,
      ref: input.ref ?? undefined,
    }) as Promise<{ auditId: string; clientToken: string }>;
  },

  async attachLead(input: {
    auditId: string;
    clientToken: string;
    businessName: string;
    contactName: string;
    whatsappNumber: string;
    businessType?: BusinessTypeId;
    businessTypeLabel?: string;
  }) {
    const client = getClient();
    return client.mutation(anyApi.audits.attachLead, {
      auditId: input.auditId,
      clientToken: input.clientToken,
      businessName: input.businessName,
      contactName: input.contactName,
      whatsappNumber: input.whatsappNumber,
      businessType: input.businessType,
      businessTypeLabel: input.businessTypeLabel,
    }) as Promise<{ leadId: string }>;
  },

  async markWhatsappClicked(input: { auditId: string; clientToken: string }) {
    const client = getClient();
    return client.mutation(anyApi.audits.markWhatsappClicked, {
      auditId: input.auditId,
      clientToken: input.clientToken,
    }) as Promise<{ ok: boolean }>;
  },

  async login(password: string) {
    const client = getClient();
    return client.mutation(anyApi.admin.login, { password }) as Promise<{
      sessionToken: string;
      expiresAt: number;
    }>;
  },

  async logout(sessionToken: string) {
    const client = getClient();
    return client.mutation(anyApi.admin.logout, { sessionToken }) as Promise<{
      ok: boolean;
    }>;
  },

  async verifySession(sessionToken: string): Promise<boolean> {
    if (!sessionToken) return false;
    const client = getClient();
    const res = (await client.query(anyApi.admin.verifySession, {
      sessionToken,
    })) as { valid: boolean };
    return Boolean(res?.valid);
  },

  async getOverview(sessionToken: string): Promise<AdminOverviewData> {
    const client = getClient();
    return client.query(anyApi.admin.getOverview, {
      sessionToken,
    }) as Promise<AdminOverviewData>;
  },

  async getCharts(sessionToken: string): Promise<AdminChartsData> {
    const client = getClient();
    return client.query(anyApi.admin.getCharts, {
      sessionToken,
    }) as Promise<AdminChartsData>;
  },

  async listLeads(
    sessionToken: string,
    filters: {
      search?: string;
      status?: string;
      businessType?: string;
      source?: string;
      sortBy?: string;
      sortDir?: string;
      includeAnonymous?: boolean;
    }
  ): Promise<AdminRecordItem[]> {
    const client = getClient();
    return client.query(anyApi.admin.listLeads, {
      sessionToken,
      search: filters.search,
      status: filters.status,
      businessType: filters.businessType,
      source: filters.source,
      sortBy: filters.sortBy,
      sortDir: filters.sortDir,
      includeAnonymous: filters.includeAnonymous,
    }) as Promise<AdminRecordItem[]>;
  },

  async getLeadDetail(
    sessionToken: string,
    auditId: string
  ): Promise<AdminRecordItem | null> {
    const client = getClient();
    return client.query(anyApi.admin.getLeadDetail, {
      sessionToken,
      auditId,
    }) as Promise<AdminRecordItem | null>;
  },

  async updateLeadStatus(sessionToken: string, auditId: string, status: string) {
    const client = getClient();
    return client.mutation(anyApi.admin.updateLeadStatus, {
      sessionToken,
      auditId,
      status,
    }) as Promise<{ ok: boolean; status: string }>;
  },
};
