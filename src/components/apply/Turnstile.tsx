"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export const captchaEnabled = Boolean(SITE_KEY);

let loading: Promise<void> | null = null;
function loadScript() {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("Turnstile did not load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** A token works once. Change the `key` prop to get a fresh one. */
export function Turnstile({ onToken }: { onToken: (token: string | undefined) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const notify = useRef(onToken);
  useEffect(() => {
    notify.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!SITE_KEY) return;
    let widget: string | undefined;
    let gone = false;
    loadScript()
      .then(() => {
        if (gone || !box.current || !window.turnstile) return;
        widget = window.turnstile.render(box.current, {
          sitekey: SITE_KEY,
          size: "flexible",
          callback: (token: string) => notify.current(token),
          "expired-callback": () => notify.current(undefined),
          "error-callback": () => notify.current(undefined),
        });
      })
      .catch(() => notify.current(undefined));
    return () => {
      gone = true;
      if (widget) window.turnstile?.remove(widget);
    };
  }, []);

  return SITE_KEY ? <div ref={box} className="mt-3 min-h-16" /> : null;
}
