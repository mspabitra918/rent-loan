import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { PhoneLink } from "@/components/Phone";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "GLBA Privacy Notice",
  alternates: { canonical: "/policies/glba-notice" },
};

const s = site.glbaSharing;
const REASONS: [string, string, string][] = [
  [
    "For our everyday business purposes, such as to process your transactions, maintain your account(s), respond to court orders and legal investigations, or report to credit bureaus",
    "Yes",
    "No",
  ],
  ["For our marketing purposes, to offer our products and services to you", s.ourMarketing, "[Yes or No]"],
  ["For joint marketing with other financial companies", s.jointMarketing, "[Yes or No]"],
  [
    "For our affiliates' everyday business purposes, information about your transactions and experiences",
    s.affiliatesEveryday,
    "[Yes or No]",
  ],
  [
    "For our affiliates' everyday business purposes, information about your creditworthiness",
    s.affiliatesCredit,
    "[Yes or No]",
  ],
  ["For nonaffiliates to market to you", s.nonaffiliates, "[Yes or No]"],
];

function Rows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="mt-4 border-t border-line">
      {rows.map(([term, detail]) => (
        <div key={term} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
          <dt className="font-semibold">{term}</dt>
          <dd className="[&>:first-child]:mt-0">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function GlbaPage() {
  const name = site.companyName;
  return (
    <InfoPage policy title={`Facts: what does ${name} do with your personal information?`}>
      <Rows
        rows={[
          [
            "Why?",
            "Financial companies choose how they share your personal information. Federal law gives consumers the right to limit some but not all sharing. Federal law also requires us to tell you how we collect, share, and protect your personal information. Please read this notice carefully to understand what we do.",
          ],
          [
            "What?",
            <>
              <p>
                The types of personal information we collect and share depend on the product or
                service you have with us. This information can include:
              </p>
              <ul>
                <li>Social Security number and income</li>
                <li>account balances and payment history</li>
                <li>credit history and checking account information</li>
              </ul>
              <p>
                When you are no longer our customer, we continue to share your information as described
                in this notice.
              </p>
            </>,
          ],
          [
            "How?",
            `All financial companies need to share customers' personal information to run their everyday business. In the section below, we list the reasons financial companies can share their customers' personal information; the reasons ${name} chooses to share; and whether you can limit this sharing.`,
          ],
        ]}
      />
      <h2>Reasons we can share your personal information</h2>
      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Reasons we share">
        <table className="w-full min-w-[34rem] text-left">
          <thead>
            <tr className="border-b-2 border-ink align-bottom">
              <th className="py-2 pr-4">Reason</th>
              <th className="py-2 pr-4">Does {name} share?</th>
              <th className="py-2">Can you limit this sharing?</th>
            </tr>
          </thead>
          <tbody>
            {REASONS.map(([reason, share, limit]) => (
              <tr key={reason} className="border-b border-line align-top">
                <th scope="row" className="py-3 pr-4 font-normal">
                  {reason}
                </th>
                <td className="py-3 pr-4">{share}</td>
                <td className="py-3">{limit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Questions? Call <PhoneLink /> or go to {site.domain}.
      </p>
      <h2>What we do</h2>
      <Rows
        rows={[
          [
            `How does ${name} protect my personal information?`,
            "To protect your personal information from unauthorized access and use, we use security measures that comply with federal law. These measures include computer safeguards and secured files and buildings.",
          ],
          [
            `How does ${name} collect my personal information?`,
            <>
              <p>We collect your personal information, for example, when you</p>
              <ul>
                <li>apply for a loan or give us your income information</li>
                <li>provide account information or give us your contact information</li>
                <li>show your government-issued ID</li>
              </ul>
              <p>
                We also collect your personal information from others, such as credit bureaus,
                affiliates, or other companies.
              </p>
            </>,
          ],
          [
            "Why can't I limit all sharing?",
            <>
              <p>Federal law gives you the right to limit only</p>
              <ul>
                <li>
                  sharing for affiliates&apos; everyday business purposes, information about your
                  creditworthiness
                </li>
                <li>affiliates from using your information to market to you</li>
                <li>sharing for nonaffiliates to market to you</li>
              </ul>
              <p>State laws and individual companies may give you additional rights to limit sharing.</p>
            </>,
          ],
        ]}
      />
      <h2>Definitions</h2>
      <Rows
        rows={[
          [
            "Affiliates",
            "Companies related by common ownership or control. They can be financial and nonfinancial companies. [List of affiliates, or none]",
          ],
          [
            "Nonaffiliates",
            "Companies not related by common ownership or control. They can be financial and nonfinancial companies. [List of nonaffiliates, or none]",
          ],
          [
            "Joint marketing",
            "A formal agreement between nonaffiliated financial companies that together market financial products or services to you. [List of joint marketing partners, or none]",
          ],
        ]}
      />
      <h2>Other important information</h2>
      <p>[State-specific privacy rights, from legal]</p>
    </InfoPage>
  );
}
