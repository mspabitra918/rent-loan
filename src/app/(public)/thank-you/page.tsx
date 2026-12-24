import type { Metadata } from "next";
import { Receipt } from "@/components/apply/Receipt";
import { InfoPage } from "@/components/InfoPage";
import { PhoneLink } from "@/components/Phone";
import { site } from "@/config/site";
import { getPublicConfig } from "@/lib/server-config";

export const metadata: Metadata = { title: "Application received", robots: { index: false } };

const DOCUMENTS = [
  "A government photo ID, such as a driver's license",
  "Your latest pay stub, or proof of benefits or other income",
  "A bank statement from the last 30 days for the account you entered",
  "Your lease, or a letter or bill showing the rent or deposit due",
];

export default async function ThankYouPage() {
  const config = await getPublicConfig();
  return (
    <InfoPage title="We have your application">
      <div className="grid gap-x-20 gap-y-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="self-start rounded-card bg-brand-tint p-6 sm:p-8">
          <Receipt />
        </div>
        <section className="self-start rounded-card bg-mist p-6 sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <h2 className="mt-0">Call us instead</h2>
          <p>
            <PhoneLink className="btn btn-primary w-full text-lg sm:w-auto" prefix="Call " />
          </p>
          <p>Calling hours: {config?.calling.hoursText ?? site.callingHours}.</p>
        </section>
        <div>
          <h2 className="mt-0">Keep these ready</h2>
          <ul>
            {DOCUMENTS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h2>What happens on the call</h2>
          <p>
            We confirm who you are, go through your income and bank details, and explain what the
            loan would cost. We need to speak with you before we can approve a loan. Approval is not
            guaranteed.
          </p>
        </div>
      </div>
    </InfoPage>
  );
}
