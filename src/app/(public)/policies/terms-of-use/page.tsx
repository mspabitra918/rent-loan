import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  alternates: { canonical: "/policies/terms-of-use" },
};

export default function TermsPage() {
  return (
    <InfoPage policy title="Terms of Use">
      <p>
        These terms cover your use of {site.domain}, run by {site.companyName}. If you take a loan,
        your loan agreement covers the loan itself.
      </p>
      <h2>Who can use this website</h2>
      <p>
        You must be at least 18, or the legal age to enter a loan in your state, and live in a state
        where we lend.
      </p>
      <h2>Applying is not approval</h2>
      <p>
        Sending an application does not mean you will receive a loan. We need to speak with you and
        check your details first. Approval is not guaranteed. Nothing on this website is an offer or
        a commitment to lend.
      </p>
      <h2>Rates and examples</h2>
      <p>
        Rates, fees and examples on this website are for information and can change. The terms that
        apply to you are the ones in your loan agreement.
      </p>
      <h2>What we ask of you</h2>
      <ul>
        <li>Give true and complete information, and only about yourself</li>
        <li>Use a mobile number and bank account that belong to you</li>
        <li>Do not use the website to break the law, commit fraud or send automated requests</li>
        <li>Do not try to get around its security</li>
      </ul>
      <h2>Content on this website</h2>
      <p>
        The text and design belong to {site.companyName} or its licensors. You may view and print
        pages for your own use.
      </p>
      <h2>Links to other websites</h2>
      <p>We are not responsible for websites we link to. Their own terms apply.</p>
      <h2>Our responsibility to you</h2>
      <p>
        We work to keep the website available and correct, but cannot promise it will always be so.
        [Limitation of liability wording from legal]. Nothing in these terms limits rights you have
        by law.
      </p>
      <h2>Governing law and disputes</h2>
      <p>
        The laws of {site.governingLaw} and federal law apply to these terms. [Dispute wording from
        legal]
      </p>
      <h2>Changes and contact</h2>
      <p>
        We may update these terms and will post the new version here with a new date. Questions:{" "}
        {site.email} or {site.address}.
      </p>
    </InfoPage>
  );
}
