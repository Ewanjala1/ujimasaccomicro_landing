export interface ApplicantProfile {
  id: string;
  name: string;
  occupation: string;
  location: string;
  dependentsUnderFive: number;
  hasChamaHistory: boolean;
  chamaContributionLog: string;
  monthlyAverageRevenue: number;
  savingBalance: number;
  gender: string;
  phone?: string;
}

export interface LoanTemplate {
  id: string;
  name: string;
  tenorMonths: number;
  description: string;
  repaymentStructure: string;
}

export interface RepaymentPeriod {
  periodIndex: number;
  label: string;
  paymentAmount: number;
  type: 'principal_and_interest' | 'interest_only' | 'holiday' | 'bullet_payment';
}

export interface SaccoEvaluateRequest {
  applicant: ApplicantProfile;
  requestedAmount: number;
  templateId: string;
  liveRainfallDeviation: number; // percentage deviation
}

export interface SaccoEvaluateResponse {
  status: 'auto_approved' | 'paused_human_escalation' | 'rejected';
  prideScore: number;
  scoutAdvisory: string;
  guardianBiasCheck: string;
  hunterBriefing: string;
  repaymentSchedule: RepaymentPeriod[];
  exclusionExposed: string;
  transparentJustification: string;
  householdSecurityImpact: string;
  auditConfidence: number;
}

export interface UssdSessionState {
  isActive: boolean;
  currentScreen: string; // 'welcome' | 'apply' | 'saving_check' | 'literacy' | 'menu'
  history: string[];
  message: string;
}

export interface SaccoStats {
  totalDisbursed: number;
  activePortfolioGain: number; // percentage
  nonPerformingLoansPercentage: number;
  femaleInclusionVolume: number; // percentage of approvals
  totalVoluntarySavings: number;
}
