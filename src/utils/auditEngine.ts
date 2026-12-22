import {
  BUSINESS_TYPES,
  PORTFOLIO_DISPLAY,
  QUESTION_ORDER,
  QUESTIONS_BY_TYPE,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
} from '../data/auditData';
import type {
  AreaBreakdown,
  AreaStatus,
  AuditAnswerMap,
  AuditResult,
  BusinessType,
  BusinessTypeId,
  ScoreBand,
} from '../types/audit';

const MAX_SCORE_PER_QUESTION = 3;
const TOTAL_MAX_SCORE = QUESTION_ORDER.length * MAX_SCORE_PER_QUESTION;

export function getBusinessType(id: BusinessTypeId): BusinessType {
  return BUSINESS_TYPES.find((item) => item.id === id) ?? BUSINESS_TYPES[0];
}

export function getScoreBand(score: number): {
  band: ScoreBand;
  tone: 'risk' | 'warn' | 'accent';
  summary: string;
} {
  if (score <= 44) {
    return {
      band: 'Manual and exposed',
      tone: 'risk',
      summary:
        'Too much of your day depends on memory, paper, and checking chats. When things get busy, records, payments, or enquiries can slip through without an immediate signal.',
    };
  }

  if (score <= 79) {
    return {
      band: 'Partly organised',
      tone: 'warn',
      summary:
        'Some parts of the operation are already structured, but key gaps still force manual checking between staff, notebooks, and bank alerts.',
    };
  }

  return {
    band: 'Mostly organised',
    tone: 'accent',
    summary:
      'Your daily operations follow a clear system across most areas. Only small tightening or automation may be needed where friction remains.',
  };
}

function getAreaStatus(score: 0 | 1 | 2 | 3): AreaStatus {
  if (score <= 1) return 'Needs work';
  if (score === 2) return 'Partly set';
  return 'In place';
}

export function buildWhatsappMessage(params: {
  businessType: BusinessType;
  score: number;
  band: ScoreBand;
  biggestLeak: string | null;
}): string {
  const { businessType, score, band, biggestLeak } = params;

  if (biggestLeak) {
    return [
      `Hello Shalom, I just completed your free operations audit.`,
      `Business type: ${businessType.label}`,
      `Score: ${score}/100 (${band})`,
      `Biggest leak: ${biggestLeak}`,
      `I would like to discuss what a custom system would fix first.`,
    ].join('\n');
  }

  return [
    `Hello Shalom, I just completed your free operations audit.`,
    `Business type: ${businessType.label}`,
    `Score: ${score}/100 (${band})`,
    `Biggest leak: No major leaks found`,
    `I would still like to chat about maintaining or improving our setup.`,
  ].join('\n');
}

export function buildWhatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildCopySummary(params: {
  businessType: BusinessType;
  score: number;
  band: ScoreBand;
  weakAreas: AreaBreakdown[];
  noMajorLeaks: boolean;
}): string {
  const { businessType, score, band, weakAreas, noMajorLeaks } = params;
  const lines: string[] = [
    'Operations Audit Result',
    `Business type: ${businessType.label}`,
    `Score: ${score}/100 (${band})`,
    '',
  ];

  if (noMajorLeaks || weakAreas.length === 0) {
    lines.push('Findings: No major leaks found. All 8 operational areas are already in place.');
  } else {
    lines.push(`Top weak ${weakAreas.length === 1 ? 'area' : 'areas'}:`);
    weakAreas.forEach((area, index) => {
      lines.push(`${index + 1}. ${area.leakTitle} (${area.topicLabel}: ${area.status})`);
      lines.push(`   Fix first: ${area.firstFix}`);
    });
  }

  lines.push('');
  lines.push(`Audit by Shalom Uwagboe, Benin City`);
  lines.push(`WhatsApp: ${WHATSAPP_DISPLAY}`);
  lines.push(`Portfolio: ${PORTFOLIO_DISPLAY}`);
  lines.push('Guide pricing: Schools from NGN 800,000. Small businesses NGN 450,000 to 800,000.');

  return lines.join('\n');
}

export function calculateAuditResult(
  businessTypeId: BusinessTypeId,
  answers: AuditAnswerMap
): AuditResult {
  const businessType = getBusinessType(businessTypeId);
  const questions = QUESTIONS_BY_TYPE[businessTypeId];

  const breakdown: AreaBreakdown[] = questions.map((question) => {
    const answerScore: 0 | 1 | 2 | 3 = answers[question.key] ?? 0;
    const selectedOption =
      question.options.find((opt) => opt.score === answerScore) ?? question.options[0];

    return {
      key: question.key,
      topicLabel: question.topicLabel,
      selectedLabel: selectedOption.label,
      score: answerScore,
      status: getAreaStatus(answerScore),
      leakTitle: question.leakTitle,
      leakCost: question.leakCost,
      firstFix: question.firstFix,
    };
  });

  const rawTotal = breakdown.reduce((sum, item) => sum + item.score, 0);
  const score = Math.round((rawTotal / TOTAL_MAX_SCORE) * 100);
  const { band, tone, summary } = getScoreBand(score);

  // Only include genuinely imperfect areas (score < 3), sorted lowest score first.
  // Never invent or pad leaks when the owner scores higher or 100.
  const noMajorLeaks = score === 100;
  const weakAreas = noMajorLeaks
    ? []
    : [...breakdown]
        .filter((item) => item.score < MAX_SCORE_PER_QUESTION)
        .sort((a, b) => a.score - b.score)
        .slice(0, 3);

  const biggestLeak = weakAreas.length > 0 ? weakAreas[0].leakTitle : null;
  const whatsappMessage = buildWhatsappMessage({
    businessType,
    score,
    band,
    biggestLeak,
  });

  const summaryText = buildCopySummary({
    businessType,
    score,
    band,
    weakAreas,
    noMajorLeaks,
  });

  return {
    businessType,
    score,
    band,
    bandTone: tone,
    bandSummary: noMajorLeaks
      ? 'No major leaks found. All eight core areas are already running in a structured, searchable way. Keep protecting consistency as your team grows.'
      : summary,
    weakAreas,
    breakdown,
    noMajorLeaks,
    whatsappUrl: buildWhatsappUrl(whatsappMessage),
    copySummary: summaryText,
  };
}
