"use client";

import type { useAction } from "@/lib/admin";

export function PageHead({
  title,
  children,
}: {
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex min-h-10 flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl lg:text-[1.75rem]">{title}</h1>
      {children}
    </div>
  );
}

export function Panel({
  title,
  note,
  children,
}: {
  title: string;
  note?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-cell border border-line bg-white p-4 sm:p-5">
      <h2 className="text-[1.0625rem]">{title}</h2>
      {note && <p className="mt-1 max-w-prose text-sm text-ink-soft">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Loading and error states for a page. Renders children only once there is data. */
export function Loaded<T>({
  load,
  children,
}: {
  load: { data?: T; error?: string; reload: () => void };
  children: (data: T) => React.ReactNode;
}) {
  return (
    <>
      {load.error && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center gap-3 rounded-cell bg-danger-tint px-4 py-3"
        >
          <span>
            {load.data !== undefined && "This may be out of date. "}
            {load.error}
          </span>
          <button type="button" className="btn btn-quiet btn-dense" onClick={load.reload}>
            Try again
          </button>
        </div>
      )}
      {load.data !== undefined
        ? children(load.data)
        : !load.error && <p className="text-ink-soft">Loading</p>}
    </>
  );
}

export function Outcome({ action }: { action: ReturnType<typeof useAction> }) {
  return (
    <p
      role={action.error ? "alert" : "status"}
      className={`text-sm font-semibold empty:hidden ${action.error ? "text-danger" : "text-brand"}`}
    >
      {action.error ?? action.done}
    </p>
  );
}

export function DataTable({
  label,
  head,
  empty,
  children,
}: {
  label: string;
  head: string[];
  empty?: string | false;
  children: React.ReactNode;
}) {
  if (empty) return <p className="rounded-cell border border-line bg-white px-4 py-14 text-center text-ink-soft">{empty}</p>;
  return (
    <div
      className="overflow-x-auto rounded-cell border border-line bg-white"
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table className="w-full text-left text-[0.9375rem] [&_td]:border-t [&_td]:border-line [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_th]:px-4 [&_th]:py-2.5">
        <thead className="bg-paper text-sm whitespace-nowrap text-ink-soft">
          <tr>
            {head.map((name) => (
              <th key={name} scope="col" className="font-semibold">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr]:transition-colors [&>tr:hover]:bg-paper">{children}</tbody>
      </table>
    </div>
  );
}

const TONES: Record<string, string> = {
  New: "bg-accent text-ink",
  pending: "bg-accent-tint text-ink",
  Contacted: "bg-accent-tint text-ink",
  Verifying: "bg-accent-tint text-ink",
  Approved: "bg-brand-tint text-brand",
  Repaid: "bg-brand-tint text-brand",
  sent: "bg-brand-tint text-brand",
  Funded: "bg-brand text-white",
  Rejected: "bg-danger-tint text-danger",
  Declined: "bg-danger-tint text-danger",
  Defaulted: "bg-danger text-white",
  failed: "bg-danger text-white",
  "Do not call": "bg-danger text-white",
};

export function Badge({ children }: { children: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[0.8125rem] font-semibold whitespace-nowrap ${TONES[children] ?? "bg-line text-ink"}`}
    >
      {children}
    </span>
  );
}

export function Pager({
  page,
  pageSize,
  total,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-ink-soft">
        {total} in total. Page {page} of {last}
      </p>
      {last > 1 && (
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-quiet btn-dense"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn btn-quiet btn-dense"
            disabled={page >= last}
            onClick={() => onPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
