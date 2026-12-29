import { validateLoanTerms, type LoanTerms } from "@/lib/loan";

/**
 * Everything the business still has to supply lives here. A value in
 * [brackets] shows on the page exactly as written, so gaps are easy to see.
 * `npm run check:launch` lists what is left.
 *
 * The states served, loan limits, calling hours and consent wording are edited
 * in the admin panel and come from the API, not from this file.
 */

/**
 * Stored with every application as proof of which page the person saw.
 * Change it whenever wording on the landing page or in the form changes.
 */
export const PAGE_VERSION = "2026-12-29.1";

const loanTerms: LoanTerms = {
  aprMin: 10,
  aprMax: 10,
  termMonths: [12, 24, 36, 48, 60],
  fees: "$0",
  example: { principal: 2000, apr: 10, months: 12 },
};

export const site = {
  companyName: "Tilton Loans",
  domain: "rentloans.online",
  address: "126 E Jefferson St, Tipton, IN 46072",
  email: "support@tiltoloans.com",
  complaintsEmail: "support@tiltoloans.com",
  privacyEmail: "support@tiltoloans.com",

  phone: {
    /** The call-tracking number, as people should read it. */
    display: "(747) 202-5223",
    /** The same number for tap-to-call, such as "+15551234567". */
    e164: "+17472025223" as string | null,
  },
  /** Shown only if the API cannot be reached. */
  callingHours: "[calling hours]",

  about:
    "[Short company history: when it was founded, who runs it and where it operates]",
  complaintResponseTime: "[number of days]",
  retentionPeriod: "[retention period set by legal]",
  governingLaw: "[governing state]",
  smsProgramName: "[text message program name]",
  latePaymentPolicy: "[late payment fees and policy]",
  earlyRepaymentPolicy: "[early repayment policy]",

  /** One entry for each state licence, once confirmed. */
  licenses: [] as {
    state: string;
    number: string;
    regulator: string;
    regulatorUrl: string;
  }[],

  /** Yes or No answers for the federal privacy notice. */
  glbaSharing: {
    ourMarketing: "[Yes or No]",
    jointMarketing: "[Yes or No]",
    affiliatesEveryday: "[Yes or No]",
    affiliatesCredit: "[Yes or No]",
    nonaffiliates: "[Yes or No]",
  },

  /** Date shown on each policy page. */
  policiesUpdated: "2026-12-29",
  /** Set to true only after legal has approved all wording. Hides the draft notice. */
  legalApproved: false,

  loanTerms,
};

validateLoanTerms(site.loanTerms);
