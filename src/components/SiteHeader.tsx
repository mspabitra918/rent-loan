import Link from "next/link";
import { Brand } from "@/components/Brand";
import { JumpLink } from "@/components/JumpLink";
import { PhoneLink } from "@/components/Phone";

const SECTIONS = [
  { to: "how", label: "How it works" },
  { to: "cost", label: "What it costs" },
  { to: "who", label: "Who can apply" },
  { to: "faqs", label: "Questions" },
];
const PAGES = [
  { href: "/rates-and-terms", label: "Rates and terms" },
  { href: "/faqs", label: "FAQs" },
  { href: "/about", label: "About and contact" },
];
const ITEM =
  "inline-flex min-h-11 items-center font-medium text-ink-soft transition-colors hover:text-ink";

/** On the landing page the links stay on the page, so a half-filled form is never lost. */
export function SiteHeader({ landing = false }: { landing?: boolean }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className="shell flex min-h-16 items-center justify-between gap-6 lg:min-h-18">
        {landing ? (
          <Brand />
        ) : (
          <Link href="/" className="inline-flex min-h-11 items-center">
            <Brand />
          </Link>
        )}
        {/* <nav aria-label="Main" className="hidden gap-8 lg:flex">
          {landing
            ? SECTIONS.map(({ to, label }) => (
                <JumpLink key={to} to={to} className={ITEM}>
                  {label}
                </JumpLink>
              ))
            : PAGES.map(({ href, label }) => (
                <Link key={href} href={href} className={ITEM}>
                  {label}
                </Link>
              ))}
        </nav> */}
        <div className="flex shrink-0 items-center gap-5">
          <PhoneLink
            prefix="Call "
            className="hidden min-h-11 items-center font-semibold sm:inline-flex"
          />
          {!landing && (
            <Link href="/" className="btn btn-primary btn-dense">
              Apply
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
