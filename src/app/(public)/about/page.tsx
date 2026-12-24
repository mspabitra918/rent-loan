import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { PhoneLink } from "@/components/Phone";
import { StatesServed } from "@/components/StatesServed";
import { site } from "@/config/site";
import { getPublicConfig } from "@/lib/server-config";

export const metadata: Metadata = {
  title: "About and contact",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const config = await getPublicConfig();
  const contact = [
    { term: "Phone", value: <PhoneLink /> },
    { term: "Calling hours", value: config?.calling.hoursText ?? site.callingHours },
    { term: "Email", value: site.email },
    { term: "Mail", value: site.address },
  ];
  return (
    <InfoPage
      title="About and contact"
      intro={
        <p>
          {site.companyName} is a direct lender. We make personal loans ourselves, and you repay us.
        </p>
      }
    >
      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div>
          <p className="mt-0 text-lg lg:text-xl">{site.about}</p>
          <h2 className="lg:mt-14">Where we lend</h2>
          <div className="mt-4">
            <StatesServed config={config} />
          </div>
        </div>
        <section className="self-start rounded-card bg-mist p-6 sm:p-8">
          <h2 className="mt-0">Contact us</h2>
          <dl className="mt-4 divide-y divide-line border-y border-line">
            {contact.map(({ term, value }) => (
              <div key={term} className="py-3.5">
                <dt className="text-sm text-ink-soft">{term}</dt>
                <dd className="mt-0.5 font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-sm text-ink-soft">
            Please do not send your Social Security number or full account number by email or text.
          </p>
        </section>
      </div>
    </InfoPage>
  );
}
