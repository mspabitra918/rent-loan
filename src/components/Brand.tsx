import { site } from "@/config/site";

/** A lit doorway. The landing page hero repeats this shape at full size. */
export function BrandMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
      <rect width="32" height="32" rx="8" className="fill-brand" />
      <path d="M9 27V14a7 7 0 0 1 14 0v13z" className="fill-accent" />
      <circle cx="19" cy="19" r="1.5" className="fill-ink" />
    </svg>
  );
}

export function Brand() {
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5 font-display text-lg leading-tight font-bold tracking-tight">
      <BrandMark />
      {site.companyName}
    </span>
  );
}
