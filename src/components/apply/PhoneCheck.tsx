"use client";

import { useEffect, useRef, useState } from "react";
import { captchaEnabled, Turnstile } from "@/components/apply/Turnstile";
import { TextField } from "@/components/Field";
import { errorMessage, publicApi } from "@/lib/api";
import { formatPhone } from "@/lib/format";
import { toUsPhone } from "@/lib/validation";

/** Mobile number with a one-time code. Hands back a token once the number is confirmed. */
export function PhoneCheck({
  phone,
  confirmed,
  error,
  onPhone,
  onToken,
}: {
  phone: string;
  confirmed: boolean;
  error?: string;
  onPhone: (phone: string) => void;
  onToken: (token: string) => void;
}) {
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [wait, setWait] = useState(0);
  const [captcha, setCaptcha] = useState<string>();
  const [captchaRun, setCaptchaRun] = useState(0);
  const codeBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function send() {
    const number = toUsPhone(phone);
    if (!number) return setProblem("Enter a 10-digit US mobile number");
    if (captchaEnabled && !captcha) {
      return setProblem("Wait for the check below to finish, then try again");
    }
    setBusy(true);
    setProblem(undefined);
    try {
      const result = await publicApi.sendCode(number, captcha);
      setSent(true);
      setCode("");
      setDevCode(result.devCode);
      setWait(result.resendInSeconds);
      requestAnimationFrame(() => codeBox.current?.querySelector("input")?.focus());
    } catch (e) {
      setProblem(errorMessage(e));
    } finally {
      setBusy(false);
      setCaptcha(undefined);
      setCaptchaRun((n) => n + 1);
    }
  }

  async function verify(value: string) {
    const number = toUsPhone(phone);
    if (!number || busy) return;
    if (!/^\d{6}$/.test(value)) return setProblem("Enter the 6 digits from the text");
    setBusy(true);
    setProblem(undefined);
    try {
      const { otpToken } = await publicApi.verifyCode(number, value);
      setSent(false);
      setWait(0);
      onToken(otpToken);
    } catch (e) {
      setProblem(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function change() {
    setSent(false);
    setCode("");
    setProblem(undefined);
    onToken("");
  }

  if (confirmed) {
    return (
      <div role="status" className="rounded-cell bg-brand-tint px-4 py-3">
        <p className="font-semibold">Mobile number confirmed</p>
        <p className="flex flex-wrap items-center gap-x-4">
          {formatPhone(phone)}
          <button type="button" className="link min-h-11" onClick={change}>
            Change number
          </button>
        </p>
      </div>
    );
  }

  if (sent) {
    return (
      <div ref={codeBox}>
        <TextField
          label="6-digit code"
          name="one-time-code"
          autoComplete="one-time-code"
          inputMode="numeric"
          maxLength={6}
          value={code}
          error={problem ?? error}
          hint={`We texted it to ${formatPhone(phone)}.`}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, "");
            setCode(next);
            if (next.length === 6) void verify(next);
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            void verify(code);
          }}
        />
        {devCode && (
          <p className="mt-2 rounded-cell bg-accent-tint px-3 py-2 text-sm">
            Development only, no text was sent. Code: <strong>{devCode}</strong>
          </p>
        )}
        <Turnstile key={captchaRun} onToken={setCaptcha} />
        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={() => verify(code)}
          >
            {busy ? "Checking" : "Confirm code"}
          </button>
          <button
            type="button"
            className="btn btn-quiet"
            disabled={busy || wait > 0}
            onClick={send}
          >
            {wait > 0 ? `New code in ${wait} s` : "Text a new code"}
          </button>
          <button type="button" className="link min-h-11" onClick={change}>
            Change number
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <TextField
        label="Mobile number"
        name="phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        value={phone}
        error={problem ?? error}
        hint="We text you one code to confirm it is yours. Message and data rates may apply."
        onChange={(e) => {
          setProblem(undefined);
          onPhone(e.target.value);
        }}
        onBlur={() => onPhone(formatPhone(phone))}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          void send();
        }}
      />
      <Turnstile key={captchaRun} onToken={setCaptcha} />
      <button
        type="button"
        className="btn btn-quiet mt-3 w-full"
        disabled={busy || wait > 0}
        onClick={send}
      >
        {busy ? "Sending" : wait > 0 ? `Text a code in ${wait} s` : "Text me a code"}
      </button>
    </div>
  );
}
