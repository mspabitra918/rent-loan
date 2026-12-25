"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Badge,
  DataTable,
  Loaded,
  Outcome,
  PageHead,
  Pager,
} from "@/components/admin/ui";
import { SelectField, TextField } from "@/components/Field";
import { ANGLE_KEYS } from "@/config/angles";
import { adminDownload, query, useAction, useLoad, useUser } from "@/lib/admin";
import {
  formatPhoneForAdmin,
  humanize,
  money,
  shortDateTime,
} from "@/lib/format";
import { type LeadRow, STATUSES } from "@/lib/types";

type Page = { items: LeadRow[]; total: number; page: number; pageSize: number };
const NO_FILTERS = {
  search: "",
  status: "",
  angle: "",
  state: "",
  from: "",
  to: "",
};

export default function LeadsPage() {
  const user = useUser();
  const [draft, setDraft] = useState(NO_FILTERS);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const load = useLoad<Page>(`leads${query({ ...filters, page })}`);
  const download = useAction();

  const field = (key: keyof typeof NO_FILTERS) => ({
    dense: true,
    value: draft[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setDraft((d) => ({ ...d, [key]: e.target.value })),
  });
  const apply = (next: typeof NO_FILTERS) => {
    setDraft(next);
    setFilters(next);
    setPage(1);
  };

  return (
    <>
      <PageHead title="Leads">
        {user.role === "admin" && (
          <div className="flex items-center gap-3">
            <Outcome action={download} />
            <button
              type="button"
              className="btn btn-quiet btn-dense"
              disabled={download.busy}
              onClick={() =>
                download.run(() =>
                  adminDownload(`leads/export${query(filters)}`, "leads.csv"),
                )
              }
            >
              Export these as CSV
            </button>
          </div>
        )}
      </PageHead>
      <form
        className="mb-5 grid grid-cols-2 items-end rounded-cell border border-line bg-white p-4 gap-3 sm:grid-cols-3 xl:grid-cols-[1.7fr_1fr_1fr_5rem_10rem_10rem_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          apply({ ...draft, state: draft.state.trim().toUpperCase() });
        }}
      >
        <div className="col-span-2 sm:col-span-3 xl:col-span-1">
          <TextField
            {...field("search")}
            label="Name, reference, full phone or email"
            type="search"
          />
        </div>
        <SelectField
          {...field("status")}
          label="Status"
          placeholder="Any"
          options={STATUSES.map((value) => ({ value, label: value }))}
        />
        <SelectField
          {...field("angle")}
          label="Angle"
          placeholder="Any"
          options={ANGLE_KEYS.map((value) => ({
            value,
            label: humanize(value),
          }))}
        />
        <TextField
          {...field("state")}
          label="State"
          maxLength={2}
          placeholder="TX"
        />
        <TextField {...field("from")} label="From" type="date" />
        <TextField {...field("to")} label="To" type="date" />
        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary btn-dense">
            Search
          </button>
          {filters !== NO_FILTERS && (
            <button
              type="button"
              className="btn btn-quiet btn-dense"
              onClick={() => apply(NO_FILTERS)}
            >
              Clear
            </button>
          )}
        </div>
      </form>
      <Loaded load={load}>
        {(data) => (
          <>
            <DataTable
              label="Leads"
              head={[
                "Applicant",
                "Contact",
                "Loan",
                "Status",
                "Call choice",
                "Angle",
                "Received",
              ]}
              empty={data.items.length === 0 && "No leads match."}
            >
              {data.items.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <Link
                      href={`/admin/leads/${lead.id}`}
                      className="link font-semibold"
                    >
                      {lead.firstName} {lead.lastName}
                    </Link>
                    <span className="block text-sm text-ink-soft">
                      {lead.reference}
                    </span>
                  </td>
                  <td>
                    <span className="whitespace-nowrap">
                      {formatPhoneForAdmin(lead.phone)}
                    </span>
                    <span className="block text-sm text-ink-soft">
                      {lead.email}
                    </span>
                  </td>
                  <td>
                    {money(lead.loanAmount)}
                    <span className="block text-sm text-ink-soft">
                      {lead.state}
                    </span>
                  </td>
                  <td>
                    <Badge>{lead.status}</Badge>{" "}
                    {lead.doNotCall && <Badge>Do not call</Badge>}
                  </td>
                  <td>
                    {humanize(lead.verificationChoice)}
                    {lead.callbackAt && (
                      <span className="block text-sm whitespace-nowrap text-ink-soft">
                        {shortDateTime(lead.callbackAt, lead.timezone)}
                      </span>
                    )}
                  </td>
                  <td>{humanize(lead.angle)}</td>
                  <td className="whitespace-nowrap">
                    {shortDateTime(lead.createdAt)}
                  </td>
                </tr>
              ))}
            </DataTable>
            <Pager {...data} onPage={setPage} />
          </>
        )}
      </Loaded>
    </>
  );
}
