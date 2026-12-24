export type LoanExample = { principal: number; apr: number; months: number };

export type LoanTerms = {
  aprMin: number | null;
  aprMax: number | null;
  /** Every repayment length offered, shortest first. */
  termMonths: number[];
  fees: string;
  example: LoanExample | null;
};

const APR_LIMIT = 36;
const MIN_TERM_DAYS = 60;
/** The shortest run of whole months, used so an example can never be too short. */
const DAYS_IN_MONTH = 30;

/** Loan terms shown must be under 36% APR and longer than 60 days. */
export function validateLoanTerms(terms: LoanTerms) {
  const { aprMin, aprMax, termMonths, example } = terms;

  const aprs: [string, number | null][] = [
    ["aprMin", aprMin],
    ["aprMax", aprMax],
    ["example.apr", example?.apr ?? null],
  ];
  for (const [name, value] of aprs) {
    if (value !== null && !(value >= 0 && value < APR_LIMIT)) {
      throw new Error(`loanTerms.${name} is ${value}. It must be under ${APR_LIMIT}.`);
    }
  }

  const days: [string, number | null][] = [
    ...termMonths.map((months): [string, number] => ["termMonths", months * DAYS_IN_MONTH]),
    ["example.months", example ? example.months * DAYS_IN_MONTH : null],
  ];
  for (const [name, value] of days) {
    if (value !== null && !(value > MIN_TERM_DAYS)) {
      throw new Error(
        `loanTerms.${name} comes to ${value} days. It must be longer than ${MIN_TERM_DAYS}.`,
      );
    }
  }

  if (example && !(example.principal > 0 && Number.isInteger(example.months))) {
    throw new Error("loanTerms.example needs a positive principal and whole months.");
  }
  if (aprMin !== null && aprMax !== null && aprMin > aprMax) {
    throw new Error("loanTerms.aprMin is higher than aprMax.");
  }
  if (example && termMonths.length > 0 && !termMonths.includes(example.months)) {
    throw new Error("loanTerms.example.months is not one of loanTerms.termMonths.");
  }
}

/** Equal monthly payments, in cents so the shown figures always add up. */
export function repayment({ principal, apr, months }: LoanExample) {
  const cents = Math.round(principal * 100);
  const rate = apr / 100 / 12;
  const payment = Math.round(
    rate === 0 ? cents / months : (cents * rate) / (1 - (1 + rate) ** -months),
  );
  const total = payment * months;
  return {
    monthlyPayment: payment / 100,
    totalRepaid: total / 100,
    financeCharge: Math.max(0, total - cents) / 100,
  };
}
