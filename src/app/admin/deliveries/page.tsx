"use client";

import { useState } from "react";
import { Badge, DataTable, Loaded, Outcome, PageHead } from "@/components/admin/ui";
import { SelectField } from "@/components/Field";
import { adminSend, query, useAction, useLoad } from "@/lib/admin";
import { humanize, shortDateTime } from "@/lib/format";
import type { Job } from "@/lib/types";

const TYPES: Record<string, string> = {
  crm_sync: "CRM update",
  team_alert: "Team alert",
  meta_lead: "Meta: Lead",
  meta_lead_called: "Meta: LeadCalled",
  decline_notice: "Decline notice",
  bank_verification: "Bank verification",
};
const STATUSES = ["failed", "pending", "skipped", "sent"];

export default function DeliveriesPage() {
  const [status, setStatus] = useState("");
  const load = useLoad<{ items: Job[]; total: number }>(`jobs${query({ status })}`);
  const action = useAction();
  return (
    <>
      <PageHead title="Delivery log" />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <SelectField
          dense
          label="Status"
          placeholder="Any"
          value={status}
          options={STATUSES.map((value) => ({ value, label: humanize(value) }))}
          onChange={(e) => setStatus(e.target.value)}
        />
        <button type="button" className="btn btn-quiet btn-dense" onClick={load.reload}>
          Refresh
        </button>
        <Outcome action={action} />
      </div>
      <Loaded load={load}>
        {({ items, total }) => (
          <>
            <DataTable
              label="Deliveries"
              head={["What", "Lead", "Status", "Tries", "Problem", "Created", ""]}
              empty={items.length === 0 && "Nothing here."}
            >
              {items.map((job) => (
                <tr key={job.id}>
                  <td className="whitespace-nowrap">{TYPES[job.type] ?? job.type}</td>
                  <td className="whitespace-nowrap">{job.leadReference}</td>
                  <td>
                    <Badge>{job.status}</Badge>
                  </td>
                  <td>{job.attempts}</td>
                  <td>
                    {job.lastError}
                    {job.status === "pending" && job.attempts > 0 && (
                      <span className="block text-sm text-ink-soft">
                        Next try {shortDateTime(job.nextAttemptAt)}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap">{shortDateTime(job.createdAt)}</td>
                  <td>
                    {(job.status === "failed" || job.status === "skipped") && (
                      <button
                        type="button"
                        className="link"
                        disabled={action.busy}
                        onClick={() =>
                          action.run(async () => {
                            await adminSend(`jobs/${job.id}/retry`);
                            load.reload();
                          }, "Sending again")
                        }
                      >
                        Resend
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </DataTable>
            {total > items.length && (
              <p className="mt-3 text-sm text-ink-soft">
                Showing the latest {items.length} of {total}.
              </p>
            )}
          </>
        )}
      </Loaded>
    </>
  );
}
