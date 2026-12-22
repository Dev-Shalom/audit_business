export type BusinessTypeId =
  | 'school'
  | 'clinic'
  | 'hotel'
  | 'pharmacy'
  | 'logistics'
  | 'other';

export type QuestionKey =
  | 'records'
  | 'payments'
  | 'intake'
  | 'followups'
  | 'stock'
  | 'access'
  | 'reporting'
  | 'rush';

export type ScoreBand =
  | 'Manual and exposed'
  | 'Partly organised'
  | 'Mostly organised';

export type AreaStatus = 'Needs work' | 'Partly set' | 'In place';

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Demo booked'
  | 'Proposal sent'
  | 'Won'
  | 'Lost';

export const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Demo booked',
  'Proposal sent',
  'Won',
  'Lost',
];

export type LeadSource =
  | 'whatsapp'
  | 'email'
  | 'portfolio'
  | 'status'
  | 'direct';

export interface TrackingParams {
  source: LeadSource;
  ref: string | null;
}

export interface BusinessType {
  id: BusinessTypeId;
  label: string;
  shortLabel: string;
  description: string;
  pricingNote: string;
}

export interface AuditOption {
  score: 0 | 1 | 2 | 3;
  label: string;
  detail: string;
}

export interface QuestionCopy {
  key: QuestionKey;
  topicLabel: string;
  prompt: string;
  options: [AuditOption, AuditOption, AuditOption, AuditOption];
  leakTitle: string;
  leakCost: string;
  firstFix: string;
}

export interface AuditAnswerMap {
  records?: 0 | 1 | 2 | 3;
  payments?: 0 | 1 | 2 | 3;
  intake?: 0 | 1 | 2 | 3;
  followups?: 0 | 1 | 2 | 3;
  stock?: 0 | 1 | 2 | 3;
  access?: 0 | 1 | 2 | 3;
  reporting?: 0 | 1 | 2 | 3;
  rush?: 0 | 1 | 2 | 3;
}

export interface AreaBreakdown {
  key: QuestionKey;
  topicLabel: string;
  selectedLabel: string;
  score: 0 | 1 | 2 | 3;
  status: AreaStatus;
  leakTitle: string;
  leakCost: string;
  firstFix: string;
}

export interface AuditResult {
  businessType: BusinessType;
  score: number;
  band: ScoreBand;
  bandTone: 'risk' | 'warn' | 'accent';
  bandSummary: string;
  weakAreas: AreaBreakdown[];
  breakdown: AreaBreakdown[];
  noMajorLeaks: boolean;
  whatsappUrl: string;
  copySummary: string;
}

export interface AdminRecordItem {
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
  source: string;
  ref: string | null;
  status: LeadStatus;
  isAnonymous: boolean;
  whatsappClicked: boolean;
  answers: AreaBreakdown[];
}

export interface AdminOverviewData {
  totalCompleted: number;
  totalLeads: number;
  captureRate: number;
  averageScore: number;
  auditsToday: number;
  auditsThisWeek: number;
  funnel: {
    started: number;
    finished: number;
    captured: number;
    messagedOnWhatsapp: number;
  };
  storageMode: 'convex' | 'local';
}

export interface AdminChartsData {
  dailyAudits: Array<{
    date: string;
    label: string;
    audits: number;
    leads: number;
  }>;
  byBusinessType: Array<{
    id: string;
    label: string;
    audits: number;
    leads: number;
  }>;
  bySource: Array<{
    id: string;
    label: string;
    audits: number;
    leads: number;
  }>;
  scoreDistribution: Array<{
    label: string;
    count: number;
  }>;
}
