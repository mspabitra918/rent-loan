"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CallbackPicker } from "@/components/apply/CallbackPicker";
import { PhoneCheck } from "@/components/apply/PhoneCheck";
import { captchaEnabled, Turnstile } from "@/components/apply/Turnstile";
import {
  CheckField,
  FieldError,
  SelectField,
  TextField,
} from "@/components/Field";
import { PhoneLink } from "@/components/Phone";
import type { Angle } from "@/config/angles";
import { PAGE_VERSION } from "@/config/site";
import { ApiError, errorMessage, publicApi } from "@/lib/api";
import {
  cleanName,
  EMPTY_VALUES,
  type Errors,
  newId,
  saveReceipt,
  type Step,
  validateStep,
  type Values,
} from "@/lib/application";
import { readAttribution, saveAttribution } from "@/lib/attribution";
import { browserTimeZone, formatPhone, money } from "@/lib/format";
import { FALLBACK_PUBLIC_CONFIG } from "@/lib/fallback-public-config";
import { metaCookies, trackingAllowed, trackLead } from "@/lib/tracking";
import type {
  ApplicationResult,
  PublicConfig,
  VerificationChoice,
} from "@/lib/types";
import { parseMoney, toUsPhone } from "@/lib/validation";

const STEPS: Record<Step, string> = {
  1: "Your loan",
  2: "Your income and bank",
  3: "Your contact details",
};
const CALL_CHOICES: { value: VerificationChoice; label: string }[] = [
  { value: "call_now", label: "Call me now" },
  { value: "call_within_5", label: "Call me within 5 minutes" },
  { value: "scheduled", label: "Pick a time" },
];

/** The smallest and largest loan, with two round amounts spread between them. */
function quickAmounts({ min, max, step }: PublicConfig["loan"]) {
  const between = [1, 2].map((n) => {
    const amount = min * (max / min) ** (n / 3);
    const unit = 10 ** Math.floor(Math.log10(amount));
    const round = Math.round(amount / unit) * unit;
    return min + Math.round((round - min) / step) * step;
  });
  return [...new Set([min, ...between.filter((n) => n > min && n < max), max])];
}

export function ApplyForm({
  initialConfig,
  angle,
}: {
  initialConfig: PublicConfig | null;
  angle: Angle;
}) {
  const router = useRouter();
  const offlinePreview = initialConfig === null;
  const [config, setConfig] = useState(
    initialConfig ?? FALLBACK_PUBLIC_CONFIG,
  );
  const [step, setStep] = useState<Step>(1);
  const [values, setValues] = useState<Values>(EMPTY_VALUES);
  const [errors, setErrors] = useState<Errors>({});
  const [slotsRun, setSlotsRun] = useState(0);
  const [problem, setProblem] = useState<string>();
  // Only used when no code is texted. Otherwise PhoneCheck runs the captcha.
  const [captcha, setCaptcha] = useState<string>();
  const [captchaRun, setCaptchaRun] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [stopped, setStopped] = useState<ApplicationResult>();

  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const furthest = useRef<Step>(1);
  const openedAt = useRef(0);
  const submissionId = useRef("");

  async function refreshConfig() {
    if (offlinePreview) return;
    try {
      const next = await publicApi.config();
      applyConfig(next);
    } catch (e) {
      setProblem(errorMessage(e));
    }
  }

  function applyConfig(next: PublicConfig) {
    setConfig(next);
    setValues((v) => ({
      ...v,
      // Agreement only counts for the wording that was on screen.
      consentApplication:
        v.consentApplication &&
        config?.consents.application.version ===
          next.consents.application.version,
      consentMarketing:
        v.consentMarketing &&
        config?.consents.marketing.version === next.consents.marketing.version,
      verificationChoice: v.verificationChoice,
    }));
  }

  useEffect(() => {
    openedAt.current = performance.now();
    saveAttribution();
    // The browser's Back button moves between steps, although the URL stays the same.
    const onPopState = (event: PopStateEvent) => {
      const wanted = Number(
        (event.state as { rlStep?: number } | null)?.rlStep ?? 1,
      );
      setStep(Math.min(wanted, furthest.current) as Step);
      setErrors({});
      setProblem(undefined);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [initialConfig]);

  const shownStep = useRef<Step>(1);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    heading.current?.focus({ preventScroll: true });
    document.getElementById("apply")?.scrollIntoView();
  }, [step]);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const text = (
    key: "loanAmount" | "monthlyIncome" | "firstName" | "lastName" | "email",
  ) => ({
    name: key,
    value: values[key],
    error: errors[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      set(key, e.target.value),
  });
  const choice = (
    key: "state" | "employment" | "payFrequency" | "accountType",
  ) => ({
    name: key,
    value: values[key],
    error: errors[key],
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) =>
      set(key, e.target.value),
  });

  function openStep(next: Step) {
    furthest.current = Math.max(furthest.current, next) as Step;
    window.history.pushState({ rlStep: next }, "");
    setProblem(undefined);
    setStep(next);
    if (next === 3 && !offlinePreview) void refreshConfig();
  }

  function showErrors(found: Errors) {
    setErrors(found);
    requestAnimationFrame(() =>
      form.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]')
        ?.focus(),
    );
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!config || submitting) return;
    const found = validateStep(step, values, config);
    if (Object.keys(found).length > 0) return showErrors(found);
    setErrors({});
    if (step < 3) return openStep((step + 1) as Step);

    for (const earlier of [1, 2] as const) {
      const missed = validateStep(earlier, values, config);
      if (Object.keys(missed).length > 0) {
        openStep(earlier);
        return showErrors(missed);
      }
    }
    if (config.otpRequired === false && captchaEnabled && !captcha) {
      return setProblem(
        "Wait for the check above the button to finish, then try again",
      );
    }
    void submit(config);
  }

  async function submit(current: PublicConfig) {
    setSubmitting(true);
    setProblem(undefined);
    submissionId.current ||= newId();
    const from = readAttribution();
    try {
      const result = await publicApi.submit({
        submissionId: submissionId.current,
        loanAmount: parseMoney(values.loanAmount) ?? 0,
        state: values.state,
        monthlyIncome: parseMoney(values.monthlyIncome) ?? 0,
        employment: values.employment,
        payFrequency: values.payFrequency,
        accountType: values.accountType,
        routingNumber: values.routingNumber,
        firstName: cleanName(values.firstName),
        lastName: cleanName(values.lastName),
        email: values.email.trim(),
        phone: toUsPhone(values.phone) ?? "",
        otpToken: values.otpToken || undefined,
        captchaToken: captcha,
        verificationChoice: values.verificationChoice as VerificationChoice,
        callbackAt:
          values.verificationChoice === "scheduled"
            ? values.callbackAt
            : undefined,
        timezone: browserTimeZone(),
        consentApplication: true,
        consentApplicationVersion: current.consents.application.version,
        consentMarketing: values.consentMarketing,
        consentMarketingVersion: current.consents.marketing.version,
        angle: from.angle?.trim().toLowerCase() ?? angle,
        utm: from.utm,
        fbclid: from.fbclid,
        ...metaCookies(),
        trackingOptOut: !trackingAllowed(),
        // The headline changes with the angle, so the angle shown is part of the version.
        pageVersion: `${PAGE_VERSION}/${angle}`,
        website: values.website,
        elapsedMs: Math.round(performance.now() - openedAt.current),
      });
      if (result.outcome === "eligible" && result.eventId) {
        trackLead(result.eventId);
        saveReceipt(result);
        router.push("/thank-you");
        // Stays disabled until the next page shows.
        return;
      }
      setStopped(result);
      document.getElementById("apply")?.scrollIntoView();
    } catch (e) {
      setProblem(errorMessage(e));
      setCaptcha(undefined);
      setCaptchaRun((n) => n + 1);
      const code = e instanceof ApiError ? e.code : undefined;
      if (code === "CONSENT_OUTDATED") {
        setValues((v) => ({
          ...v,
          consentApplication: false,
          consentMarketing: false,
        }));
        void refreshConfig();
      }
      if (code === "SLOT_UNAVAILABLE") {
        set("callbackAt", "");
        setSlotsRun((n) => n + 1);
      }
      if (code === "OTP_INVALID") set("otpToken", "");
    }
    setSubmitting(false);
  }

  if (stopped) return <Stopped result={stopped} />;

  return (
    <Panel>
      <p className="flex justify-between gap-4 text-sm text-ink-soft">
        <span className="font-semibold text-ink">Step {step} of 3</span>
        {step < 3 && (
          <span>Next: {STEPS[(step + 1) as Step].toLowerCase()}</span>
        )}
      </p>
      <div aria-hidden="true" className="mt-3 grid grid-cols-3 gap-1.5">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`h-1.5 rounded-full transition-colors ${n <= step ? "bg-brand" : "bg-line"}`}
          />
        ))}
      </div>
      <h2
        id="apply-heading"
        ref={heading}
        tabIndex={-1}
        className="mt-7 text-[1.75rem]"
      >
        {STEPS[step]}
      </h2>

      {offlinePreview && (
        <p
          role="status"
          className="mt-4 rounded-cell bg-accent-tint px-4 py-3 text-sm font-semibold"
        >
          Preview mode: the application service is unavailable. You can view
          the form, but applications cannot be submitted.
        </p>
      )}
      <form
          ref={form}
          noValidate
          onSubmit={onSubmit}
          className="mt-5 grid gap-5"
        >
          {step === 1 && (
            <>
              <div>
                <TextField
                  {...text("loanAmount")}
                  label="How much do you need?"
                  big
                  currency
                  inputMode="numeric"
                  autoComplete="off"
                  hint={`${money(config.loan.min)} to ${money(config.loan.max)}, in steps of ${money(config.loan.step)}.`}
                />
                <div
                  className="mt-3 grid grid-cols-4 gap-2"
                  role="group"
                  aria-label="Common amounts"
                >
                  {quickAmounts(config.loan).map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      aria-pressed={parseMoney(values.loanAmount) === amount}
                      className="min-h-11 rounded-cell border border-line text-[0.9375rem] font-semibold tabular-nums transition-colors hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand-tint aria-pressed:text-brand"
                      onClick={() =>
                        set("loanAmount", amount.toLocaleString("en-US"))
                      }
                    >
                      {money(amount)}
                    </button>
                  ))}
                </div>
              </div>
              <SelectField
                {...choice("state")}
                label="Which state do you live in?"
                placeholder="Choose your state"
                autoComplete="address-level1"
                options={config.states.map((s) => ({
                  value: s.code,
                  label: s.name,
                }))}
              />
            </>
          )}

          {step === 2 && (
            <>
              <TextField
                {...text("monthlyIncome")}
                label="Monthly income before tax"
                currency
                inputMode="decimal"
                autoComplete="off"
              />
              <SelectField
                {...choice("employment")}
                label="How do you earn it?"
                placeholder="Choose one"
                options={config.employmentTypes}
              />
              <SelectField
                {...choice("payFrequency")}
                label="How often are you paid?"
                placeholder="Choose one"
                options={config.payFrequencies}
              />
              <SelectField
                {...choice("accountType")}
                label="Bank account type"
                placeholder="Choose one"
                options={config.accountTypes}
              />
              <TextField
                label="Routing number"
                name="routingNumber"
                inputMode="numeric"
                autoComplete="off"
                maxLength={9}
                value={values.routingNumber}
                error={errors.routingNumber}
                hint="9 digits, at the bottom left of a check or in your bank's app. We do not ask for your account number here."
                onChange={(e) =>
                  set("routingNumber", e.target.value.replace(/\D/g, ""))
                }
              />
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  {...text("firstName")}
                  label="First name"
                  autoComplete="given-name"
                />
                <TextField
                  {...text("lastName")}
                  label="Last name"
                  autoComplete="family-name"
                />
              </div>
              <TextField
                {...text("email")}
                label="Email"
                type="email"
                inputMode="email"
                autoComplete="email"
              />
              {/* {config.otpRequired === false ? (
                <TextField
                  label="Mobile number"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={values.phone}
                  error={errors.phone}
                  hint="Check it carefully. This is the number we will call."
                  onChange={(e) => set("phone", e.target.value)}
                  onBlur={() => values.phone && set("phone", formatPhone(values.phone))}
                />
              ) : (
                <PhoneCheck
                  phone={values.phone}
                  confirmed={Boolean(values.otpToken)}
                  error={errors.phone}
                  onPhone={(phone) => set("phone", phone)}
                  onToken={(token) => {
                    set("otpToken", token);
                    setErrors((e) => ({ ...e, phone: undefined }));
                  }}
                /> */}
              {/* )} */}

              <TextField
                label="Mobile number"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={values.phone}
                error={errors.phone}
                onChange={(e) => set("phone", formatPhone(e.target.value))}
              />

              <fieldset>
                <legend className="mb-1.5 font-semibold">
                  When should we call you?
                </legend>
                <div className="grid gap-2">
                  {CALL_CHOICES.map(({ value, label }) => {
                    return (
                      <label
                        key={value}
                        className="flex min-h-13 items-center gap-3 rounded-cell border border-line px-4 transition-colors has-checked:border-brand has-checked:bg-brand-tint"
                      >
                        <input
                          type="radio"
                          name="verificationChoice"
                          className="size-5 accent-brand"
                          checked={values.verificationChoice === value}
                          data-invalid={
                            errors.verificationChoice ? true : undefined
                          }
                          onChange={() => set("verificationChoice", value)}
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>
                <FieldError>{errors.verificationChoice}</FieldError>
                {values.verificationChoice === "scheduled" &&
                  (offlinePreview ? (
                    <p className="mt-3 text-sm text-ink-soft">
                      Available callback times cannot be loaded in preview
                      mode.
                    </p>
                  ) : (
                  <CallbackPicker
                    key={slotsRun}
                    value={values.callbackAt}
                    error={errors.callbackAt}
                    onChange={(iso) => set("callbackAt", iso)}
                  />
                  ))}
              </fieldset>

              <div className="grid gap-3 border-t border-line pt-4 text-sm">
                <CheckField
                  name="consentApplication"
                  checked={values.consentApplication}
                  error={errors.consentApplication}
                  onChange={(e) => set("consentApplication", e.target.checked)}
                >
                  {config.consents.application.text}
                </CheckField>
                <CheckField
                  name="consentMarketing"
                  checked={values.consentMarketing}
                  onChange={(e) => set("consentMarketing", e.target.checked)}
                >
                  {config.consents.marketing.text}
                </CheckField>
                <p className="text-ink-soft">
                  Read our{" "}
                  <PolicyLink href="/policies/privacy">
                    Privacy Policy
                  </PolicyLink>
                  ,{" "}
                  <PolicyLink href="/policies/e-sign-consent">
                    E-Sign Consent
                  </PolicyLink>
                  ,{" "}
                  <PolicyLink href="/policies/call-sms-consent">
                    Call and SMS Consent
                  </PolicyLink>{" "}
                  and{" "}
                  <PolicyLink href="/policies/terms-of-use">
                    Terms of Use
                  </PolicyLink>
                  .
                </p>
              </div>

              {/* Hidden from people. Automated spam fills it in. */}
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-px w-px overflow-hidden"
              >
                <label>
                  Leave this empty
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={(e) => set("website", e.target.value)}
                  />
                </label>
              </div>

              <p className="rounded-cell bg-accent-tint px-4 py-3 font-semibold">
                We need to speak with you before we can approve a loan. Approval
                is not guaranteed.
              </p>
            </>
          )}

          {step === 3 && config.otpRequired === false && (
            <Turnstile key={captchaRun} onToken={setCaptcha} />
          )}

          {problem && (
            <p
              role="alert"
              className="rounded-cell bg-danger-tint px-4 py-3 font-semibold"
            >
              {problem}
            </p>
          )}

          <div className="flex gap-3">
            {step > 1 && (
              <button
                type="button"
                className="btn btn-big btn-quiet"
                disabled={submitting}
                onClick={() => window.history.back()}
              >
                Back
              </button>
            )}
            <button
              type="submit"
              className="btn btn-big btn-primary flex-1"
              disabled={submitting || (step === 3 && offlinePreview)}
            >
              {step < 3
                ? "Continue"
                : submitting
                  ? "Sending"
                  : offlinePreview
                    ? "Submission unavailable"
                    : "Submit application"}
            </button>
          </div>
          {step === 1 && (
            <p className="flex gap-2.5 border-t border-line pt-5 text-sm text-ink-soft">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="mt-px size-4.5 shrink-0 fill-none stroke-brand stroke-[1.75]"
              >
                <rect x="4" y="9" width="12" height="8" rx="2" />
                <path d="M7 9V6a3 3 0 0 1 6 0v3" />
              </svg>
              We never ask for your Social Security number on this form.
            </p>
          )}
      </form>
    </Panel>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <section
      id="apply"
      aria-labelledby="apply-heading"
      className="relative overflow-hidden rounded-card bg-white p-5 text-ink shadow-[0_1.5rem_3rem_-1.25rem_rgb(10_51_41/0.45)] sm:p-8"
    >
      {children}
    </section>
  );
}

function PolicyLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener" className="link">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Shown in place of the form when screening stops the application. */
function Stopped({ result }: { result: ApplicationResult }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <Panel>
      <h2 id="apply-heading" ref={heading} tabIndex={-1} className="text-2xl">
        {result.outcome === "duplicate"
          ? "You have already applied"
          : "We cannot take this application further"}
      </h2>
      <p className="mt-3 text-lg">{result.message}</p>
      {result.reference && (
        <p className="mt-3">Your reference is {result.reference}.</p>
      )}
      <p className="mt-5 border-t border-line pt-5">
        Questions? Call us on <PhoneLink />, or see{" "}
        <PolicyLink href="/faqs#complaints">how to complain</PolicyLink>.
      </p>
    </Panel>
  );
}
