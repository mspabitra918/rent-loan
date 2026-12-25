import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Licenses and State Disclosures",
  alternates: { canonical: "/policies/licenses" },
};

export default function LicensesPage() {
  return (
    <InfoPage policy title="Licenses and State Disclosures">
      <p>NMLS ID: {site.nmlsId}</p>
      <h2>State licenses</h2>
      {site.licenses.length === 0 ? (
        <p>[License number and regulator for each state served]</p>
      ) : (
        <dl className="mt-4 border-t border-line">
          {site.licenses.map((license) => (
            <div key={license.state} className="border-b border-line py-4">
              <dt className="font-semibold">{license.state}</dt>
              <dd className="mt-1">
                License {license.number}. Regulated by{" "}
                <a href={license.regulatorUrl}>{license.regulator}</a>.
              </dd>
            </div>
          ))}
        </dl>
      )}
      <h2>State disclosures</h2>
      <p>[Disclosures each state requires, from legal]</p>
      <h2>Equal credit opportunity</h2>
      <p>
        The federal Equal Credit Opportunity Act prohibits creditors from discriminating against
        credit applicants on the basis of race, color, religion, national origin, sex, marital status
        or age (provided the applicant has the capacity to enter into a binding contract); because all
        or part of the applicant&apos;s income derives from any public assistance program; or because
        the applicant has in good faith exercised any right under the Consumer Credit Protection Act.
        The federal agency that administers compliance with this law concerning this creditor is
        [federal agency, from legal].
      </p>
    </InfoPage>
  );
}
