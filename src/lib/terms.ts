import { site } from "@/config/site";
import { money } from "@/lib/format";
import { repayment } from "@/lib/loan";

const range = (min: number | null, max: number | null, unit: string, missing: string) => {
  if (min === null || max === null) return missing;
  return min === max ? `${min}${unit}` : `${min}${unit} to ${max}${unit}`;
};

/** Loan terms as text, with a bracketed placeholder for anything not supplied. */
export function loanTermsText() {
  const { aprMin, aprMax, termMonths, fees, example } = site.loanTerms;
  const result = example && repayment(example);
  return {
    apr: range(aprMin, aprMax, "%", "[APR range]"),
    term:
      termMonths.length === 0
        ? "[repayment terms]"
        : `${new Intl.ListFormat("en-US", { type: "disjunction" }).format(termMonths.map(String))} months`,
    /** Shortest to longest, where there is no room for the full list. */
    termRange:
      termMonths.length === 0
        ? "[repayment terms]"
        : termMonths.length === 1
          ? `${termMonths[0]} months`
          : `${termMonths[0]} to ${termMonths[termMonths.length - 1]} months`,
    fees,
    example: {
      principal: example ? money(example.principal) : "[loan amount]",
      apr: example ? `${example.apr}%` : "[APR]",
      months: example ? `${example.months} monthly payments` : "[number of payments]",
      payment: result ? money(result.monthlyPayment, { cents: true }) : "[monthly payment]",
      charge: result ? money(result.financeCharge, { cents: true }) : "[finance charge]",
      total: result ? money(result.totalRepaid, { cents: true }) : "[total repaid]",
    },
  };
}
