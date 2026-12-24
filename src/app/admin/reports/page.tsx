"use client";

import { useState } from "react";
import { DataTable, Loaded, PageHead } from "@/components/admin/ui";
import { TextField } from "@/components/Field";
import { query, useLoad } from "@/lib/admin";
import { humanize } from "@/lib/format";
import { type AngleReport, REPORT_COLUMNS, type ReportCounts } from "@/lib/types";

/** Share of eligible applications, since rejected ones could never move on. */
function Cells({ counts }: { counts: ReportCounts }) {
  const eligible = counts.submitted - counts.rejected;
  return REPORT_COLUMNS.map((column) => (
    <td key={column} className="tabular-nums">
      {counts[column]}
      {column !== "submitted" && column !== "rejected" && eligible > 0 && (
        <span className="ml-1.5 text-sm text-ink-soft">
          {Math.round((counts[column] / eligible) * 100)}%
        </span>
      )}
    </td>
  ));
}

export default function ReportPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const load = useLoad<AngleReport>(`reports/angles${query({ from, to })}`);
  return (
    <>
      <PageHead title="Report by angle" />
      <div className="mb-5 grid max-w-md grid-cols-2 gap-3">
        <TextField
          dense
          label="Applied from"
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <TextField
          dense
          label="Applied to"
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
      </div>
      <Loaded load={load}>
        {({ rows, totals }) => (
          <DataTable
            label="Report by angle"
            head={["Angle", ...REPORT_COLUMNS.map(humanize)]}
            empty={rows.length === 0 && "No applications in these dates."}
          >
            {rows.map((row) => (
              <tr key={row.angle}>
                <td className="font-semibold">{humanize(row.angle)}</td>
                <Cells counts={row} />
              </tr>
            ))}
            <tr className="bg-paper font-semibold">
              <td>All</td>
              <Cells counts={totals} />
            </tr>
          </DataTable>
        )}
      </Loaded>
      <p className="mt-3 max-w-prose text-sm text-ink-soft">
        Each lead counts once in every stage it has reached. Percentages are of applications that
        passed screening. Duplicates, and people stopped on the form for their state or a prepaid
        card, are not saved and so are not counted.
      </p>
    </>
  );
}
