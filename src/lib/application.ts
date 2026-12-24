import { money } from "@/lib/format";
import type {
  ApplicationResult,
  PublicConfig,
  VerificationChoice,
} from "@/lib/types";
import {
  isEmail,
  isRoutingNumber,
  parseMoney,
  toUsPhone,
} from "@/lib/validation";

export type Step = 1 | 2 | 3;

export type Values = {
  loanAmount: string;
  state: string;
  monthlyIncome: string;
  employment: string;
  payFrequency: string;
  accountType: string;
  routingNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  otpToken: string;
  verificationChoice: VerificationChoice | "";
  callbackAt: string;
  consentApplication: boolean;
  consentMarketing: boolean;
  website: string;
};
export type Errors = Partial<Record<keyof Values, string>>;

export const EMPTY_VALUES: Values = {
  loanAmount: "",
  state: "",
  monthlyIncome: "",
  employment: "",
  payFrequency: "",
  accountType: "",
  routingNumber: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  otpToken: "",
  verificationChoice: "",
  callbackAt: "",
  consentApplication: false,
  consentMarketing: false,
  website: "",
};

/** Phone keyboards type a curly apostrophe, which the API does not accept in names. */
export const cleanName = (value: string) => value.replace(/[‘’`]/g, "'").trim();
const isName = (value: string) =>
  value.length <= 80 && /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u.test(value);

export function validateStep(
  step: Step,
  v: Values,
  config: PublicConfig,
): Errors {
  const errors: Errors = {};
  if (step === 1) {
    const { min, max, step: increment } = config.loan;
    const amount = parseMoney(v.loanAmount);
    if (amount === null || amount < min || amount > max) {
      errors.loanAmount = `Enter an amount from ${money(min)} to ${money(max)}`;
    } else if (amount !== max && (amount - min) % increment !== 0) {
      errors.loanAmount = `Enter an amount in steps of ${money(increment)}`;
    }
    const state = config.states.find((s) => s.code === v.state);
    if (!state) errors.state = "Choose your state";
  }
  if (step === 2) {
    const income = parseMoney(v.monthlyIncome);
    if (income === null || income > 1_000_000) {
      errors.monthlyIncome =
        "Enter your monthly income as a number, such as 3200";
    }
    if (!v.employment) errors.employment = "Choose how you earn your income";
    if (!v.payFrequency) errors.payFrequency = "Choose how often you are paid";
    if (!v.accountType) errors.accountType = "Choose your account type";
    if (!isRoutingNumber(v.routingNumber)) {
      errors.routingNumber =
        "Check the number. It should be 9 digits, as printed on a check";
    }
  }
  if (step === 3) {
    if (!isName(cleanName(v.firstName)))
      errors.firstName = "Enter your first name";
    if (!isName(cleanName(v.lastName)))
      errors.lastName = "Enter your last name";
    if (!isEmail(v.email.trim()))
      errors.email = "Enter an email address, such as name@example.com";
    if (!toUsPhone(v.phone)) errors.phone = "Enter a 10-digit US mobile number";
    // else if (config.otpRequired !== false && !v.otpToken)
    //   errors.phone = "Confirm this number with the code we text you";
    if (!v.verificationChoice)
      errors.verificationChoice = "Choose when we should call";
    else if (v.verificationChoice === "scheduled" && !v.callbackAt) {
      errors.callbackAt = "Choose a day and time";
    }
    if (!v.consentApplication) {
      errors.consentApplication =
        "Tick this box to continue. We cannot process an application without speaking with you";
    }
  }
  return errors;
}

/** Works on plain http too, where crypto.randomUUID is missing (testing on a phone). */
export function newId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = ((b[6] ?? 0) & 0x0f) | 0x40;
  b[8] = ((b[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

/** What the thank-you page needs. Kept in this tab only, so nothing goes in the URL. */
export type Receipt = Pick<
  ApplicationResult,
  "reference" | "verificationChoice" | "callbackAt" | "timezone"
>;
const RECEIPT_KEY = "rl_receipt";

export function saveReceipt({
  reference,
  verificationChoice,
  callbackAt,
  timezone,
}: Receipt) {
  try {
    sessionStorage.setItem(
      RECEIPT_KEY,
      JSON.stringify({ reference, verificationChoice, callbackAt, timezone }),
    );
  } catch {
    // The thank-you page falls back to its general wording.
  }
}

export function readReceiptText() {
  try {
    return sessionStorage.getItem(RECEIPT_KEY);
  } catch {
    return null;
  }
}
