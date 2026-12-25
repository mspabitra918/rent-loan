import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { PhoneLink } from "@/components/Phone";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "E-Sign Consent",
  alternates: { canonical: "/policies/e-sign-consent" },
};

export default function EsignPage() {
  return (
    <InfoPage policy title="E-Sign Consent">
      <p>
        This explains how {site.companyName} can give you documents electronically and accept your
        electronic signature. We ask for your agreement before you sign anything.
      </p>
      <h2>What it covers</h2>
      <p>
        Disclosures, notices, agreements and statements about your application and any loan we make to
        you. This includes privacy notices, loan disclosures, your loan agreement, payment
        authorizations, and notices about our decision.
      </p>
      <h2>Your right to paper</h2>
      <p>
        You can ask for a paper copy of any document at no charge by contacting us. You can also
        choose not to receive documents electronically. If so, we will send them by mail, which may
        take longer.
      </p>
      <h2>Changing your mind</h2>
      <p>
        You can withdraw your consent at any time, at no charge, by calling <PhoneLink />, emailing{" "}
        {site.email} or writing to {site.address}. Documents already provided or signed
        electronically stay valid.
      </p>
      <h2>What you need</h2>
      <ul>
        <li>A phone, tablet or computer with internet access</li>
        <li>A current version of Chrome, Safari, Firefox or Edge</li>
        <li>An email address you can open</li>
        <li>A PDF reader, and a way to save or print documents</li>
      </ul>
      <p>We will tell you if these needs change in a way that could stop you opening documents.</p>
      <h2>Keep your details current</h2>
      <p>Tell us if your email address or mobile number changes, so that documents reach you.</p>
    </InfoPage>
  );
}
