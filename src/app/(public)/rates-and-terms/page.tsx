import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { LoanTerms } from "@/components/LoanTerms";
import { site } from "@/config/site";
import { getPublicConfig } from "@/lib/server-config";

export const metadata: Metadata = {
  title: "Rates and terms",
  alternates: { canonical: "/rates-and-terms" },
};

export default async function RatesPage() {
  const config = await getPublicConfig();
  return (
    <InfoPage
      title="Rates and terms"
      intro={
        <p>
          What a loan from {site.companyName} costs. The rate you are offered depends on your state,
          the amount and the checks we make.
        </p>
      }
    >
      <LoanTerms limits={config?.loan} />
      <div className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2 lg:mt-16 lg:gap-x-24 lg:gap-y-14">
        <section className="border-t border-line pt-6">
          <h2 className="mt-0">What APR means</h2>
          <p>
            APR is the yearly cost of a loan, including interest and any finance charges. It lets
            you compare loans of different lengths.
          </p>
        </section>
        <section className="border-t border-line pt-6">
          <h2 className="mt-0">Late payments</h2>
          <p>{site.latePaymentPolicy}</p>
        </section>
        <section className="border-t border-line pt-6">
          <h2 className="mt-0">Repaying early</h2>
          <p>{site.earlyRepaymentPolicy}</p>
        </section>
        <section className="border-t border-line pt-6">
          <h2 className="mt-0">Before you sign</h2>
          <p>
            Your loan agreement shows your own APR, finance charge, amount financed, total of
            payments and payment dates. Read it before you sign. You do not have to accept a loan
            because you applied for one.
          </p>
        </section>
      </div>
    </InfoPage>
  );
}
