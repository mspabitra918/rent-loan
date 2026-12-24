import type { Metadata } from "next";
import { FaqList } from "@/components/FaqList";
import { InfoPage } from "@/components/InfoPage";
import { PhoneLink } from "@/components/Phone";
import { LANDING_FAQS, MORE_FAQS, PHONE_CODE_QUESTION } from "@/config/faqs";
import { site } from "@/config/site";
import { getPublicConfig } from "@/lib/server-config";

export const metadata: Metadata = {
  title: "FAQs and complaints",
  alternates: { canonical: "/faqs" },
};

export default async function FaqsPage() {
  const config = await getPublicConfig();
  const faqs = [...LANDING_FAQS, ...MORE_FAQS].filter(
    ({ question }) => config?.otpRequired !== false || question !== PHONE_CODE_QUESTION,
  );
  return (
    <InfoPage title="FAQs and complaints">
      <div className="grid gap-12 lg:grid-cols-[1.7fr_1fr] lg:gap-20">
        <FaqList faqs={faqs} />
        <section className="self-start rounded-card bg-mist p-6 sm:p-8 lg:sticky lg:top-28">
          <h2 id="complaints" className="mt-0 scroll-mt-6">
            How to complain
          </h2>
          <p>Tell us what went wrong and what you would like us to do. You can reach us by:</p>
          <ul>
            <li>
              Phone: <PhoneLink />
            </li>
            <li>Email: {site.complaintsEmail}</li>
            <li>Mail: {site.address}</li>
          </ul>
          <p>
            Include your name and your application reference if you have one. We reply within{" "}
            {site.complaintResponseTime}.
          </p>
          <p>
            If you are not happy with our answer, you can complain to the regulator in your state,
            listed in <a href="/policies/licenses">Licenses and State Disclosures</a>, or to the{" "}
            <a href="https://www.consumerfinance.gov/complaint/">
              Consumer Financial Protection Bureau
            </a>
            .
          </p>
        </section>
      </div>
    </InfoPage>
  );
}
