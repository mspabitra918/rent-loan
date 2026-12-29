import { CostCalculator } from "@/components/CostCalculator";
import { site } from "@/config/site";
import type { LoanExample } from "@/lib/loan";
import { FALLBACK_PUBLIC_CONFIG } from "@/lib/fallback-public-config";
import { loanTermsText } from "@/lib/terms";
import type { PublicConfig } from "@/lib/types";

/** The figures that must be shown together: APR, fees and time to repay. */
export function LoanFacts({ className = "" }: { className?: string }) {
  const terms = loanTermsText();
  const facts = [
    { term: "APR", value: terms.apr },
    { term: "Fees", value: terms.fees },
    { term: "Time to repay", value: terms.termRange },
  ];
  return (
    <dl className={`grid grid-cols-[auto_auto_1fr] gap-x-7 sm:gap-x-12 ${className}`}>
      {facts.map(({ term, value }) => (
        <div key={term}>
          <dt className="text-sm opacity-80">{term}</dt>
          <dd className="mt-1 font-display text-xl font-bold tracking-tight sm:text-2xl">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Worked repayment example. Uses the fallback loan limits when the API cannot be reached. */
export function LoanTerms({
  limits = FALLBACK_PUBLIC_CONFIG.loan,
}: {
  limits?: PublicConfig["loan"];
}) {
  const { example, termMonths, fees } = site.loanTerms;
  if (example) {
    return <CostCalculator example={example} termMonths={termMonths} fees={fees} limits={limits} />;
  }
  return <MissingExample />;
}

export type CalculatorProps = {
  example: LoanExample;
  termMonths: number[];
  fees: string;
  limits?: PublicConfig["loan"];
};

function MissingExample() {
  const { example, apr, fees, term } = loanTermsText();
  return (
    <dl className="grid gap-3 rounded-card border border-line bg-white p-6 sm:p-8">
      {[
        ["APR", apr],
        ["Fees", fees],
        ["Time to repay", term],
        ["Each payment", example.payment],
        ["Total you repay", example.total],
      ].map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-ink-soft">{label}</dt>
          <dd className="text-right">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
