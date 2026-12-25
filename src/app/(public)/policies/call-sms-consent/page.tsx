import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { PhoneLink } from "@/components/Phone";
import { site } from "@/config/site";
import { getPublicConfig } from "@/lib/server-config";

export const metadata: Metadata = {
  title: "Call and SMS Consent",
  alternates: { canonical: "/policies/call-sms-consent" },
};

export default async function CallConsentPage() {
  const config = await getPublicConfig();
  return (
    <InfoPage policy title="Call and SMS Consent">
      <p>We ask for two separate consents on the application form.</p>
      <h2>Calls and texts about your application</h2>
      <p>
        We need this one, because we must speak with you before we can approve a loan. The form says:
      </p>
      <blockquote className="mt-3 border-l-4 border-line pl-4">
        {config?.consents.application.text ?? "[application consent wording]"}
      </blockquote>
      <h2>Marketing calls and texts</h2>
      <p>
        This one is optional and is not ticked for you. You do not need to agree to it to apply for or
        get a loan. The form says:
      </p>
      <blockquote className="mt-3 border-l-4 border-line pl-4">
        {config?.consents.marketing.text ?? "[marketing consent wording]"}
      </blockquote>
      <h2>Text messages</h2>
      <ul>
        <li>Program name: {site.smsProgramName}</li>
        <li>
          What we send: codes to confirm your number, messages about your application and, if you
          agreed, offers
        </li>
        <li>Message frequency varies. Message and data rates may apply</li>
        <li>Carriers are not liable for delayed or undelivered messages</li>
        <li>
          Reply STOP to end texts. For help, call <PhoneLink /> or email {site.email}
        </li>
      </ul>
      <h2>Stopping calls</h2>
      <p>
        Tell the person who calls you, or contact us, and we will add your number to our do-not-call
        list. Stopping marketing does not affect your application. If you stop all calls, we may not
        be able to finish it.
      </p>
      <h2>Your number is not sold</h2>
      <p>
        We do not share your mobile number or your text message consent with other companies for their
        own marketing. See our <a href="/policies/privacy">Privacy Policy</a>.
      </p>
    </InfoPage>
  );
}
