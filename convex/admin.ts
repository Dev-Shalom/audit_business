import { mutation, query, type MutationCtx, type QueryCtx } from './_generated/server';
import { ConvexError, v } from 'convex/values';
import { randomToken, sha256Hex, timingSafeEqualStr } from './security';

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
const VALID_STATUSES = new Set([
  'New',
  'Contacted',
  'Demo booked',
  'Proposal sent',
  'Won',
  'Lost',
]);

async function requireAdminSession(
  ctx: QueryCtx | MutationCtx,
  sessionToken: string
) {
  if (!sessionToken || sessionToken.trim().length === 0) {
    throw new ConvexError('Unauthorized');
  }
  const tokenHash = await sha256Hex(sessionToken);
  const session = await ctx.db
    .query('adminSessions')
    .withIndex('by_tokenHash', (q) => q.eq('tokenHash', tokenHash))
    .unique();

  if (!session || session.expiresAt <= Date.now()) {
    throw new ConvexError('Unauthorized');
  }
  return session;
}

export const login = mutation({
  args: {
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const envPassword = process.env.ADMIN_PASSWORD;
    if (!envPassword || envPassword.trim().length === 0) {
      throw new ConvexError('ADMIN_PASSWORD is not configured in Convex environment variables');
    }

    const providedHash = await sha256Hex(args.password);
    const expectedHash = await sha256Hex(envPassword);
    if (!timingSafeEqualStr(providedHash, expectedHash)) {
      throw new ConvexError('Incorrect password');
    }

    const sessionToken = randomToken(32);
    const tokenHash = await sha256Hex(sessionToken);
    const now = Date.now();
    const expiresAt = now + SESSION_DURATION_MS;

    await ctx.db.insert('adminSessions', {
      tokenHash,
      createdAt: now,
      expiresAt,
    });

    return { sessionToken, expiresAt };
  },
});

export const logout = mutation({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    if (!args.sessionToken) return { ok: true };
    const tokenHash = await sha256Hex(args.sessionToken);
    const session = await ctx.db
      .query('adminSessions')
      .withIndex('by_tokenHash', (q) => q.eq('tokenHash', tokenHash))
      .unique();
    if (session) {
      await ctx.db.delete(session._id);
    }
    return { ok: true };
  },
});

export const verifySession = query({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    if (!args.sessionToken) return { valid: false };
    const tokenHash = await sha256Hex(args.sessionToken);
    const session = await ctx.db
      .query('adminSessions')
      .withIndex('by_tokenHash', (q) => q.eq('tokenHash', tokenHash))
      .unique();
    return { valid: Boolean(session && session.expiresAt > Date.now()) };
  },
});

function startOfDayUtc(timestamp: number): number {
  const d = new Date(timestamp);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

export const getOverview = query({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdminSession(ctx, args.sessionToken);

    const audits = await ctx.db.query('audits').collect();
    const leads = await ctx.db.query('leads').collect();
    const completed = audits.filter((a) => a.score !== undefined);

    const now = Date.now();
    const todayStart = startOfDayUtc(now);
    const weekStart = todayStart - 6 * 24 * 60 * 60 * 1000;

    const totalCompleted = completed.length;
    const totalLeads = leads.length;
    const captureRate =
      totalCompleted > 0 ? Math.round((totalLeads / totalCompleted) * 100) : 0;
    const averageScore =
      totalCompleted > 0
        ? Math.round(
            completed.reduce((sum, a) => sum + (a.score ?? 0), 0) / totalCompleted
          )
        : 0;

    const auditsToday = completed.filter(
      (a) => (a.completedAt ?? a.createdAt) >= todayStart
    ).length;
    const auditsThisWeek = completed.filter(
      (a) => (a.completedAt ?? a.createdAt) >= weekStart
    ).length;
    const messagedOnWhatsapp = completed.filter((a) => a.whatsappClicked).length;

    return {
      totalCompleted,
      totalLeads,
      captureRate,
      averageScore,
      auditsToday,
      auditsThisWeek,
      funnel: {
        started: audits.length,
        finished: totalCompleted,
        captured: totalLeads,
        messagedOnWhatsapp,
      },
      storageMode: 'convex' as const,
    };
  },
});

export const getCharts = query({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdminSession(ctx, args.sessionToken);

    const audits = (await ctx.db.query('audits').collect()).filter(
      (a) => a.score !== undefined
    );
    const now = Date.now();
    const todayStart = startOfDayUtc(now);

    const dayBuckets = Array.from({ length: 14 }).map((_, idx) => {
      const dayTs = todayStart - (13 - idx) * 24 * 60 * 60 * 1000;
      const d = new Date(dayTs);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-NG', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      });
      return { date: iso, label, audits: 0, leads: 0 };
    });

    const dayMap = new Map(dayBuckets.map((b) => [b.date, b]));
    const typeMap = new Map<string, { id: string; label: string; audits: number; leads: number }>();
    const sourceMap = new Map<string, { id: string; label: string; audits: number; leads: number }>();

    const scoreBuckets = [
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

    for (const a of audits) {
      const ts = a.completedAt ?? a.createdAt;
      const dayKey = new Date(ts).toISOString().slice(0, 10);
      const day = dayMap.get(dayKey);
      if (day) {
        day.audits += 1;
        if (!a.isAnonymous) day.leads += 1;
      }

      const typeEntry = typeMap.get(a.businessType) ?? {
        id: a.businessType,
        label: a.businessTypeLabel,
        audits: 0,
        leads: 0,
      };
      typeEntry.audits += 1;
      if (!a.isAnonymous) typeEntry.leads += 1;
      typeMap.set(a.businessType, typeEntry);

      const srcKey = a.source || 'direct';
      const srcEntry = sourceMap.get(srcKey) ?? {
        id: srcKey,
        label: sourceNames[srcKey] ?? srcKey,
        audits: 0,
        leads: 0,
      };
      srcEntry.audits += 1;
      if (!a.isAnonymous) srcEntry.leads += 1;
      sourceMap.set(srcKey, srcEntry);

      const score = a.score ?? 0;
      if (score <= 20) scoreBuckets[0].count += 1;
      else if (score <= 40) scoreBuckets[1].count += 1;
      else if (score <= 60) scoreBuckets[2].count += 1;
      else if (score <= 80) scoreBuckets[3].count += 1;
      else scoreBuckets[4].count += 1;
    }

    return {
      dailyAudits: dayBuckets,
      byBusinessType: Array.from(typeMap.values()).sort((a, b) => b.audits - a.audits),
      bySource: Array.from(sourceMap.values()).sort((a, b) => b.audits - a.audits),
      scoreDistribution: scoreBuckets,
    };
  },
});

export const listLeads = query({
  args: {
    sessionToken: v.string(),
    search: v.optional(v.string()),
    status: v.optional(v.string()),
    businessType: v.optional(v.string()),
    source: v.optional(v.string()),
    sortBy: v.optional(v.string()),
    sortDir: v.optional(v.string()),
    includeAnonymous: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdminSession(ctx, args.sessionToken);

    const audits = (await ctx.db.query('audits').collect()).filter(
      (a) => a.score !== undefined
    );
    const leads = await ctx.db.query('leads').collect();
    const leadByAuditId = new Map(leads.map((l) => [l.auditId, l]));

    const combined = audits.map((audit) => {
      const lead = leadByAuditId.get(audit._id);
      return {
        id: audit._id,
        auditId: audit._id,
        createdAt: audit.completedAt ?? audit.createdAt,
        businessName: lead?.businessName ?? '',
        contactName: lead?.contactName ?? '',
        whatsappNumber: lead?.whatsappNumber ?? '',
        businessType: audit.businessType,
        businessTypeLabel: audit.businessTypeLabel,
        score: audit.score ?? 0,
        band: audit.band ?? 'Manual and exposed',
        biggestLeak: audit.biggestLeak ?? 'No major leaks found',
        source: audit.source || 'direct',
        ref: audit.ref ?? null,
        status: audit.status || 'New',
        isAnonymous: !lead,
        whatsappClicked: audit.whatsappClicked,
        answers: audit.answers ?? [],
      };
    });

    const includeAnon = args.includeAnonymous !== false;
    const term = (args.search ?? '').trim().toLowerCase();

    const filtered = combined.filter((item) => {
      if (!includeAnon && item.isAnonymous) return false;
      if (args.status && args.status !== 'all' && item.status !== args.status) return false;
      if (args.businessType && args.businessType !== 'all' && item.businessType !== args.businessType) {
        return false;
      }
      if (args.source && args.source !== 'all' && item.source !== args.source) return false;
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

    const sortBy = args.sortBy === 'score' ? 'score' : 'date';
    const dir = args.sortDir === 'asc' ? 1 : -1;

    filtered.sort((a, b) => {
      if (sortBy === 'score') {
        return (a.score - b.score) * dir;
      }
      return (a.createdAt - b.createdAt) * dir;
    });

    return filtered;
  },
});

export const getLeadDetail = query({
  args: {
    sessionToken: v.string(),
    auditId: v.id('audits'),
  },
  handler: async (ctx, args) => {
    await requireAdminSession(ctx, args.sessionToken);

    const audit = await ctx.db.get(args.auditId);
    if (!audit || audit.score === undefined) return null;

    const lead = await ctx.db
      .query('leads')
      .withIndex('by_auditId', (q) => q.eq('auditId', audit._id))
      .unique();

    return {
      id: audit._id,
      auditId: audit._id,
      createdAt: audit.completedAt ?? audit.createdAt,
      businessName: lead?.businessName ?? '',
      contactName: lead?.contactName ?? '',
      whatsappNumber: lead?.whatsappNumber ?? '',
      businessType: audit.businessType,
      businessTypeLabel: audit.businessTypeLabel,
      score: audit.score,
      band: audit.band ?? 'Manual and exposed',
      biggestLeak: audit.biggestLeak ?? 'No major leaks found',
      source: audit.source || 'direct',
      ref: audit.ref ?? null,
      status: audit.status || 'New',
      isAnonymous: !lead,
      whatsappClicked: audit.whatsappClicked,
      answers: audit.answers ?? [],
    };
  },
});

export const updateLeadStatus = mutation({
  args: {
    sessionToken: v.string(),
    auditId: v.id('audits'),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdminSession(ctx, args.sessionToken);

    if (!VALID_STATUSES.has(args.status)) {
      throw new ConvexError('Invalid lead status');
    }

    const audit = await ctx.db.get(args.auditId);
    if (!audit) {
      throw new ConvexError('Audit not found');
    }

    await ctx.db.patch(args.auditId, { status: args.status });

    const lead = await ctx.db
      .query('leads')
      .withIndex('by_auditId', (q) => q.eq('auditId', audit._id))
      .unique();
    if (lead) {
      await ctx.db.patch(lead._id, { status: args.status });
    }

    return { ok: true, status: args.status };
  },
});
