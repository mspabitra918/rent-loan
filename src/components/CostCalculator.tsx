"use client";

import { useId, useState } from "react";
import type { CalculatorProps } from "@/components/LoanTerms";
import { money } from "@/lib/format";
import { repayment } from "@/lib/loan";

export function CostCalculator({ example, termMonths, fees, limits }: CalculatorProps) {
  const [principal, setPrincipal] = useState(example.principal);
  const [months, setMonths] = useState(example.months);
  const id = useId();
  const result = repayment({ principal, apr: example.apr, months });
  // The slider can only show an example that is inside today's loan limits.
  const slider =
    limits && example.principal >= limits.min && example.principal <= limits.max ? limits : null;
  const rows = [
    ["You borrow", money(principal)],
    ["APR", `${example.apr}%`],
    ["Fees", fees],
    ["Repayment", `${months} monthly payments`],
    ["Finance charge", money(result.financeCharge, { cents: true })],
  ];

  return (
    <div className="@container">
      <div className="grid overflow-hidden rounded-card border border-line bg-white @3xl:grid-cols-[1.15fr_1fr]">
        <div className="grid content-start gap-9 p-6 sm:p-8 @3xl:p-11">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              {slider ? (
                <label htmlFor={`${id}-amount`} className="font-semibold">
                  Amount
                </label>
              ) : (
                <span className="font-semibold">Amount</span>
              )}
              <span className="font-display text-4xl font-bold tracking-tight">
                {money(principal)}
              </span>
            </div>
            {slider && (
              <>
                <input
                  id={`${id}-amount`}
                  type="range"
                  className="slider mt-3"
                  min={slider.min}
                  max={slider.max}
                  step={slider.step}
                  value={principal}
                  aria-valuetext={money(principal)}
                  style={
                    {
                      "--fill": `${((principal - slider.min) / (slider.max - slider.min || 1)) * 100}%`,
                    } as React.CSSProperties
                  }
                  onChange={(e) => setPrincipal(Number(e.target.value))}
                />
                <div className="flex justify-between text-sm text-ink-soft tabular-nums">
                  <span>{money(slider.min)}</span>
                  <span>{money(slider.max)}</span>
                </div>
              </>
            )}
          </div>
          <fieldset>
            <legend className="font-semibold">Months to repay</legend>
            <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))] gap-2">
              {termMonths.map((value) => (
                <label
                  key={value}
                  className="grid min-h-12 cursor-pointer place-content-center rounded-cell border border-line font-semibold tabular-nums transition-colors hover:border-brand has-checked:border-brand has-checked:bg-brand has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
                >
                  <input
                    type="radio"
                    name={`${id}-months`}
                    className="sr-only"
                    checked={value === months}
                    onChange={() => setMonths(value)}
                  />
                  {value}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-sm text-ink-soft">
            An example, not an offer. The amount and length offered to you may be different. Your
            loan agreement will show your own APR, payment amounts and dates before you sign.
          </p>
        </div>
        <div className="border-t border-line bg-mist p-6 sm:p-8 @3xl:border-t-0 @3xl:border-l @3xl:p-11">
          <h3 className="mt-0! font-sans text-base! font-semibold tracking-normal">
            Each monthly payment
          </h3>
          <p
            aria-live="polite"
            className="mt-1! font-display text-5xl font-bold tracking-tight text-brand"
          >
            {money(result.monthlyPayment, { cents: true })}
          </p>
          <dl className="mt-7">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-1.5">
                <dt className="text-ink-soft">{label}</dt>
                <dd className="text-right tabular-nums">{value}</dd>
              </div>
            ))}
            <div className="mt-3 flex justify-between gap-4 border-t border-ink pt-4 text-lg font-bold">
              <dt>Total you repay</dt>
              <dd className="text-right tabular-nums">
                {money(result.totalRepaid, { cents: true })}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
