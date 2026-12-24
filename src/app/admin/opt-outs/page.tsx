"use client";

import { useState } from "react";
import { DataTable, Loaded, Outcome, PageHead, Panel } from "@/components/admin/ui";
import { CheckField, TextField } from "@/components/Field";
import { adminSend, query, useAction, useLoad, useUser } from "@/lib/admin";
import { shortDateTime } from "@/lib/format";
import type { Suppression } from "@/lib/types";
import { toUsPhone } from "@/lib/validation";

export default function OptOutsPage() {
  const user = useUser();
  const [search, setSearch] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [doNotCall, setDoNotCall] = useState(true);
  const [smsOptOut, setSmsOptOut] = useState(true);
  // The API can only look up a complete number, so wait until there is one.
  const load = useLoad<Suppression[]>(
    `suppressions${query({ search: toUsPhone(search) ?? undefined })}`,
  );
  const add = useAction();
  const remove = useAction();

  return (
    <>
      <PageHead title="Do-not-call and text opt-outs" />
      <div className="grid items-start gap-5 lg:grid-cols-[20rem_1fr]">
        <Panel title="Add a number">
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void add.run(async () => {
                await adminSend("suppressions", {
                  phone,
                  doNotCall,
                  smsOptOut,
                  reason: reason.trim() || undefined,
                });
                setPhone("");
                setReason("");
                load.reload();
              }, "Added");
            }}
          >
            <TextField
              dense
              required
              label="Phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <TextField
              dense
              label="Reason (optional)"
              maxLength={300}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <CheckField checked={doNotCall} onChange={(e) => setDoNotCall(e.target.checked)}>
              Do not call
            </CheckField>
            <CheckField checked={smsOptOut} onChange={(e) => setSmsOptOut(e.target.checked)}>
              No texts
            </CheckField>
            <button
              type="submit"
              className="btn btn-primary btn-dense"
              disabled={add.busy || (!doNotCall && !smsOptOut)}
            >
              Add to the list
            </button>
            <Outcome action={add} />
          </form>
        </Panel>
        <div className="min-w-0">
          <div className="mb-4 max-w-sm">
            <TextField
              dense
              label="Look up a full phone number"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Outcome action={remove} />
          <Loaded load={load}>
            {(rows) => (
              <DataTable
                label="Opt-outs"
                head={["Phone", "Calls", "Texts", "Reason", "Added", ""]}
                empty={rows.length === 0 && "No numbers found."}
              >
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="whitespace-nowrap">{row.phoneMasked}</td>
                    <td>{row.doNotCall ? "Blocked" : "Allowed"}</td>
                    <td>{row.smsOptOut ? "Blocked" : "Allowed"}</td>
                    <td>{row.reason}</td>
                    <td className="whitespace-nowrap">{shortDateTime(row.createdAt)}</td>
                    <td>
                      {user.role === "admin" && (
                        <button
                          type="button"
                          className="link"
                          disabled={remove.busy}
                          onClick={() => {
                            const ok = window.confirm(
                              `Remove ${row.phoneMasked}? We could then call and text this number again. Only do this if the person asked for it.`,
                            );
                            if (!ok) return;
                            void remove.run(async () => {
                              await adminSend(`suppressions/${row.id}`, {}, "DELETE");
                              load.reload();
                            });
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </DataTable>
            )}
          </Loaded>
        </div>
      </div>
    </>
  );
}
