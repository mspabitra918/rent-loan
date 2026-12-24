"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { BrandMark } from "@/components/Brand";
import { authApi, SIGNED_OUT, UserContext } from "@/lib/admin";
import { ApiError, errorMessage } from "@/lib/api";
import { humanize } from "@/lib/format";
import type { User } from "@/lib/types";

const LINKS = [
  { href: "/admin", label: "Call queue", icon: "M4 3.5h3l1.5 4-2 1.5a10 10 0 0 0 4.5 4.5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.5 1.5A13.5 13.5 0 0 1 2.5 5 1.5 1.5 0 0 1 4 3.5z" },
  { href: "/admin/leads", label: "Leads", icon: "M10 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 17a6 6 0 0 1 12 0" },
  { href: "/admin/reports", label: "Report", icon: "M4 17V10M10 17V3M16 17V7" },
  { href: "/admin/opt-outs", label: "Opt-outs", icon: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM5 5l10 10" },
  { href: "/admin/rules", label: "Rules", icon: "M3 6h8M15 6h2M3 14h2M9 14h8M13 4v4M7 12v4", admin: true },
  { href: "/admin/users", label: "Staff", icon: "M7.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM2.5 16a5 5 0 0 1 10 0M13 4.2a2.5 2.5 0 0 1 0 4.6M15 11.5a5 5 0 0 1 2.5 4.5", admin: true },
  { href: "/admin/deliveries", label: "Delivery log", icon: "M17 3L9 11M17 3l-5 14-3-6-6-3z", admin: true },
  { href: "/admin/audit", label: "Access log", icon: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM10 6v4l3 2", admin: true },
];

/** Signs staff in, then frames every admin page. The API checks each request again. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>();
  const [problem, setProblem] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    authApi.me().then(
      (result) => {
        setProblem(undefined);
        setUser(result.user);
      },
      (e: unknown) => {
        if (e instanceof ApiError && e.status === 401) setUser(null);
        else setProblem(errorMessage(e));
      },
    );
    const signedOut = () => setUser(null);
    window.addEventListener(SIGNED_OUT, signedOut);
    return () => window.removeEventListener(SIGNED_OUT, signedOut);
  }, [attempt]);

  if (user === undefined) {
    return (
      <main className="shell py-20">
        {problem ? (
          <div role="alert">
            <p>{problem}</p>
            <button
              type="button"
              className="btn btn-primary mt-4"
              onClick={() => setAttempt((n) => n + 1)}
            >
              Try again
            </button>
          </div>
        ) : (
          <p className="text-ink-soft">Loading</p>
        )}
      </main>
    );
  }
  if (user === null) return <LoginForm onUser={setUser} />;

  const links = LINKS.filter((link) => !link.admin || user.role === "admin");
  const active = links
    .filter(({ href }) => pathname === href || (href !== "/admin" && pathname.startsWith(href)))
    .at(-1);

  return (
    <UserContext value={user}>
      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <header className="flex flex-wrap items-center justify-between gap-x-4 bg-night text-white lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:overflow-y-auto">
          <p className="flex items-center gap-2.5 px-4 py-3 font-display font-bold sm:px-6 lg:px-5 lg:py-6">
            <BrandMark className="size-7" />
            Loan admin
          </p>
          <nav
            aria-label="Admin"
            className="order-last flex w-full gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:px-5 lg:order-none lg:flex-col lg:px-3 lg:pb-0"
          >
            {links.map(({ href, label, icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={active?.href === href ? "page" : undefined}
                className="flex min-h-11 shrink-0 items-center gap-3 rounded-cell px-3 whitespace-nowrap text-white/80 transition-colors hover:bg-white/8 hover:text-white aria-[current=page]:bg-white/14 aria-[current=page]:font-semibold aria-[current=page]:text-white"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="hidden size-5 shrink-0 fill-none stroke-current stroke-[1.6] lg:block"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={icon} />
                </svg>
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4 px-4 text-sm sm:px-6 lg:mt-auto lg:justify-between lg:border-t lg:border-white/15 lg:px-5 lg:py-4">
            <span className="hidden min-w-0 sm:block">
              <span className="block truncate font-semibold">{user.name}</span>
              <span className="hidden text-white/75 lg:block">{humanize(user.role)}</span>
            </span>
            <button
              type="button"
              className="min-h-11 shrink-0 underline underline-offset-4"
              onClick={() => authApi.logout().then(() => setUser(null), () => setAttempt((n) => n + 1))}
            >
              Sign out
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[90rem] min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          {active || pathname === "/admin" ? children : <p>Your role cannot open this page.</p>}
        </main>
      </div>
    </UserContext>
  );
}
