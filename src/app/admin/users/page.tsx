"use client";

import { useState } from "react";
import { DataTable, Loaded, Outcome, PageHead, Panel } from "@/components/admin/ui";
import { SelectField, TextField } from "@/components/Field";
import { adminSend, useAction, useLoad, useUser } from "@/lib/admin";
import { humanize, shortDateTime } from "@/lib/format";
import type { Role, StaffUser } from "@/lib/types";

const ROLES: Role[] = ["caller", "underwriter", "admin"];
const roleOptions = ROLES.map((value) => ({ value, label: humanize(value) }));
const NEW_USER = { name: "", email: "", role: "caller" as Role, password: "" };

export default function UsersPage() {
  const me = useUser();
  const load = useLoad<StaffUser[]>("users");
  const [draft, setDraft] = useState(NEW_USER);
  const [resetting, setResetting] = useState<StaffUser>();
  const [password, setPassword] = useState("");
  const add = useAction();
  const change = useAction();

  const update = (user: StaffUser, body: object, done: string) =>
    change.run(async () => {
      await adminSend(`users/${user.id}`, body, "PUT");
      load.reload();
    }, done);
  const field = (key: keyof typeof NEW_USER) => ({
    dense: true,
    required: true,
    value: draft[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setDraft((d) => ({ ...d, [key]: e.target.value })),
  });

  return (
    <>
      <PageHead title="Staff" />
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <Outcome action={change} />
          {resetting && (
            <form
              className="my-4 flex flex-wrap items-end gap-3 border border-line bg-white p-4"
              onSubmit={(e) => {
                e.preventDefault();
                void update(resetting, { password }, `Password changed for ${resetting.name}`).then(
                  (ok) => {
                    if (!ok) return;
                    setResetting(undefined);
                    setPassword("");
                  },
                );
              }}
            >
              <TextField
                dense
                required
                label={`New password for ${resetting.name}`}
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={200}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-dense" disabled={change.busy}>
                Save
              </button>
              <button
                type="button"
                className="btn btn-quiet btn-dense"
                onClick={() => {
                  setResetting(undefined);
                  setPassword("");
                }}
              >
                Cancel
              </button>
            </form>
          )}
          <Loaded load={load}>
            {(users) => (
              <DataTable label="Staff" head={["Name", "Role", "Two-factor", "Last sign-in", ""]}>
                {users.map((user) => (
                  <tr key={user.id} className={user.active ? "" : "text-ink-soft"}>
                    <td>
                      {user.name}
                      {!user.active && " (deactivated)"}
                      <span className="block text-sm text-ink-soft">{user.email}</span>
                    </td>
                    <td>
                      <select
                        aria-label={`Role of ${user.name}`}
                        className="input input-dense min-w-36"
                        value={user.role}
                        disabled={user.id === me.id || change.busy}
                        onChange={(e) => update(user, { role: e.target.value }, "Role changed")}
                      >
                        {roleOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{user.mfaEnabled ? "On" : "Set up at next sign-in"}</td>
                    <td>{shortDateTime(user.lastLoginAt) || "Never"}</td>
                    <td>
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <button type="button" className="link" onClick={() => setResetting(user)}>
                          Change password
                        </button>
                        {user.mfaEnabled && (
                          <button
                            type="button"
                            className="link"
                            disabled={change.busy}
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Reset two-factor for ${user.name}? They are signed out and set it up again at the next sign-in.`,
                                )
                              ) {
                                void update(user, { resetMfa: true }, "Two-factor reset");
                              }
                            }}
                          >
                            Reset two-factor
                          </button>
                        )}
                        {user.id !== me.id && (
                          <button
                            type="button"
                            className="link"
                            disabled={change.busy}
                            onClick={() =>
                              update(
                                user,
                                { active: !user.active },
                                user.active ? "Deactivated and signed out" : "Reactivated",
                              )
                            }
                          >
                            {user.active ? "Deactivate" : "Reactivate"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </DataTable>
            )}
          </Loaded>
        </div>
        <Panel title="Add someone" note="They set up two-factor when they first sign in.">
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void add.run(async () => {
                await adminSend("users", draft);
                setDraft(NEW_USER);
                load.reload();
              }, "Added");
            }}
          >
            <TextField {...field("name")} label="Name" maxLength={120} autoComplete="off" />
            <TextField {...field("email")} label="Email" type="email" autoComplete="off" />
            <SelectField {...field("role")} label="Role" options={roleOptions} />
            <TextField
              {...field("password")}
              label="First password"
              type="password"
              minLength={12}
              maxLength={200}
              autoComplete="new-password"
              hint="At least 12 characters."
            />
            <button type="submit" className="btn btn-primary btn-dense" disabled={add.busy}>
              Add
            </button>
            <Outcome action={add} />
          </form>
        </Panel>
      </div>
    </>
  );
}
