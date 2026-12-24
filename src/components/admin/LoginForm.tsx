"use client";

import { useState } from "react";
import { Outcome } from "@/components/admin/ui";
import { BrandMark } from "@/components/Brand";
import { TextField } from "@/components/Field";
import { authApi, useAction } from "@/lib/admin";
import type { User } from "@/lib/types";

type Challenge = Awaited<ReturnType<typeof authApi.login>>;

export function LoginForm({ onUser }: { onUser: (user: User) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState<Challenge>();
  const action = useAction();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    void action.run(async () => {
      if (!challenge) {
        setChallenge(await authApi.login(email, password));
        setPassword("");
        return;
      }
      onUser((await authApi.mfa(challenge.mfaToken, code)).user);
    });
  }

  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-night p-5">
      <div
        aria-hidden="true"
        className="absolute top-[12dvh] bottom-0 left-1/2 -z-10 hidden w-[36rem] -translate-x-1/2 rounded-t-full bg-accent sm:block"
      />
      <form
        onSubmit={submit}
        className="grid w-full max-w-sm gap-5 rounded-card bg-white p-6 sm:p-8"
      >
        <BrandMark className="size-10" />
        <h1 className="text-2xl">{challenge ? "Enter your code" : "Sign in"}</h1>
        {!challenge ? (
          <>
            <TextField
              key="email"
              label="Email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              key="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </>
        ) : (
          <>
            {challenge.setup && (
              <div>
                <p>
                  Scan this with an authenticator app, such as Google Authenticator or 1Password.
                  You will need the app each time you sign in.
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element -- a data URL has nothing to optimise */}
                <img
                  src={challenge.setup.qrDataUrl}
                  alt="QR code for your authenticator app"
                  width={196}
                  height={196}
                  className="mx-auto my-3"
                />
                <p className="text-sm text-ink-soft">
                  Cannot scan it? Type this key into the app:{" "}
                  <span className="font-semibold break-all text-ink">{challenge.setup.secret}</span>
                </p>
              </div>
            )}
            <TextField
              key="code"
              label="6-digit code from your app"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </>
        )}
        <Outcome action={action} />
        <button type="submit" className="btn btn-primary" disabled={action.busy}>
          {challenge ? "Sign in" : "Continue"}
        </button>
        {challenge && (
          <button
            type="button"
            className="link min-h-11"
            onClick={() => {
              setChallenge(undefined);
              setCode("");
            }}
          >
            Start again
          </button>
        )}
      </form>
    </main>
  );
}
