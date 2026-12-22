import { mutation } from './_generated/server';
import { ConvexError, v } from 'convex/values';
import { normalizeNigerianWhatsapp, randomToken, sha256Hex, timingSafeEqualStr } from './security';

const ALLOWED_SOURCES = new Set(['whatsapp', 'email', 'portfolio', 'status', 'direct']);

const answerValidator = v.object({
  key: v.string(),
  topicLabel: v.string(),
  selectedLabel: v.string(),
  score: v.number(),
  status: v.string(),
  leakTitle: v.string(),
  leakCost: v.string(),
  firstFix: v.string(),
});

function sanitizeSource(raw: string): string {
  const s = raw.trim().toLowerCase();
  return ALLOWED_SOURCES.has(s) ? s : 'direct';
}

function sanitizeRef(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().slice(0, 80).replace(/[^\w\s.-]/g, '').trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

/**
 * Public mutation: records that a visitor started an audit for funnel tracking.
 */
export const recordStart = mutation({
  args: {
    businessType: v.string(),
    businessTypeLabel: v.string(),
    source: v.string(),
    ref: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const clientToken = randomToken(24);
    const clientTokenHash = await sha256Hex(clientToken);
    const auditId = await ctx.db.insert('audits', {
      createdAt: Date.now(),
      businessType: args.businessType,
      businessTypeLabel: args.businessTypeLabel,
      source: sanitizeSource(args.source),
      ref: sanitizeRef(args.ref),
      status: 'New',
      isAnonymous: true,
      whatsappClicked: false,
      clientTokenHash,
    });
    return { auditId, clientToken };
  },
});

/**
 * Public mutation: saves a completed audit (anonymous by default until lead details are submitted).
 */
export const saveAudit = mutation({
  args: {
    auditId: v.optional(v.id('audits')),
    clientToken: v.optional(v.string()),
    businessType: v.string(),
    businessTypeLabel: v.string(),
    score: v.number(),
    band: v.string(),
    biggestLeak: v.string(),
    answers: v.array(answerValidator),
    source: v.string(),
    ref: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.score < 0 || args.score > 100) {
      throw new ConvexError('Score must be between 0 and 100');
    }
    const now = Date.now();
    const safeSource = sanitizeSource(args.source);
    const safeRef = sanitizeRef(args.ref);

    if (args.auditId && args.clientToken) {
      const existing = await ctx.db.get(args.auditId);
      if (existing) {
        const providedHash = await sha256Hex(args.clientToken);
        if (!timingSafeEqualStr(existing.clientTokenHash, providedHash)) {
          throw new ConvexError('Invalid audit token');
        }
        await ctx.db.patch(args.auditId, {
          completedAt: now,
          businessType: args.businessType,
          businessTypeLabel: args.businessTypeLabel,
          score: Math.round(args.score),
          band: args.band,
          biggestLeak: args.biggestLeak,
          answers: args.answers,
          source: safeSource,
          ref: safeRef,
        });
        return { auditId: args.auditId, clientToken: args.clientToken };
      }
    }

    const clientToken = randomToken(24);
    const clientTokenHash = await sha256Hex(clientToken);
    const auditId = await ctx.db.insert('audits', {
      createdAt: now,
      completedAt: now,
      businessType: args.businessType,
      businessTypeLabel: args.businessTypeLabel,
      score: Math.round(args.score),
      band: args.band,
      biggestLeak: args.biggestLeak,
      answers: args.answers,
      source: safeSource,
      ref: safeRef,
      status: 'New',
      isAnonymous: true,
      whatsappClicked: false,
      clientTokenHash,
    });
    return { auditId, clientToken };
  },
});

/**
 * Public mutation: attaches validated contact details to an audit owned by the caller's token.
 */
export const attachLead = mutation({
  args: {
    auditId: v.id('audits'),
    clientToken: v.string(),
    businessName: v.string(),
    contactName: v.string(),
    whatsappNumber: v.string(),
    businessType: v.optional(v.string()),
    businessTypeLabel: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const audit = await ctx.db.get(args.auditId);
    if (!audit || audit.score === undefined || !audit.band || !audit.biggestLeak || !audit.answers) {
      throw new ConvexError('Completed audit not found');
    }

    const providedHash = await sha256Hex(args.clientToken);
    if (!timingSafeEqualStr(audit.clientTokenHash, providedHash)) {
      throw new ConvexError('Invalid audit token');
    }

    const businessName = args.businessName.trim().slice(0, 120);
    const contactName = args.contactName.trim().slice(0, 120);
    const normalizedPhone = normalizeNigerianWhatsapp(args.whatsappNumber);

    if (!businessName) {
      throw new ConvexError('Business name is required');
    }
    if (!contactName) {
      throw new ConvexError('Contact person name is required');
    }
    if (!normalizedPhone) {
      throw new ConvexError('Please enter a valid Nigerian WhatsApp number');
    }

    const businessType = args.businessType?.trim() || audit.businessType;
    const businessTypeLabel = args.businessTypeLabel?.trim() || audit.businessTypeLabel;

    await ctx.db.patch(args.auditId, {
      businessType,
      businessTypeLabel,
      isAnonymous: false,
    });

    const existingLead = await ctx.db
      .query('leads')
      .withIndex('by_auditId', (q) => q.eq('auditId', args.auditId))
      .unique();

    if (existingLead) {
      await ctx.db.patch(existingLead._id, {
        businessName,
        contactName,
        whatsappNumber: normalizedPhone,
        businessType,
        businessTypeLabel,
      });
      return { leadId: existingLead._id };
    }

    const leadId = await ctx.db.insert('leads', {
      auditId: args.auditId,
      createdAt: audit.completedAt ?? audit.createdAt,
      businessName,
      contactName,
      whatsappNumber: normalizedPhone,
      businessType,
      businessTypeLabel,
      score: audit.score,
      band: audit.band,
      biggestLeak: audit.biggestLeak,
      answers: audit.answers,
      source: audit.source,
      ref: audit.ref,
      status: audit.status,
    });

    return { leadId };
  },
});

/**
 * Public mutation: records that the owner clicked the WhatsApp CTA for funnel tracking.
 */
export const markWhatsappClicked = mutation({
  args: {
    auditId: v.id('audits'),
    clientToken: v.string(),
  },
  handler: async (ctx, args) => {
    const audit = await ctx.db.get(args.auditId);
    if (!audit) {
      throw new ConvexError('Audit not found');
    }
    const providedHash = await sha256Hex(args.clientToken);
    if (!timingSafeEqualStr(audit.clientTokenHash, providedHash)) {
      throw new ConvexError('Invalid audit token');
    }
    await ctx.db.patch(args.auditId, {
      whatsappClicked: true,
      whatsappClickedAt: Date.now(),
    });
    return { ok: true };
  },
});
