import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  AdminChartsData,
  AdminOverviewData,
  AdminRecordItem,
  AreaBreakdown,
  BusinessTypeId,
  LeadStatus,
  ScoreBand,
} from '../src/types/audit';
import { LEAD_STATUSES } from '../src/types/audit';
import { validateNigerianPhone } from '../src/utils/leadUtils';

interface StoredAudit {
  id: string;
  createdAt: number;
  completedAt?: number;
  businessType: BusinessTypeId;
  businessTypeLabel: string;
  score?: number;
  band?: ScoreBand;
  biggestLeak?: string;
  answers?: AreaBreakdown[];
  source: string;
  ref: string | null;
  status: LeadStatus;
  isAnonymous: boolean;
  whatsappClicked: boolean;
  whatsappClickedAt?: number;
  clientTokenHash: string;
}

interface StoredLead {
  id: string;
  auditId: string;
  createdAt: number;
  businessName: string;
  contactName: string;
  whatsappNumber: string;
  businessType: BusinessTypeId;
  businessTypeLabel: string;
  score: number;
  band: ScoreBand;
  biggestLeak: string;
  answers: AreaBreakdown[];
  source: string;
  ref: string | null;
  status: LeadStatus;
}

interface StoredSession {
  tokenHash: string;
  createdAt: number;
  expiresAt: number;
}

interface StoreShape {
  audits: StoredAudit[];
  leads: StoredLead[];
  adminSessions: StoredSession[];
  adminPasswordHash: string | null;
}

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'operations-audit-data')
  : path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'audit-store.json');
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const ah = crypto.createHash('sha256').update(a).digest();
  const bh = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ah, bh);
}

function readStore(): StoreShape {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return {
        audits: [],
        leads: [],
        adminSessions: [],
        adminPasswordHash: null,
      };
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      audits: Array.isArray(parsed.audits) ? parsed.audits : [],
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      adminSessions: Array.isArray(parsed.adminSessions) ? parsed.adminSessions : [],
      adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
    };
  } catch {
    return {
      audits: [],
      leads: [],
      adminSessions: [],
      adminPasswordHash: null,
    };
  }
}

function writeStore(store: StoreShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

function startOfDayUtc(timestamp: number): number {
  const d = new Date(timestamp);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function sanitizeSource(raw: string): string {
  const s = (raw || '').trim().toLowerCase();
  return ['whatsapp', 'email', 'portfolio', 'status', 'direct'].includes(s) ? s : 'direct';
}

function sanitizeRef(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().slice(0, 80).replace(/[^\w\s.-]/g, '').trim();
  return cleaned.length > 0 ? cleaned : null;
}

export const localStore = {
  recordStart(input: {
    businessType: BusinessTypeId;
    businessTypeLabel: string;
    source: string;
    ref?: string | null;
  }) {
    const store = readStore();
    const id = `aud_${crypto.randomBytes(8).toString('hex')}`;
    const clientToken = crypto.randomBytes(24).toString('hex');
    store.audits.push({
      id,
      createdAt: Date.now(),
      businessType: input.businessType,
      businessTypeLabel: input.businessTypeLabel,
      source: sanitizeSource(input.source),
      ref: sanitizeRef(input.ref),
      status: 'New',
      isAnonymous: true,
      whatsappClicked: false,
      clientTokenHash: hashToken(clientToken),
    });
    writeStore(store);
    return { auditId: id, clientToken };
  },

  saveAudit(input: {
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
    const store = readStore();
    const now = Date.now();
    const safeSource = sanitizeSource(input.source);
    const safeRef = sanitizeRef(input.ref);

    if (input.auditId && input.clientToken) {
      const existing = store.audits.find((a) => a.id === input.auditId);
      if (existing) {
        if (!timingSafeStringMatch(existing.clientTokenHash, hashToken(input.clientToken))) {
          throw new Error('Invalid audit token');
        }
        existing.completedAt = now;
        existing.businessType = input.businessType;
        existing.businessTypeLabel = input.businessTypeLabel;
        existing.score = Math.round(input.score);
        existing.band = input.band;
        existing.biggestLeak = input.biggestLeak;
        existing.answers = input.answers;
        existing.source = safeSource;
        existing.ref = safeRef;
        writeStore(store);
        return { auditId: existing.id, clientToken: input.clientToken };
      }
    }

    const id = `aud_${crypto.randomBytes(8).toString('hex')}`;
    const clientToken = crypto.randomBytes(24).toString('hex');
    store.audits.push({
      id,
      createdAt: now,
      completedAt: now,
      businessType: input.businessType,
      businessTypeLabel: input.businessTypeLabel,
      score: Math.round(input.score),
      band: input.band,
      biggestLeak: input.biggestLeak,
      answers: input.answers,
      source: safeSource,
      ref: safeRef,
      status: 'New',
      isAnonymous: true,
      whatsappClicked: false,
      clientTokenHash: hashToken(clientToken),
    });
    writeStore(store);
    return { auditId: id, clientToken };
  },

  attachLead(input: {
    auditId: string;
    clientToken: string;
    businessName: string;
    contactName: string;
    whatsappNumber: string;
    businessType?: BusinessTypeId;
    businessTypeLabel?: string;
  }) {
    const store = readStore();
    const audit = store.audits.find((a) => a.id === input.auditId);
    if (!audit || audit.score === undefined || !audit.band || !audit.biggestLeak || !audit.answers) {
      throw new Error('Completed audit not found');
    }
    if (!timingSafeStringMatch(audit.clientTokenHash, hashToken(input.clientToken))) {
      throw new Error('Invalid audit token');
    }

    const businessName = input.businessName.trim().slice(0, 120);
    const contactName = input.contactName.trim().slice(0, 120);
    const phone = validateNigerianPhone(input.whatsappNumber);
    if (!businessName) throw new Error('Business name is required');
    if (!contactName) throw new Error('Contact person name is required');
    if (!phone.valid) throw new Error(phone.error || 'Invalid Nigerian WhatsApp number');

    if (input.businessType) audit.businessType = input.businessType;
    if (input.businessTypeLabel) audit.businessTypeLabel = input.businessTypeLabel;
    audit.isAnonymous = false;

    const existing = store.leads.find((l) => l.auditId === audit.id);
    if (existing) {
      existing.businessName = businessName;
      existing.contactName = contactName;
      existing.whatsappNumber = phone.normalized;
      existing.businessType = audit.businessType;
      existing.businessTypeLabel = audit.businessTypeLabel;
      writeStore(store);
      return { leadId: existing.id };
    }

    const leadId = `lead_${crypto.randomBytes(8).toString('hex')}`;
    store.leads.push({
      id: leadId,
      auditId: audit.id,
      createdAt: audit.completedAt ?? audit.createdAt,
      businessName,
      contactName,
      whatsappNumber: phone.normalized,
      businessType: audit.businessType,
      businessTypeLabel: audit.businessTypeLabel,
      score: audit.score,
      band: audit.band,
      biggestLeak: audit.biggestLeak,
      answers: audit.answers,
      source: audit.source,
      ref: audit.ref,
      status: audit.status,
    });
    writeStore(store);
    return { leadId };
  },

  markWhatsappClicked(input: { auditId: string; clientToken: string }) {
    const store = readStore();
    const audit = store.audits.find((a) => a.id === input.auditId);
    if (!audit) throw new Error('Audit not found');
    if (!timingSafeStringMatch(audit.clientTokenHash, hashToken(input.clientToken))) {
      throw new Error('Invalid audit token');
    }
    audit.whatsappClicked = true;
    audit.whatsappClickedAt = Date.now();
    writeStore(store);
    return { ok: true };
  },

  isSetupRequired(): boolean {
    const envPass = (process.env.ADMIN_PASSWORD ?? '').trim();
    if (envPass.length > 0) return false;
    const store = readStore();
    return !store.adminPasswordHash;
  },

  claimFirstRunPassword(password: string): { sessionToken: string; expiresAt: number } {
    const envPass = (process.env.ADMIN_PASSWORD ?? '').trim();
    if (envPass.length > 0) {
      throw new Error('Admin password is already configured via environment variable');
    }
    const clean = password.trim();
    if (clean.length < 8) {
      throw new Error('Choose a password with at least 8 characters');
    }
    const store = readStore();
    if (store.adminPasswordHash) {
      throw new Error('Admin password is already configured');
    }
    store.adminPasswordHash = hashPassword(clean);
    const sessionToken = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    const expiresAt = now + SESSION_DURATION_MS;
    store.adminSessions.push({
      tokenHash: hashToken(sessionToken),
      createdAt: now,
      expiresAt,
    });
    writeStore(store);
    return { sessionToken, expiresAt };
  },

  login(password: string): { sessionToken: string; expiresAt: number } {
    const store = readStore();
    const envPass = (process.env.ADMIN_PASSWORD ?? '').trim();

    if (envPass.length > 0) {
      if (!timingSafeStringMatch(password, envPass)) {
        throw new Error('Incorrect password');
      }
    } else if (store.adminPasswordHash) {
      if (!verifyPasswordHash(password, store.adminPasswordHash)) {
        throw new Error('Incorrect password');
      }
    } else {
      throw new Error('Admin password setup required');
    }

    const sessionToken = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    const expiresAt = now + SESSION_DURATION_MS;
    store.adminSessions = store.adminSessions.filter((s) => s.expiresAt > now);
    store.adminSessions.push({
      tokenHash: hashToken(sessionToken),
      createdAt: now,
      expiresAt,
    });
    writeStore(store);
    return { sessionToken, expiresAt };
  },

  logout(sessionToken: string) {
    if (!sessionToken) return { ok: true };
    const store = readStore();
    const targetHash = hashToken(sessionToken);
    store.adminSessions = store.adminSessions.filter((s) => s.tokenHash !== targetHash);
    writeStore(store);
    return { ok: true };
  },

  verifySession(sessionToken: string): boolean {
    if (!sessionToken) return false;
    const store = readStore();
    const targetHash = hashToken(sessionToken);
    const now = Date.now();
    return store.adminSessions.some(
      (s) => s.tokenHash === targetHash && s.expiresAt > now
    );
  },

  getOverview(): AdminOverviewData {
    const store = readStore();
    const completed = store.audits.filter((a) => a.score !== undefined);
    const now = Date.now();
    const todayStart = startOfDayUtc(now);
    const weekStart = todayStart - 6 * 24 * 60 * 60 * 1000;

    const totalCompleted = completed.length;
    const totalLeads = store.leads.length;
    const captureRate =
      totalCompleted > 0 ? Math.round((totalLeads / totalCompleted) * 100) : 0;
    const averageScore =
      totalCompleted > 0
        ? Math.round(completed.reduce((sum, a) => sum + (a.score ?? 0), 0) / totalCompleted)
        : 0;

    return {
      totalCompleted,
      totalLeads,
      captureRate,
      averageScore,
      auditsToday: completed.filter((a) => (a.completedAt ?? a.createdAt) >= todayStart).length,
      auditsThisWeek: completed.filter((a) => (a.completedAt ?? a.createdAt) >= weekStart).length,
      funnel: {
        started: store.audits.length,
        finished: totalCompleted,
        captured: totalLeads,
        messagedOnWhatsapp: completed.filter((a) => a.whatsappClicked).length,
      },
      storageMode: 'local',
    };
  },

  getCharts(): AdminChartsData {
    const store = readStore();
    const completed = store.audits.filter((a) => a.score !== undefined);
    const todayStart = startOfDayUtc(Date.now());

    const dayBuckets = Array.from({ length: 14 }).map((_, idx) => {
      const dayTs = todayStart - (13 - idx) * 24 * 60 * 60 * 1000;
      const d = new Date(dayTs);
      return {
        date: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('en-NG', {
          day: 'numeric',
          month: 'short',
          timeZone: 'UTC',
        }),
        audits: 0,
        leads: 0,
      };
    });

    const dayMap = new Map(dayBuckets.map((b) => [b.date, b]));
    const typeMap = new Map<string, { id: string; label: string; audits: number; leads: number }>();
    const sourceMap = new Map<string, { id: string; label: string; audits: number; leads: number }>();
    const scoreDistribution = [
      { label: '0 to 20', count: 0 },
      { label: '21 to 40', count: 0 },
      { label: '41 to 60', count: 0 },
      { label: '61 to 80', count: 0 },
      { label: '81 to 100', count: 0 },
    ];
    const sourceNames: Record<string, string> = {
      whatsapp: 'WhatsApp',
      email: 'Email',
      portfolio: 'Portfolio',
      status: 'Status',
      direct: 'Direct',
    };

    for (const a of completed) {
      const dayKey = new Date(a.completedAt ?? a.createdAt).toISOString().slice(0, 10);
      const day = dayMap.get(dayKey);
      if (day) {
        day.audits += 1;
        if (!a.isAnonymous) day.leads += 1;
      }

      const t = typeMap.get(a.businessType) ?? {
        id: a.businessType,
        label: a.businessTypeLabel,
        audits: 0,
        leads: 0,
      };
      t.audits += 1;
      if (!a.isAnonymous) t.leads += 1;
      typeMap.set(a.businessType, t);

      const src = a.source || 'direct';
      const s = sourceMap.get(src) ?? {
        id: src,
        label: sourceNames[src] ?? src,
        audits: 0,
        leads: 0,
      };
      s.audits += 1;
      if (!a.isAnonymous) s.leads += 1;
      sourceMap.set(src, s);

      const score = a.score ?? 0;
      if (score <= 20) scoreDistribution[0].count += 1;
      else if (score <= 40) scoreDistribution[1].count += 1;
      else if (score <= 60) scoreDistribution[2].count += 1;
      else if (score <= 80) scoreDistribution[3].count += 1;
      else scoreDistribution[4].count += 1;
    }

    return {
      dailyAudits: dayBuckets,
      byBusinessType: Array.from(typeMap.values()).sort((a, b) => b.audits - a.audits),
      bySource: Array.from(sourceMap.values()).sort((a, b) => b.audits - a.audits),
      scoreDistribution,
    };
  },

  listLeads(filters: {
    search?: string;
    status?: string;
    businessType?: string;
    source?: string;
    sortBy?: string;
    sortDir?: string;
    includeAnonymous?: boolean;
  }): AdminRecordItem[] {
    const store = readStore();
    const leadMap = new Map(store.leads.map((l) => [l.auditId, l]));

    const combined: AdminRecordItem[] = store.audits
      .filter((a) => a.score !== undefined)
      .map((a) => {
        const lead = leadMap.get(a.id);
        return {
          id: a.id,
          auditId: a.id,
          createdAt: a.completedAt ?? a.createdAt,
          businessName: lead?.businessName ?? '',
          contactName: lead?.contactName ?? '',
          whatsappNumber: lead?.whatsappNumber ?? '',
          businessType: a.businessType,
          businessTypeLabel: a.businessTypeLabel,
          score: a.score ?? 0,
          band: a.band ?? 'Manual and exposed',
          biggestLeak: a.biggestLeak ?? 'No major leaks found',
          source: a.source || 'direct',
          ref: a.ref ?? null,
          status: a.status || 'New',
          isAnonymous: !lead,
          whatsappClicked: a.whatsappClicked,
          answers: a.answers ?? [],
        };
      });

    const term = (filters.search ?? '').trim().toLowerCase();
    const includeAnon = filters.includeAnonymous !== false;

    const filtered = combined.filter((item) => {
      if (!includeAnon && item.isAnonymous) return false;
      if (filters.status && filters.status !== 'all' && item.status !== filters.status) return false;
      if (filters.businessType && filters.businessType !== 'all' && item.businessType !== filters.businessType) {
        return false;
      }
      if (filters.source && filters.source !== 'all' && item.source !== filters.source) return false;
      if (term) {
        const hay = [
          item.businessName,
          item.contactName,
          item.whatsappNumber,
          item.businessTypeLabel,
          item.biggestLeak,
          item.source,
          item.ref ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    const sortBy = filters.sortBy === 'score' ? 'score' : 'date';
    const dir = filters.sortDir === 'asc' ? 1 : -1;
    filtered.sort((a, b) =>
      sortBy === 'score'
        ? (a.score - b.score) * dir
        : (a.createdAt - b.createdAt) * dir
    );
    return filtered;
  },

  getLeadDetail(auditId: string): AdminRecordItem | null {
    const all = this.listLeads({ includeAnonymous: true });
    return all.find((item) => item.auditId === auditId) ?? null;
  },

  updateLeadStatus(auditId: string, status: string) {
    if (!LEAD_STATUSES.includes(status as LeadStatus)) {
      throw new Error('Invalid status');
    }
    const store = readStore();
    const audit = store.audits.find((a) => a.id === auditId);
    if (!audit) throw new Error('Lead record not found');
    audit.status = status as LeadStatus;
    const lead = store.leads.find((l) => l.auditId === auditId);
    if (lead) {
      lead.status = status as LeadStatus;
    }
    writeStore(store);
    return { ok: true, status };
  },
};
