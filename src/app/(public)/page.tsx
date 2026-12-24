import type { Metadata } from "next";
import { ApplyForm } from "@/components/apply/ApplyForm";
import { FaqList } from "@/components/FaqList";
import { Footer } from "@/components/Footer";
import { JumpLink } from "@/components/JumpLink";
import { LoanFacts, LoanTerms } from "@/components/LoanTerms";
import { SiteHeader } from "@/components/SiteHeader";
import { StatesServed } from "@/components/StatesServed";
// import { Street } from "@/components/Street";
import { ANGLES, resolveAngle } from "@/config/angles";
import { LANDING_FAQS } from "@/config/faqs";
import { getPublicConfig } from "@/lib/server-config";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const STEPS = [
  {
    title: "Apply here",
    text: "Tell us the amount, your state, your income and how to reach you. It is three short screens.",
  },
  {
    title: "Speak with us",
    text: "We call when you choose. We check your details and go through the cost and the repayment dates.",
  },
  {
    title: "Get our decision",
    text: "If you are approved, read the loan agreement and sign it only if it works for you.",
  },
];

const ELIGIBILITY = [
  "You are at least 18, or the legal age for a loan in your state",
  "You live in a state where we lend",
  "You have regular income",
  "You have a checking or savings account in your name. We cannot use prepaid cards, or some online banks and apps",
  "You have a US mobile number we can call",
];

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ angle?: string | string[] }>;
}) {
  const [{ angle: angleParam }, config] = await Promise.all([searchParams, getPublicConfig()]);
  const angle = resolveAngle(angleParam);
  const copy = ANGLES[angle];

  return (
    <>
      <SiteHeader landing />
      <main>
        <section className="relative isolate overflow-clip bg-night text-white">
          {/* Street illustration, off for now. To bring it back, also restore the import above.
          <Street className="h-28 sm:h-40 lg:h-[21rem]" /> */}
          <div className="shell grid gap-y-9 pt-9 pb-12 lg:grid-cols-[1fr_29rem] lg:grid-rows-[auto_1fr] lg:gap-x-24 lg:gap-y-12 lg:pt-24 lg:pb-24">
            <div className="lg:pt-6">
              <h1 className="text-[2.25rem] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.04]">
                {copy.headline}
              </h1>
              <p className="mt-4 max-w-xl text-white/85 sm:text-lg lg:mt-6 lg:text-xl">
                {copy.subline}
              </p>
            </div>
            <div className="relative -mx-2 min-w-0 sm:mx-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
              {/* The doorway from the logo, with the form standing in it. */}
              <div
                aria-hidden="true"
                className="absolute -top-14 left-1/2 -z-10 hidden h-[200rem] w-[37rem] -translate-x-1/2 rounded-t-full bg-accent lg:block"
              />
              <ApplyForm initialConfig={config} angle={angle} />
            </div>
            <LoanFacts className="self-start border-t border-white/20 pt-6" />
          </div>
        </section>

        <section id="how" tabIndex={-1} className="section" aria-labelledby="how-title">
          <div className="shell">
            <h2 id="how-title" className="section-title">
              How it works
            </h2>
            <ol className="mt-10 grid gap-9 lg:mt-14 lg:grid-cols-3 lg:gap-14">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-5 lg:block lg:border-t-2 lg:border-ink lg:pt-6">
                  <span
                    aria-hidden="true"
                    className="w-7 shrink-0 font-display text-4xl leading-none font-bold text-brand lg:text-5xl"
                  >
                    {index + 1}
                  </span>
                  <div className="lg:mt-8">
                    <h3 className="text-xl lg:text-2xl">{step.title}</h3>
                    <p className="mt-2 max-w-md text-ink-soft lg:text-lg">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="cost" tabIndex={-1} className="section bg-paper" aria-labelledby="cost-title">
          <div className="shell">
            <h2 id="cost-title" className="section-title">
              What a loan costs
            </h2>
            <p className="mt-4 max-w-xl text-ink-soft lg:text-lg">
              Change the amount and the length to see the payment and the total you would repay.
            </p>
            <div className="mt-8 lg:mt-12">
              <LoanTerms limits={config?.loan} />
            </div>
          </div>
        </section>

        <section id="who" tabIndex={-1} className="section" aria-labelledby="who-title">
          <div className="shell grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-24">
            <div>
              <h2 id="who-title" className="section-title">
                Who can apply
              </h2>
              <ul className="mt-8 divide-y divide-line border-y border-line lg:mt-10 lg:text-lg">
                {ELIGIBILITY.map((item) => (
                  <li key={item} className="flex gap-4 py-4 lg:py-5">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="mt-0.5 size-6 shrink-0 fill-none stroke-brand stroke-[2.5]"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 12.5l5.5 5.5L20 7" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-6 font-semibold">
                Meeting these points does not mean a loan will be approved.
              </p>
            </div>
            <div className="self-start rounded-card bg-brand-tint p-6 sm:p-8 lg:mt-24">
              <h2 className="text-2xl">Where we lend</h2>
              <div className="mt-5">
                <StatesServed config={config} />
              </div>
            </div>
          </div>
        </section>

        <section
          id="faqs"
          tabIndex={-1}
          className="section border-t border-line"
          aria-labelledby="faqs-title"
        >
          <div className="shell grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
            <h2 id="faqs-title" className="section-title">
              Questions
            </h2>
            <FaqList faqs={LANDING_FAQS} />
          </div>
        </section>

        <section className="bg-accent">
          <div className="shell flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-between lg:py-16">
            <h2 className="max-w-xl text-3xl lg:text-4xl">Apply in three short steps</h2>
            <JumpLink
              to="apply"
              focus="apply-heading"
              className="btn btn-big shrink-0 bg-night px-8 text-white hover:bg-ink"
            >
              Go to the application
            </JumpLink>
          </div>
        </section>
      </main>
      <Footer newTab />
    </>
  );
}
