"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CallButton } from "@/components/admin/CallButton";
import { Badge, Loaded, Outcome, PageHead, Panel } from "@/components/admin/ui";
import { SelectField, TextArea, TextField } from "@/components/Field";
import { adminSend, useAction, useLoad, useUser } from "@/lib/admin";
import {
  duration,
  formatPhoneForAdmin,
  humanize,
  longDateTime,
  money,
  shortDateTime,
  timeOnly,
} from "@/lib/format";
import type { CallOutcome, LeadDetail } from "@/lib/types";

type Part = { lead: LeadDetail; onLead: (lead: LeadDetail) => void };

export default function LeadPage() {
  const { id } = useParams<{ id: string }>();
  const load = useLoad<LeadDetail>(`leads/${id}`);
  return (
    <>
      <Link
        href="/admin/leads"
        className="link inline-flex min-h-11 items-center"
      >
        All leads
      </Link>
      <Loaded load={load}>
        {(lead) => (
          <>
            <PageHead title={`${lead.firstName} ${lead.lastName}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-ink-soft">{lead.reference}</span>
                <Badge>{lead.status}</Badge>
                {lead.doNotCall && <Badge>Do not call</Badge>}
                {lead.smsOptOut && <Badge>No texts</Badge>}
              </div>
            </PageHead>
            <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_1fr]">
              <div className="grid min-w-0 gap-5">
                <Facts lead={lead} />
                <Notes lead={lead} onLead={load.setData} />
                <History lead={lead} />
              </div>
              <div className="grid min-w-0 gap-5">
                <Calls lead={lead} onLead={load.setData} />
                <Status lead={lead} onLead={load.setData} />
                <OptOut lead={lead} reload={load.reload} />
                <Consents lead={lead} />
              </div>
            </div>
          </>
        )}
      </Loaded>
    </>
  );
}

function Facts({ lead }: { lead: LeadDetail }) {
  const user = useUser();
  const [routing, setRouting] = useState<string>();
  const action = useAction();
  const utm = Object.entries(lead.utm ?? {}).filter(([, value]) => value);
  const rows: [string, React.ReactNode][] = [
    ["Mobile", formatPhoneForAdmin(lead.phone)],
    ["Email", lead.email],
    ["State", lead.state],
    ["Loan amount", money(lead.loanAmount)],
    ["Monthly income", money(lead.monthlyIncome)],
    ["Employment", humanize(lead.employment)],
    ["Paid", humanize(lead.payFrequency)],
    ["Account", humanize(lead.accountType)],
    [
      "Routing number",
      <span key="routing" className="flex flex-wrap items-center gap-x-3">
        <span className="tabular-nums">{routing ?? lead.routingMasked}</span>
        {!routing && user.role !== "caller" && (
          <button
            type="button"
            className="link"
            disabled={action.busy}
            onClick={() =>
              action.run(async () =>
                setRouting(
                  (
                    await adminSend<{ routingNumber: string }>(
                      `leads/${lead.id}/reveal-routing`,
                    )
                  ).routingNumber,
                ),
              )
            }
          >
            Show (this is logged)
          </button>
        )}
        <Outcome action={action} />
      </span>,
    ],
    [
      "Call choice",
      lead.callbackAt
        ? longDateTime(lead.callbackAt, lead.timezone)
        : humanize(lead.verificationChoice),
    ],
    ["Angle", humanize(lead.angle)],
    [
      "Ad parameters",
      utm.map(([key, value]) => `${key}: ${value}`).join(", ") || "None",
    ],
    ["Received", shortDateTime(lead.createdAt)],
  ];
  if (lead.rejectReason)
    rows.unshift(["Rejected for", humanize(lead.rejectReason)]);
  return (
    <Panel title="Application">
      <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-5 gap-y-2">
        {rows.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="text-ink-soft">{term}</dt>
            <dd className="min-w-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

const OUTCOMES: { value: CallOutcome; label: string }[] = [
  { value: "answered", label: "Answered" },
  { value: "no_answer", label: "No answer" },
  { value: "voicemail", label: "Voicemail" },
  { value: "wrong_number", label: "Wrong number" },
];

function Calls({ lead, onLead }: Part) {
  const [outcome, setOutcome] = useState<CallOutcome>("answered");
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");
  const action = useAction();
  return (
    <Panel
      title="Calls"
      note={`Time zone: ${lead.timezone?.replaceAll("_", " ") ?? "unknown"}. We only call from 8am to 9pm there.`}
    >
      <CallButton leadId={lead.id} />
      <form
        className="mt-5 grid gap-3 border-t border-line pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          void action.run(async () => {
            const durationSeconds =
              outcome === "answered"
                ? Number(minutes || 0) * 60 + Number(seconds || 0)
                : 0;
            onLead(
              await adminSend(`leads/${lead.id}/calls`, {
                outcome,
                durationSeconds,
              }),
            );
            setMinutes("");
            setSeconds("");
          }, "Call saved");
        }}
      >
        <SelectField
          dense
          label="Log a finished call"
          value={outcome}
          options={OUTCOMES}
          onChange={(e) => setOutcome(e.target.value as CallOutcome)}
        />
        {outcome === "answered" && (
          <div className="grid grid-cols-2 gap-3">
            <TextField
              dense
              label="Minutes"
              type="number"
              min={0}
              max={239}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
            <TextField
              dense
              label="Seconds"
              type="number"
              min={0}
              max={59}
              value={seconds}
              onChange={(e) => setSeconds(e.target.value)}
            />
          </div>
        )}
        <button
          type="submit"
          className="btn btn-quiet btn-dense justify-self-start"
          disabled={action.busy}
        >
          Save call
        </button>
        <Outcome action={action} />
      </form>
      {lead.calls.length > 0 && (
        <ul className="mt-4 divide-y divide-line border-t border-line text-sm">
          {lead.calls.map((call) => (
            <li key={call.id} className="py-2.5">
              {humanize(call.outcome)}
              {call.durationSeconds > 0 &&
                `, ${duration(call.durationSeconds)}`}{" "}
              ({humanize(call.direction).toLowerCase()})
              <span className="block text-ink-soft">
                {shortDateTime(call.startedAt)},{" "}
                {call.agent ?? "from the phone system"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Status({ lead, onLead }: Part) {
  const [picked, setPicked] = useState("");
  const [reason, setReason] = useState("");
  const action = useAction();
  // Saving a call can also change the status, so an earlier pick may no longer be allowed.
  const status = lead.allowedStatuses.includes(picked) ? picked : "";
  return (
    <Panel title="Status">
      {lead.status === "Verifying" &&
        (lead.verifiedAt ? (
          <p className="mb-4">Verified {shortDateTime(lead.verifiedAt)}.</p>
        ) : (
          <div className="mb-4">
            <button
              type="button"
              className="btn btn-primary btn-dense"
              disabled={action.busy}
              onClick={() =>
                action.run(
                  async () =>
                    onLead(await adminSend(`leads/${lead.id}/verified`)),
                  "Marked as verified",
                )
              }
            >
              Mark as verified
            </button>
            <p className="mt-1.5 text-sm text-ink-soft">
              Needed before approval. Confirm identity, income and bank details
              first.
            </p>
          </div>
        ))}
      {lead.allowedStatuses.length === 0 ? (
        <p>Your role cannot move this lead on from {lead.status}.</p>
      ) : (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void action.run(async () => {
              onLead(
                await adminSend(`leads/${lead.id}/status`, {
                  status,
                  reason: reason.trim() || undefined,
                }),
              );
              setPicked("");
              setReason("");
            }, "Status changed");
          }}
        >
          <SelectField
            dense
            required
            label="Move to"
            placeholder="Choose"
            value={status}
            options={lead.allowedStatuses.map((value) => ({
              value,
              label: value,
            }))}
            hint={
              status === "Declined"
                ? "If decline notices are switched on, the applicant is emailed now."
                : undefined
            }
            onChange={(e) => setPicked(e.target.value)}
          />
          <TextField
            dense
            label="Reason (optional)"
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-quiet btn-dense justify-self-start"
            disabled={action.busy}
          >
            Change status
          </button>
        </form>
      )}
      <div className="mt-3">
        <Outcome action={action} />
      </div>
    </Panel>
  );
}

function Notes({ lead, onLead }: Part) {
  const [body, setBody] = useState("");
  const action = useAction();
  return (
    <Panel title="Notes">
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          void action.run(async () => {
            onLead(
              await adminSend(`leads/${lead.id}/notes`, { body: body.trim() }),
            );
            setBody("");
          });
        }}
      >
        <TextArea
          label="Add a note"
          dense
          maxLength={4000}
          value={body}
          hint="Do not write Social Security or full account numbers here."
          onChange={(e) => setBody(e.target.value)}
        />
        <button
          type="submit"
          className="btn btn-quiet btn-dense justify-self-start"
          disabled={action.busy || !body.trim()}
        >
          Save note
        </button>
        <Outcome action={action} />
      </form>
      {lead.notes.length > 0 && (
        <ul className="mt-4 divide-y divide-line border-t border-line">
          {lead.notes.map((note) => (
            <li key={note.id} className="py-3">
              <p className="break-words whitespace-pre-wrap">{note.body}</p>
              <p className="text-sm text-ink-soft">
                {note.author}, {shortDateTime(note.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function History({ lead }: { lead: LeadDetail }) {
  return (
    <Panel title="Status history">
      <ul className="divide-y divide-line">
        {lead.history.map((entry) => (
          <li key={entry.id} className="py-2.5 first:pt-0">
            {entry.from ? `${entry.from} to ${entry.to}` : entry.to}
            {entry.reason && (
              <span className="block text-sm">{entry.reason}</span>
            )}
            <span className="block text-sm text-ink-soft">
              {entry.author}, {shortDateTime(entry.createdAt)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function OptOut({ lead, reload }: { lead: LeadDetail; reload: () => void }) {
  const action = useAction();
  const add = (flags: { doNotCall: boolean; smsOptOut: boolean }) =>
    action.run(async () => {
      await adminSend("suppressions", {
        phone: lead.phone,
        ...flags,
        reason: `Asked us to stop (${lead.reference})`,
      });
      reload();
    });
  return (
    <Panel
      title="Do not contact"
      note="Use this as soon as someone asks us to stop."
    >
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-danger btn-dense"
          disabled={action.busy || lead.doNotCall}
          onClick={() => add({ doNotCall: true, smsOptOut: false })}
        >
          {lead.doNotCall ? "On the do-not-call list" : "Stop calls"}
        </button>
        <button
          type="button"
          className="btn btn-danger btn-dense"
          disabled={action.busy || lead.smsOptOut}
          onClick={() => add({ doNotCall: false, smsOptOut: true })}
        >
          {lead.smsOptOut ? "Opted out of texts" : "Stop texts"}
        </button>
      </div>
      <Outcome action={action} />
    </Panel>
  );
}

function Consents({ lead }: { lead: LeadDetail }) {
  return (
    <Panel title="Consent record">
      {lead.consents.map((consent) => (
        <details key={consent.type} className="border-t border-line py-2.5">
          <summary>
            <span className="font-semibold">{humanize(consent.type)}</span>:{" "}
            {consent.granted ? "agreed" : "not given"}
          </summary>
          <div className="mt-2 text-sm">
            <p>{consent.wording}</p>
            <p className="mt-2 break-words text-ink-soft">
              {shortDateTime(consent.createdAt)} (local{" "}
              {timeOnly(consent.createdAt, lead.timezone ?? undefined)}
              ). IP {consent.ip ?? "not recorded"}. Wording {consent.version}.
              Page {consent.pageVersion}.
            </p>
          </div>
        </details>
      ))}
    </Panel>
  );
}
