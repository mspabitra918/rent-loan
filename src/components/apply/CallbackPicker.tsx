"use client";

import { useEffect, useState } from "react";
import { FieldError, SelectField } from "@/components/Field";
import { publicApi } from "@/lib/api";
import {
  applicantTimeZone,
  BUSINESS_TIME_ZONE,
  dayParts,
  timeOnly,
  timeZoneName,
} from "@/lib/format";
import type { CallbackSlots } from "@/lib/types";

const SLOT_MS = 30 * 60_000;
const BUSINESS_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: BUSINESS_TIME_ZONE,
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const WEEKDAYS = new Set(["Mon", "Tue", "Wed", "Thu", "Fri"]);

function businessTime(at: Date) {
  const parts = Object.fromEntries(
    BUSINESS_FORMATTER.formatToParts(at).map(({ type, value }) => [type, value]),
  );
  return {
    weekday: parts.weekday ?? "",
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

function isBusinessSlot(slot: Date) {
  const { weekday, minutes } = businessTime(slot);
  return WEEKDAYS.has(weekday) && minutes >= 9 * 60 && minutes < 21 * 60;
}

function fallbackSlots(timezone: string): CallbackSlots {
  const slots: string[] = [];
  const now = Date.now();
  const firstSlot = Math.ceil((now + 60 * 60_000) / SLOT_MS) * SLOT_MS;
  // Seven days counting today, ending at midnight so the last day is complete.
  const end = now + 7 * 86_400_000 - businessTime(new Date(now)).minutes * 60_000;
  const applicantTime = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  for (let time = firstSlot; time < end; time += SLOT_MS) {
    const slot = new Date(time);
    const applicantParts = Object.fromEntries(
      applicantTime.formatToParts(slot).map(({ type, value }) => [type, value]),
    );
    const applicantMinutes =
      Number(applicantParts.hour) * 60 + Number(applicantParts.minute);
    if (
      isBusinessSlot(slot) &&
      applicantMinutes >= 8 * 60 &&
      applicantMinutes < 21 * 60
    ) {
      slots.push(slot.toISOString());
    }
  }

  return { timezone, slots };
}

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
  const [pickedDay, setPickedDay] = useState<string>();

  useEffect(() => {
    let gone = false;
    publicApi.slots(applicantTimeZone()).then(
      (slots) => {
        if (gone) return;
        setData({ ...slots, slots: slots.slots.filter((slot) => isBusinessSlot(new Date(slot))) });
      },
      () => {
        if (gone) return;
        setData(fallbackSlots(applicantTimeZone()));
      },
    );
    return () => {
      gone = true;
    };
  }, []);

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
        <p className="mb-2 text-sm text-ink-soft">
          Business hours are Monday–Friday, 9:00 AM–9:00 PM Central Time. Times
          below are shown in {timeZoneName(zone)}.
        </p>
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
            hint={`Shown in ${timeZoneName(zone)}.`}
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
