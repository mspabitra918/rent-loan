"use client";

import { useEffect, useState } from "react";
import { FieldError, SelectField } from "@/components/Field";
import { errorMessage, publicApi } from "@/lib/api";
import { browserTimeZone, dayParts, timeOnly } from "@/lib/format";
import type { CallbackSlots } from "@/lib/types";

/** Day cells and a time list, all in the applicant's own time zone. */
export function CallbackPicker({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (iso: string) => void;
}) {
  const [data, setData] = useState<CallbackSlots>();
  const [problem, setProblem] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [pickedDay, setPickedDay] = useState<string>();

  useEffect(() => {
    let gone = false;
    publicApi.slots(browserTimeZone()).then(
      (slots) => {
        if (gone) return;
        setData(slots);
        setProblem(undefined);
      },
      (e: unknown) => !gone && setProblem(errorMessage(e)),
    );
    return () => {
      gone = true;
    };
  }, [attempt]);

  if (problem) {
    return (
      <div role="alert" className="mt-3">
        <p>{problem}</p>
        <button
          type="button"
          className="btn btn-quiet mt-2"
          onClick={() => setAttempt((n) => n + 1)}
        >
          Load the times again
        </button>
      </div>
    );
  }
  if (!data) return <p className="mt-3 text-ink-soft">Loading times</p>;
  if (data.slots.length === 0) {
    return <p className="mt-3">There are no times free in the next 7 days. Please call us.</p>;
  }

  const zone = data.timezone;
  const days = new Map<string, { parts: ReturnType<typeof dayParts>; slots: string[] }>();
  for (const slot of data.slots) {
    const parts = dayParts(slot, zone);
    const day = days.get(parts.key);
    if (day) day.slots.push(slot);
    else days.set(parts.key, { parts, slots: [slot] });
  }
  const dayKey = value ? dayParts(value, zone).key : pickedDay;
  const day = dayKey ? days.get(dayKey) : undefined;

  return (
    <div className="mt-3">
      <fieldset>
        <legend className="mb-1.5 font-semibold">Day</legend>
        <div className="grid grid-cols-4 gap-2">
          {[...days].map(([key, { parts }]) => (
            <label
              key={key}
              className="grid min-h-16 place-content-center py-2 rounded-cell border border-line bg-white text-center leading-tight has-checked:border-brand has-checked:bg-brand has-checked:text-white has-focus-visible:z-10 has-focus-visible:outline-3 has-focus-visible:outline-ink"
            >
              <input
                type="radio"
                name="callback-day"
                className="sr-only"
                checked={key === dayKey}
                aria-label={parts.full}
                data-invalid={error && !day ? true : undefined}
                onChange={() => {
                  setPickedDay(key);
                  onChange("");
                }}
              />
              <span className="text-sm">{parts.weekday}</span>
              <span className="font-display text-xl font-bold">{parts.day}</span>
              <span className="text-xs">{parts.month}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {day ? (
        <div className="mt-4">
          <SelectField
            label="Time"
            placeholder="Choose a time"
            hint="Shown in your local time."
            value={value}
            error={error}
            options={day.slots.map((slot) => ({ value: slot, label: timeOnly(slot, zone) }))}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      ) : (
        <FieldError>{error}</FieldError>
      )}
    </div>
  );
}
