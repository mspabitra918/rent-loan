"use client";

import { useState } from "react";
import { DataTable, Loaded, PageHead, Pager } from "@/components/admin/ui";
import { query, useLoad } from "@/lib/admin";
import { humanize, shortDateTime } from "@/lib/format";
import type { AuditEntry } from "@/lib/types";

export default function AuditPage() {
  const [page, setPage] = useState(1);
  const load = useLoad<{ items: AuditEntry[]; total: number }>(`audit${query({ page })}`);
  return (
    <>
      <PageHead title="Access log" />
      <Loaded load={load}>
        {({ items, total }) => (
          <>
            <DataTable label="Access log" head={["When", "Who", "Did what", "To", "IP address"]}>
              {items.map((entry) => (
                <tr key={entry.id}>
                  <td className="whitespace-nowrap">{shortDateTime(entry.createdAt)}</td>
                  <td>{entry.user ?? "System"}</td>
                  <td>{humanize(entry.action.replaceAll(".", " "))}</td>
                  <td className="break-all">{entry.target}</td>
                  <td>{entry.ip}</td>
                </tr>
              ))}
            </DataTable>
            <Pager page={page} pageSize={50} total={total} onPage={setPage} />
          </>
        )}
      </Loaded>
    </>
  );
}
