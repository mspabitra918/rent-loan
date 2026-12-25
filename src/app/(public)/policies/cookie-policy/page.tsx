import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { TrackingChoice } from "@/components/TrackingChoice";

export const metadata: Metadata = {
  title: "Cookie Policy",
  alternates: { canonical: "/policies/cookie-policy" },
};

const ITEMS = [
  {
    name: "_fbp and _fbc",
    from: "Meta",
    purpose: "Measure which ads lead to applications",
    lasts: "90 days",
  },
  {
    name: "Turnstile",
    from: "Cloudflare",
    purpose: "Tell people from automated spam when we text you a code",
    lasts: "Short-lived",
  },
  {
    name: "rl_attribution",
    from: "Us",
    purpose: "Remember which ad or link brought you here",
    lasts: "Until you close the tab",
  },
  {
    name: "rl_receipt and rl_lead_sent",
    from: "Us",
    purpose: "Show your reference and call time after you apply, and count the application once",
    lasts: "Until you close the tab",
  },
  {
    name: "rl_meta_opt_out",
    from: "Us",
    purpose: "Remember that you turned ad tracking off",
    lasts: "Until you clear it",
  },
];

export default function CookiePage() {
  return (
    <InfoPage policy title="Cookie Policy">
      <p>
        We use a small number of cookies and similar browser storage. None of them holds your income,
        bank details or anything else you type in the form.
      </p>
      <h2>Ad tracking</h2>
      <TrackingChoice />
      <h2>What we use</h2>
      <dl className="mt-4 border-t border-line">
        {ITEMS.map((item) => (
          <div key={item.name} className="border-b border-line py-4">
            <dt className="font-semibold break-words">
              {item.name} ({item.from})
            </dt>
            <dd className="mt-1">
              {item.purpose}. Lasts: {item.lasts.toLowerCase()}.
            </dd>
          </div>
        ))}
      </dl>
      <h2>Your browser settings</h2>
      <p>
        You can also block or delete cookies in your browser. The application form works without the
        Meta cookies. If your browser sends a Global Privacy Control signal, we turn ad tracking off.
      </p>
    </InfoPage>
  );
}
