"use client";

import { adminSend, useAction } from "@/lib/admin";
import { formatPhoneForAdmin } from "@/lib/format";
import type { CallCheck } from "@/lib/types";
import { useState } from "react";

/** Checks the do-not-call list and local time first, and only then opens the dialer. */
export function CallButton({
  leadId,
  onCall,
}: {
  leadId: string;
  onCall?: () => void;
}) {
  const { busy, error, run } = useAction();
  const [check, setCheck] = useState<CallCheck>();
  return (
    <div>
      <button
        type="button"
        className="btn btn-primary btn-dense whitespace-nowrap"
        disabled={busy}
        onClick={() =>
          run(async () => {
            const result = await adminSend<CallCheck>(
              `leads/${leadId}/call-check`,
            );
            setCheck(result);
            if (!result.allowed || !result.telHref) return;
            window.location.href = result.telHref;
            onCall?.();
          })
        }
      >
        {busy ? "Checking" : "Call"}
      </button>
      <p role="status" className="mt-1 max-w-60 text-sm empty:hidden">
        {error ? (
          <span className="font-semibold text-danger">{error}</span>
        ) : check?.allowed && check.phone ? (
          <a className="link" href={check.telHref}>
            {formatPhoneForAdmin(check.phone)}
          </a>
        ) : check ? (
          <span className="font-semibold text-danger">
            Do not call. {check.reason}
          </span>
        ) : null}
      </p>
    </div>
  );
}
