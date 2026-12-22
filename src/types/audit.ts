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
