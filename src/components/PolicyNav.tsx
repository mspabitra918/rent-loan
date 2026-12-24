"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { POLICY_LINKS } from "@/config/links";

export function PolicyNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="All policies" className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
      <ul className="border-l border-line">
        {POLICY_LINKS.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="-ml-px flex min-h-11 items-center border-l-2 border-transparent pl-5 text-ink-soft transition-colors hover:text-ink aria-[current=page]:border-brand aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
