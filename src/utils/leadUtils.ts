import type { AdminRecordItem, LeadSource, TrackingParams } from '../types/audit';

const ALLOWED_SOURCES: LeadSource[] = [
  'whatsapp',
  'email',
  'portfolio',
  'status',
  'direct',
];

/**
 * Parse source and optional prospect ref from URL query string.
 * Falls back cleanly to "direct" for missing or unrecognized values.
 */
export function parseTrackingParams(search: string): TrackingParams {
  const params = new URLSearchParams(search);
  const rawSource = (params.get('source') ?? '').trim().toLowerCase();
  const source: LeadSource = ALLOWED_SOURCES.includes(rawSource as LeadSource)
    ? (rawSource as LeadSource)
    : 'direct';

  const rawRef = (params.get('ref') ?? '').trim();
  const ref = rawRef.length > 0 ? rawRef.slice(0, 80).replace(/[^\w\s.-]/g, '') : null;

  return {
    source,
    ref: ref && ref.trim().length > 0 ? ref.trim() : null,
  };
}

export interface PhoneValidationResult {
  valid: boolean;
  normalized: string; // e.g. +2348031234567
  waDigits: string;   // e.g. 2348031234567
  error?: string;
}

/**
 * Validate and normalize a Nigerian WhatsApp phone number.
 * Accepts:
 *  - 08031234567 / 0803 123 4567 (11 digits starting with 070, 080, 081, 090, 091)
 *  - +2348031234567 / 2348031234567 (13 digits starting with 234 followed by 7/8/9 and 0/1)
 *  - 8031234567 (10 digits starting with 70, 80, 81, 90, 91)
 */
export function validateNigerianPhone(rawInput: string): PhoneValidationResult {
  const cleaned = rawInput.replace(/[\s().-]/g, '');
  if (!cleaned) {
    return {
      valid: false,
      normalized: '',
      waDigits: '',
      error: 'Enter a Nigerian WhatsApp number, e.g. 0803 123 4567.',
    };
  }

  let local10 = '';
  if (cleaned.startsWith('+234')) {
    local10 = cleaned.slice(4);
  } else if (cleaned.startsWith('234') && cleaned.length === 13) {
    local10 = cleaned.slice(3);
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    local10 = cleaned.slice(1);
  } else if (/^[789][01]\d{8}$/.test(cleaned)) {
    local10 = cleaned;
  }

  if (!/^[789][01]\d{8}$/.test(local10)) {
    return {
      valid: false,
      normalized: '',
      waDigits: '',
      error: 'Use a valid Nigerian mobile number (e.g. 0803 123 4567 or +234 803 123 4567).',
    };
  }

  const waDigits = `234${local10}`;
  return {
    valid: true,
    normalized: `+${waDigits}`,
    waDigits,
  };
}

/**
 * Format a one-tap WhatsApp follow-up link from the admin dashboard to a lead.
 */
export function buildAdminLeadWhatsappUrl(record: {
  contactName: string;
  businessName: string;
  businessTypeLabel: string;
  whatsappNumber: string;
  score: number;
  biggestLeak: string;
}): string {
  const waDigits = record.whatsappNumber.replace(/\D/g, '');
  const firstName = record.contactName.trim().split(/\s+/)[0] || 'there';
  const biz = record.businessName.trim() || record.businessTypeLabel.toLowerCase();

  const leakLine =
    record.score === 100 ||
    record.biggestLeak.toLowerCase().includes('no major leaks')
      ? `You scored ${record.score}/100 with no major leaks found.`
      : `You scored ${record.score}/100, with your biggest leak around ${record.biggestLeak.toLowerCase()}.`;

  const message = [
    `Hello ${firstName}, this is Shalom Uwagboe following up on the operations audit you completed for ${biz}.`,
    leakLine,
    `If you have 10 minutes this week, I can walk you through what a tailored system would fix first.`,
  ].join('\n');

  return `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;
}

/**
 * Escape a CSV cell value and neutralize formula injection prefixes.
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function generateLeadsCsv(records: AdminRecordItem[]): string {
  const headers = [
    'Date',
    'Business Name',
    'Contact Name',
    'WhatsApp Number',
    'Business Type',
    'Score',
    'Band',
    'Biggest Leak',
    'Source',
    'Ref',
    'Status',
    'Anonymous',
    'Messaged on WhatsApp',
  ];

  const rows = records.map((r) => [
    new Date(r.createdAt).toISOString(),
    r.businessName || 'Anonymous',
    r.contactName || 'Anonymous',
    r.whatsappNumber || '',
    r.businessTypeLabel,
    r.score,
    r.band,
    r.biggestLeak,
    r.source,
    r.ref || '',
    r.status,
    r.isAnonymous ? 'Yes' : 'No',
    r.whatsappClicked ? 'Yes' : 'No',
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

export function formatSourceLabel(source: string): string {
  switch (source) {
    case 'whatsapp':
      return 'WhatsApp';
    case 'email':
      return 'Email';
    case 'portfolio':
      return 'Portfolio';
    case 'status':
      return 'Status';
    case 'direct':
    default:
      return 'Direct';
  }
}

export function formatShortDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
