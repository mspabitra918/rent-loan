export type Option = { value: string; label: string };

export type PublicConfig = {
  /** False when the API accepts applications without a texted code. */
  otpRequired?: boolean;
  loan: { min: number; max: number; step: number };
  states: { code: string; name: string; served: boolean }[];
  employmentTypes: Option[];
  payFrequencies: Option[];
  accountTypes: Option[];
  consents: {
    application: { version: string; text: string };
    marketing: { version: string; text: string };
  };
  calling: { isOpen: boolean; hoursText: string; timezone: string };
};

export type CallbackSlots = { timezone: string; slots: string[] };

export type VerificationChoice = "call_now" | "call_within_5" | "scheduled";

export type Utm = Partial<
  Record<"source" | "medium" | "campaign" | "content" | "term", string>
>;

export type ApplicationPayload = {
  submissionId: string;
  loanAmount: number;
  state: string;
  monthlyIncome: number;
  employment: string;
  payFrequency: string;
  accountType: string;
  routingNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  otpToken?: string;
  captchaToken?: string;
  verificationChoice: VerificationChoice;
  callbackAt?: string;
  timezone: string;
  consentApplication: true;
  consentApplicationVersion: string;
  consentMarketing: boolean;
  consentMarketingVersion: string;
  angle?: string;
  utm?: Utm;
  fbclid?: string;
  fbp?: string;
  fbc?: string;
  trackingOptOut: boolean;
  pageVersion: string;
  website: string;
  elapsedMs: number;
};

export type ApplicationResult = {
  outcome: "eligible" | "rejected" | "duplicate";
  message: string;
  reference?: string;
  eventId?: string;
  verificationChoice?: VerificationChoice;
  callbackAt?: string | null;
  timezone?: string;
};

/* Admin panel */

export type Role = "admin" | "caller" | "underwriter";
export type User = { id: string; email: string; name: string; role: Role };

export const STATUSES = [
  "New",
  "Rejected",
  "Contacted",
  "Verifying",
  "Approved",
  "Declined",
  "Funded",
  "Repaid",
  "Defaulted",
] as const;

export type LeadRow = {
  id: string;
  reference: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  state: string;
  loanAmount: number;
  status: string;
  angle: string | null;
  verificationChoice: VerificationChoice | null;
  callbackAt: string | null;
  timezone: string | null;
  createdAt: string;
  doNotCall: boolean;
};

export type LeadDetail = LeadRow & {
  monthlyIncome: number;
  employment: string;
  payFrequency: string;
  accountType: string;
  routingMasked: string;
  rejectReason: string | null;
  utm: Record<string, string | null> | null;
  verifiedAt: string | null;
  contactedAt: string | null;
  approvedAt: string | null;
  fundedAt: string | null;
  repaidAt: string | null;
  smsOptOut: boolean;
  allowedStatuses: string[];
  consents: {
    type: string;
    granted: boolean;
    wording: string;
    version: string;
    ip: string | null;
    pageVersion: string | null;
    createdAt: string;
  }[];
  notes: {
    id: string;
    body: string;
    author: string | null;
    createdAt: string;
  }[];
  history: {
    id: string;
    from: string | null;
    to: string;
    author: string | null;
    reason: string | null;
    createdAt: string;
  }[];
  calls: {
    id: string;
    direction: string;
    outcome: string;
    durationSeconds: number;
    startedAt: string;
    agent: string | null;
    source: string;
  }[];
};

export type CallOutcome =
  | "answered"
  | "no_answer"
  | "voicemail"
  | "wrong_number";
export type CallCheck = {
  allowed: boolean;
  reason?: string;
  phone?: string;
  telHref?: string;
};

export type QueueItem = LeadRow & { waitingSeconds: number; dueAt: string };
export type Queue = { callNow: QueueItem[]; callbacks: QueueItem[] };

export const REPORT_COLUMNS = [
  "submitted",
  "rejected",
  "reached",
  "verified",
  "approved",
  "funded",
  "repaid",
] as const;
export type ReportCounts = Record<(typeof REPORT_COLUMNS)[number], number>;
export type AngleReport = {
  rows: (ReportCounts & { angle: string | null })[];
  totals: ReportCounts;
};

export type Settings = {
  duplicateWindowDays: number;
  loanMin: number;
  loanMax: number;
  loanStep: number;
  callingHours: {
    timezone: string;
    days: number[];
    start: string;
    end: string;
  };
  retentionDays: number | null;
  declineNotice: { enabled: boolean; subject: string; body: string };
  rejectionMessages: {
    bank: string;
    prepaid: string;
    duplicate: string;
  };
};

export type StateRule = {
  code: string;
  name: string;
  served: boolean;
  timezone: string;
};
export type BlockedBank = {
  id: string;
  name: string;
  routingNumbers: string[];
  active: boolean;
};
export type ConsentText = {
  key: "application" | "marketing";
  version: string;
  body: string;
  createdAt: string;
};
export type StaffUser = User & {
  active: boolean;
  mfaEnabled: boolean;
  lastLoginAt: string | null;
};
export type Job = {
  id: string;
  type: string;
  status: "pending" | "sent" | "failed" | "skipped";
  attempts: number;
  lastError: string | null;
  leadReference: string | null;
  createdAt: string;
  nextAttemptAt: string | null;
};
export type AuditEntry = {
  id: string;
  action: string;
  user: string | null;
  target: string | null;
  ip: string | null;
  createdAt: string;
};
export type Suppression = {
  id: string;
  phoneMasked: string;
  doNotCall: boolean;
  smsOptOut: boolean;
  reason: string | null;
  createdAt: string;
};
