import { Footer } from "@/components/Footer";
import { PolicyNav } from "@/components/PolicyNav";
import { SiteHeader } from "@/components/SiteHeader";
import { site } from "@/config/site";

/**
 * Frame for every public page other than the landing page. Policies keep a
 * reading-width column beside the policy menu; other pages use the full width.
 */
export function InfoPage({
  title,
  intro,
  policy = false,
  children,
}: {
  title: string;
  intro?: React.ReactNode;
  policy?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="border-b border-line bg-mist">
          <div className="shell py-12 lg:py-20">
            <h1 className="max-w-3xl text-4xl lg:text-[3.25rem]">{title}</h1>
            {policy && (
              <p className="mt-4 text-ink-soft">
                {site.companyName}. Effective {site.policiesUpdated}.
              </p>
            )}
            {intro && (
              <div className="mt-5 max-w-2xl text-lg text-ink-soft">
                {intro}
              </div>
            )}
          </div>
        </div>
        <div
          className={`shell pt-10 pb-20 lg:pt-14 lg:pb-28 ${policy ? "lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-20" : ""}`}
        >
          {policy && <PolicyNav />}
          <div className={policy ? "max-w-3xl" : undefined}>
            {/* {!site.legalApproved && (
              <p className="rounded-cell bg-accent-tint px-4 py-3 font-semibold">
                Draft: pending legal approval
              </p>
            )} */}
            <div className={`prose-page ${policy ? "mt-2" : "mt-8 lg:mt-10"}`}>
              {children}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
