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
