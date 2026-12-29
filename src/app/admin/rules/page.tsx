"use client";

import { useState } from "react";
import { Loaded, Outcome, PageHead, Panel } from "@/components/admin/ui";
import {
  CheckField,
  SelectField,
  TextArea,
  TextField,
} from "@/components/Field";
import { adminSend, useAction, useLoad } from "@/lib/admin";
import { shortDateTime } from "@/lib/format";
import type {
  BlockedBank,
  ConsentText,
  Settings,
  StateRule,
} from "@/lib/types";
import { isRoutingNumber } from "@/lib/validation";

export default function RulesPage() {
  const settings = useLoad<Settings>("settings");
  return (
    <>
      <PageHead title="Rules" />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <States />
        <Banks />
        <Loaded load={settings}>
          {(value) => (
            <>
              <Limits settings={value} />
              <Hours settings={value} />
              <Messages settings={value} />
              <Decline settings={value} />
            </>
          )}
        </Loaded>
        <Consents />
      </div>
    </>
  );
}

/** A form that saves part of the settings. */
function SettingsForm({
  value,
  children,
}: {
  value: () => Partial<Settings>;
  children: React.ReactNode;
}) {
  const action = useAction();
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void action.run(() => adminSend("settings", value(), "PUT"), "Saved");
      }}
    >
      {children}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="btn btn-primary btn-dense"
          disabled={action.busy}
        >
          Save
        </button>
        <Outcome action={action} />
      </div>
    </form>
  );
}

function States() {
  const load = useLoad<StateRule[]>("states");
  const action = useAction();
  return (
    <Panel
      title="States served"
      note="Tick only states where the license is confirmed. Saves at once."
    >
      <Loaded load={load}>
        {(states) => (
          <div className="columns-2 gap-4 text-[0.9375rem] sm:columns-3">
            {states.map((state) => (
              <CheckField
                key={state.code}
                checked={state.served}
                disabled={action.busy}
                onChange={(e) => {
                  const served = e.target.checked;
                  void action.run(
                    async () => {
                      await adminSend(
                        `states/${state.code}`,
                        { served },
                        "PUT",
                      );
                      load.setData(
                        states.map((s) => (s === state ? { ...s, served } : s)),
                      );
                    },
                    `${state.name} ${served ? "is now served" : "is no longer served"}`,
                  );
                }}
              >
                {state.name}
              </CheckField>
            ))}
          </div>
        )}
      </Loaded>
      <div className="mt-3">
        <Outcome action={action} />
      </div>
    </Panel>
  );
}

function Banks() {
  const load = useLoad<BlockedBank[]>("blocked-banks");
  const [editing, setEditing] = useState<string>();
  const [name, setName] = useState("");
  const [numbers, setNumbers] = useState("");
  const action = useAction();
  const list = numbers.split(/[\s,;]+/).filter(Boolean);
  const wrong = list.filter((n) => !isRoutingNumber(n));

  function reset() {
    setEditing(undefined);
    setName("");
    setNumbers("");
  }
  const change = (path: string, body: object, method: string) =>
    action.run(async () => {
      await adminSend(path, body, method);
      load.reload();
    });

  return (
    <Panel
      title="Blocked banks and apps"
      note="Applications are matched on the routing number. A bank without any routing numbers blocks nothing. Some apps share a partner bank's number, so blocking it also blocks that bank's own customers."
    >
      <Loaded load={load}>
        {(banks) => (
          <ul className="mb-5 divide-y divide-line border-y border-line">
            {banks.length === 0 && (
              <li className="py-3">No banks are blocked yet.</li>
            )}
            {banks.map((bank) => (
              <li key={bank.id} className="py-3">
                <p className="font-semibold">
                  {bank.name}
                  {!bank.active && " (paused)"}
                </p>
                <p className="text-sm break-words text-ink-soft tabular-nums">
                  {bank.routingNumbers.join(", ") ||
                    "No routing numbers, so nothing is blocked"}
                </p>
                <div className="mt-1 flex gap-4 text-sm">
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      setEditing(bank.id);
                      setName(bank.name);
                      setNumbers(bank.routingNumbers.join("\n"));
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="link"
                    disabled={action.busy}
                    onClick={() =>
                      change(
                        `blocked-banks/${bank.id}`,
                        { active: !bank.active },
                        "PUT",
                      )
                    }
                  >
                    {bank.active ? "Pause" : "Block again"}
                  </button>
                  <button
                    type="button"
                    className="link"
                    disabled={action.busy}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete ${bank.name} from the blocked list?`,
                        )
                      ) {
                        void change(`blocked-banks/${bank.id}`, {}, "DELETE");
                        if (editing === bank.id) reset();
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Loaded>
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (wrong.length > 0) return;
          const body = { name: name.trim(), routingNumbers: list };
          void (
            editing
              ? change(`blocked-banks/${editing}`, body, "PUT")
              : change("blocked-banks", body, "POST")
          ).then((ok) => ok && reset());
        }}
      >
        <TextField
          dense
          required
          label={editing ? "Edit bank or app" : "Add a bank or app"}
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextArea
          dense
          required
          label="Routing numbers, one on each line"
          value={numbers}
          error={
            wrong.length > 0
              ? `Not a valid routing number: ${wrong.join(", ")}`
              : undefined
          }
          onChange={(e) => setNumbers(e.target.value)}
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="btn btn-primary btn-dense"
            disabled={action.busy}
          >
            {editing ? "Save" : "Block"}
          </button>
          {editing && (
            <button
              type="button"
              className="btn btn-quiet btn-dense"
              onClick={reset}
            >
              Cancel
            </button>
          )}
          <Outcome action={action} />
        </div>
      </form>
    </Panel>
  );
}

function Limits({ settings }: { settings: Settings }) {
  const [form, setForm] = useState({
    duplicateWindowDays: String(settings.duplicateWindowDays),
    loanMin: String(settings.loanMin),
    loanMax: String(settings.loanMax),
    loanStep: String(settings.loanStep),
    retentionDays: String(settings.retentionDays ?? ""),
  });
  const field = (key: keyof typeof form) => ({
    dense: true,
    type: "number",
    required: true,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });
  return (
    <Panel title="Limits">
      <SettingsForm
        value={() => ({
          duplicateWindowDays: Number(form.duplicateWindowDays),
          loanMin: Number(form.loanMin),
          loanMax: Number(form.loanMax),
          loanStep: Number(form.loanStep),
          retentionDays: form.retentionDays ? Number(form.retentionDays) : null,
        })}
      >
        <TextField
          {...field("duplicateWindowDays")}
          label="Block duplicates for (days)"
          min={30}
          max={60}
          hint="Same phone or email. From 30 to 60 days."
        />
        <div className="grid grid-cols-3 gap-3">
          <TextField {...field("loanMin")} label="Smallest loan ($)" min={1} />
          <TextField {...field("loanMax")} label="Largest loan ($)" min={1} />
          <TextField {...field("loanStep")} label="Steps of ($)" min={1} />
        </div>
        <TextField
          {...field("retentionDays")}
          required={false}
          label="Delete closed leads after (days)"
          min={30}
          max={10000}
          hint="Set by legal. Empty means nothing is deleted. Approved, funded and defaulted loans are always kept."
        />
      </SettingsForm>
    </Panel>
  );
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ZONES = [
  { value: "America/New_York", label: "Eastern" },
  { value: "America/Chicago", label: "Central" },
  { value: "America/Denver", label: "Mountain" },
  { value: "America/Phoenix", label: "Arizona" },
  { value: "America/Los_Angeles", label: "Pacific" },
  { value: "America/Anchorage", label: "Alaska" },
  { value: "Pacific/Honolulu", label: "Hawaii" },
];

function Hours({ settings }: { settings: Settings }) {
  const [hours, setHours] = useState(settings.callingHours);
  const zones = ZONES.some((z) => z.value === hours.timezone)
    ? ZONES
    : [...ZONES, { value: hours.timezone, label: hours.timezone }];
  return (
    <Panel
      title="Calling hours"
      note="Callback times are offered inside these hours, and never before 8am or after 9pm where the applicant is."
    >
      <SettingsForm value={() => ({ callingHours: hours })}>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Days</legend>
          <div className="flex flex-wrap gap-x-4">
            {DAYS.map((day, index) => (
              <CheckField
                key={day}
                checked={hours.days.includes(index)}
                onChange={(e) =>
                  setHours((h) => ({
                    ...h,
                    days: e.target.checked
                      ? [...h.days, index].sort()
                      : h.days.filter((d) => d !== index),
                  }))
                }
              >
                {day}
              </CheckField>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField
            dense
            required
            label="From"
            type="time"
            value={hours.start}
            onChange={(e) => setHours((h) => ({ ...h, start: e.target.value }))}
          />
          <TextField
            dense
            required
            label="To"
            type="time"
            value={hours.end}
            onChange={(e) => setHours((h) => ({ ...h, end: e.target.value }))}
          />
          <SelectField
            dense
            label="Time zone"
            value={hours.timezone}
            options={zones}
            onChange={(e) =>
              setHours((h) => ({ ...h, timezone: e.target.value }))
            }
          />
        </div>
      </SettingsForm>
    </Panel>
  );
}

const MESSAGES = [
  ["bank", "Online or blocked bank"],
  ["prepaid", "Prepaid card"],
  ["duplicate", "Duplicate application"],
] as const;

function Messages({ settings }: { settings: Settings }) {
  const [messages, setMessages] = useState(settings.rejectionMessages);
  return (
    <Panel
      title="Messages to rejected applicants"
      note="In the duplicate message, {{days}} is filled in with the number of days duplicates are blocked for."
    >
      <SettingsForm value={() => ({ rejectionMessages: messages })}>
        {MESSAGES.map(([key, label]) => (
          <TextArea
            key={key}
            dense
            required
            label={label}
            maxLength={1000}
            value={messages[key]}
            onChange={(e) =>
              setMessages((m) => ({ ...m, [key]: e.target.value }))
            }
          />
        ))}
      </SettingsForm>
    </Panel>
  );
}

function Decline({ settings }: { settings: Settings }) {
  const [notice, setNotice] = useState(settings.declineNotice);
  return (
    <Panel
      title="Decline notice email"
      note="Sent when screening rejects an application or an underwriter declines it, in place of the general status email. {{firstName}} and {{reference}} are filled in for you."
    >
      <SettingsForm value={() => ({ declineNotice: notice })}>
        <TextField
          dense
          required
          label="Subject"
          maxLength={200}
          value={notice.subject}
          onChange={(e) =>
            setNotice((n) => ({ ...n, subject: e.target.value }))
          }
        />
        <TextArea
          dense
          required
          rows={7}
          label="Message"
          maxLength={10000}
          value={notice.body}
          onChange={(e) => setNotice((n) => ({ ...n, body: e.target.value }))}
        />
        <CheckField
          checked={notice.enabled}
          onChange={(e) =>
            setNotice((n) => ({ ...n, enabled: e.target.checked }))
          }
        >
          Send decline notices
        </CheckField>
      </SettingsForm>
    </Panel>
  );
}

function Consents() {
  const load = useLoad<ConsentText[]>("consent-texts");
  return (
    <Panel
      title="Consent wording"
      note="Publishing makes a new version, shown on the form at once. Earlier applications keep the wording they agreed to."
    >
      <Loaded load={load}>
        {(texts) => (
          <div className="grid gap-6">
            {texts.map((text) => (
              <Consent key={text.key} text={text} />
            ))}
          </div>
        )}
      </Loaded>
    </Panel>
  );
}

function Consent({ text }: { text: ConsentText }) {
  const [live, setLive] = useState(text);
  const [body, setBody] = useState(text.body);
  const action = useAction();
  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        void action.run(
          async () =>
            setLive(
              await adminSend(`consent-texts/${text.key}`, { body }, "PUT"),
            ),
          "Published",
        );
      }}
    >
      <TextArea
        dense
        required
        rows={6}
        minLength={20}
        maxLength={50000}
        label={
          text.key === "application"
            ? "Calls and texts about the application"
            : "Marketing"
        }
        hint={`Live since ${shortDateTime(live.createdAt)}. Version ${live.version}.`}
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="btn btn-primary btn-dense"
          disabled={action.busy || body.trim() === live.body}
        >
          Publish new wording
        </button>
        <Outcome action={action} />
      </div>
    </form>
  );
}
