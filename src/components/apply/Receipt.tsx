"use client";

import { useSyncExternalStore } from "react";
import { type Receipt as Data, readReceiptText } from "@/lib/application";
import { longDateTime } from "@/lib/format";

const never = () => () => {};

function message(data: Data | null) {
  switch (data?.verificationChoice) {
    case "call_now":
      return "We are calling you now, on the mobile number you gave us.";
    case "call_within_5":
      return "We will call you within 5 minutes, on the mobile number you gave us.";
    case "scheduled":
      return `We will call you on ${longDateTime(data.callbackAt, data.timezone)}.`;
    default:
      return "We will call you on the mobile number you gave us.";
  }
}

/** When we will call. Read from this tab's storage, so no detail is ever in the URL. */
export function Receipt() {
  const text = useSyncExternalStore(never, readReceiptText, () => null);
  const data = text ? (JSON.parse(text) as Data) : null;
  return (
    <>
      <p className="mt-0 font-display text-2xl leading-snug font-bold">{message(data)}</p>
      {data?.reference && <p className="mt-2">Your reference is {data.reference}.</p>}
    </>
  );
}
