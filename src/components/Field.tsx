"use client";

import { useId } from "react";
import type { Option } from "@/lib/types";

type Base = { label: string; hint?: React.ReactNode; error?: string; dense?: boolean; big?: boolean };

function useField({ hint, error, dense, big }: Omit<Base, "label">) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return {
    id,
    control: {
      id,
      className: `input ${dense ? "input-dense" : ""} ${big ? "input-big" : ""}`,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": describedBy || undefined,
    },
  };
}

function Frame({
  id,
  label,
  hint,
  error,
  dense,
  children,
}: Base & { id: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={`mb-1.5 block font-semibold ${dense ? "text-sm" : ""}`}>
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-soft">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function FieldError({ id, children }: { id?: string; children?: React.ReactNode }) {
  return children ? (
    <p id={id} className="mt-1.5 text-sm font-semibold text-danger">
      {children}
    </p>
  ) : null;
}

export function TextField({
  label,
  hint,
  error,
  dense,
  big,
  currency,
  ...input
}: Base & { currency?: boolean } & Omit<React.ComponentProps<"input">, "id" | "className">) {
  const { id, control } = useField({ hint, error, dense, big });
  return (
    <Frame {...{ id, label, hint, error, dense }}>
      <div className="relative">
        {currency && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-4 flex items-center text-ink-soft ${big ? "font-display text-2xl font-bold" : ""}`}
          >
            $
          </span>
        )}
        <input
          type="text"
          {...input}
          {...control}
          className={`${control.className} ${currency ? (big ? "pl-10" : "pl-8") : ""}`}
        />
      </div>
    </Frame>
  );
}

export function TextArea({
  label,
  hint,
  error,
  dense,
  ...input
}: Base & Omit<React.ComponentProps<"textarea">, "id" | "className">) {
  const { id, control } = useField({ hint, error, dense });
  return (
    <Frame {...{ id, label, hint, error, dense }}>
      <textarea rows={3} {...input} {...control} />
    </Frame>
  );
}

export function SelectField({
  label,
  hint,
  error,
  dense,
  options,
  placeholder,
  ...select
}: Base & { options: Option[]; placeholder?: string } & Omit<
    React.ComponentProps<"select">,
    "id" | "className"
  >) {
  const { id, control } = useField({ hint, error, dense });
  return (
    <Frame {...{ id, label, hint, error, dense }}>
      <select {...select} {...control}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Frame>
  );
}

export function CheckField({
  error,
  children,
  ...input
}: { error?: string; children: React.ReactNode } & Omit<
  React.ComponentProps<"input">,
  "id" | "className" | "type"
>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex gap-3 py-1">
        <input
          {...input}
          id={id}
          type="checkbox"
          className="mt-0.5 size-5 shrink-0 accent-brand"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <span className="min-w-0">{children}</span>
      </label>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}
