import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/policies/privacy" },
};

export default function PrivacyPage() {
  return (
    <InfoPage policy title="Privacy Policy">
      <p>
        This policy covers {site.domain} and applications made on it. Our{" "}
        <a href="/policies/glba-notice">GLBA Privacy Notice</a> covers how we share the financial
        information of people who apply for or have a loan.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>Contact details: name, email and mobile number</li>
        <li>
          Loan and income details: loan amount, state, monthly income, how you earn it, how often you
          are paid, bank account type and routing number
        </li>
        <li>When you would like us to call</li>
        <li>
          Your consent choices, with the wording shown, the time, your IP address and the version of
          the page
        </li>
        <li>
          Technical details: IP address, browser type, and the ad or link that brought you here
        </li>
        <li>Records of calls and texts between us</li>
      </ul>
      <p>We do not ask for a Social Security number on this website&apos;s form.</p>
      <h2>How we use it</h2>
      <ul>
        <li>To check and decide on your application, and to contact you about it</li>
        <li>To confirm your identity and prevent fraud and duplicate applications</li>
        <li>To manage a loan if you take one</li>
        <li>To meet our legal duties and keep required records</li>
        <li>To measure which ads lead to applications</li>
        <li>To send you marketing, only if you agreed to it</li>
      </ul>
      <h2>Who we share it with</h2>
      <ul>
        <li>
          Companies that work for us: customer records, phone, text message, email, bank
          verification, spam protection and hosting providers
        </li>
        <li>Regulators, courts and law enforcement, when the law requires it</li>
        <li>
          Meta, to measure our ads. We send that an application or a call took place, with your name,
          email and mobile number in hashed form, your IP address, browser type and Meta cookie
          values
        </li>
      </ul>
      <p>
        We do not send Meta your income, bank details, loan amount or our decision. You can turn this
        off in our <a href="/policies/cookie-policy">Cookie Policy</a> before you apply.
      </p>
      <p>
        We do not share your mobile number or your consent to receive texts with other companies for
        their own marketing.
      </p>
      <h2>How we protect it</h2>
      <p>
        Information is encrypted when it is sent and when it is stored. Only staff who need it can
        see it, they sign in with two steps, and we keep a log of who views or exports it.
      </p>
      <h2>How long we keep it</h2>
      <p>
        {site.retentionPeriod}. We keep a do-not-contact record for longer, so that we can respect
        your choice.
      </p>
      <h2>Your choices</h2>
      <ul>
        <li>Reply STOP to any text to end texts</li>
        <li>Tell us on any call, or by email, to stop calling you</li>
        <li>Turn off ad tracking in our Cookie Policy</li>
        <li>
          Ask to see, correct or delete your information, where your state&apos;s law gives you that
          right. Some financial records must be kept by law
        </li>
      </ul>
      <h2>Children</h2>
      <p>This website is for adults. We do not knowingly collect information from children.</p>
      <h2>Contact</h2>
      <p>
        Email {site.privacyEmail} or write to {site.companyName}, {site.address}. If we change this
        policy, we will post the new version here with a new date.
      </p>
    </InfoPage>
  );
}
