import Link from "next/link";
// import { Street } from "@/components/Street";
import { Brand } from "@/components/Brand";
import { MAIN_LINKS, POLICY_LINKS } from "@/config/links";
import { site } from "@/config/site";
import { getPublicConfig } from "@/lib/server-config";

function LinkList({
  title,
  links,
  newTab,
}: {
  title: string;
  links: typeof MAIN_LINKS;
  newTab: boolean;
}) {
  return (
    <nav aria-label={title}>
      <p className="font-semibold">{title}</p>
      <ul className="mt-1">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              prefetch={false}
              className="inline-flex min-h-12 items-center text-white/80 underline-offset-4 hover:text-white hover:underline lg:min-h-10"
              {...(newTab && { target: "_blank", rel: "noopener" })}
            >
              {label}
              {newTab && <span className="sr-only"> (opens in a new tab)</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function Footer({ newTab = false }: { newTab?: boolean }) {
  const config = await getPublicConfig();
  const everyState = config?.states.every((state) => state.served) ?? false;
  return (
    <footer className="bg-night text-white">
      {/* <Street night className="h-32 lg:h-52" /> */}
      <div className="shell grid gap-x-12 gap-y-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.2fr] lg:py-20">
        <div className="sm:col-span-2 lg:col-span-1">
          <Brand />
          <address className="mt-5 text-white/80 not-italic">{site.address}</address>
          <p className="text-white/80">NMLS ID: {site.nmlsId}</p>
        </div>
        <LinkList title="Information" links={MAIN_LINKS} newTab={newTab} />
        <LinkList title="Policies" links={POLICY_LINKS} newTab={newTab} />
        <p className="border-t border-white/15 pt-6 text-sm text-white/80 sm:col-span-2 lg:col-span-3">
          Loans are subject to verification and approval. Approval is not guaranteed.
          {!everyState && " Not available in every state."}
        </p>
      </div>
    </footer>
  );
}
