"use client";

import { useState, useSyncExternalStore } from "react";
import {
  hasGlobalPrivacyControl,
  hasOptedOut,
  onTrackingChoice,
  setOptOut,
} from "@/lib/tracking";

const read = () => (hasGlobalPrivacyControl() ? "signal" : hasOptedOut() ? "off" : "on");

/** Turns the Meta Pixel off or on for this browser. */
export function TrackingChoice() {
  const choice = useSyncExternalStore(onTrackingChoice, read, () => null);
  const [failed, setFailed] = useState(false);

  if (choice === "signal") {
    return (
      <p>
        Your browser sends a Global Privacy Control signal. We follow it, so ad tracking is off.
      </p>
    );
  }
  return (
    <div>
      <p role="status">
        {choice === "off" ? "Ad tracking is off in this browser." : "Ad tracking is on in this browser."}
      </p>
      <button
        type="button"
        className="btn btn-quiet mt-3"
        disabled={choice === null}
        onClick={() => setFailed(!setOptOut(choice === "on"))}
      >
        {choice === "off" ? "Turn ad tracking on" : "Turn ad tracking off"}
      </button>
      {failed && (
        <p role="alert">
          Your browser is blocking storage, so we cannot save a choice. Ad tracking stays off.
        </p>
      )}
    </div>
  );
}
