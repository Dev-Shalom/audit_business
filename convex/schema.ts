import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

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

export default defineSchema({
  audits: defineTable({
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
    businessType: v.string(),
    businessTypeLabel: v.string(),
    score: v.optional(v.number()),
    band: v.optional(v.string()),
    biggestLeak: v.optional(v.string()),
    answers: v.optional(v.array(answerValidator)),
    source: v.string(),
    ref: v.optional(v.string()),
    status: v.string(),
    isAnonymous: v.boolean(),
    whatsappClicked: v.boolean(),
    whatsappClickedAt: v.optional(v.number()),
    clientTokenHash: v.string(),
  })
    .index('by_createdAt', ['createdAt'])
    .index('by_source', ['source'])
    .index('by_businessType', ['businessType']),

  leads: defineTable({
    auditId: v.id('audits'),
    createdAt: v.number(),
    businessName: v.string(),
    contactName: v.string(),
    whatsappNumber: v.string(),
    businessType: v.string(),
    businessTypeLabel: v.string(),
    score: v.number(),
    band: v.string(),
    biggestLeak: v.string(),
    answers: v.array(answerValidator),
    source: v.string(),
    ref: v.optional(v.string()),
    status: v.string(),
  })
    .index('by_auditId', ['auditId'])
    .index('by_createdAt', ['createdAt'])
    .index('by_status', ['status']),

  adminSessions: defineTable({
    tokenHash: v.string(),
    createdAt: v.number(),
    expiresAt: v.number(),
  }).index('by_tokenHash', ['tokenHash']),
});
