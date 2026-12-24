/**
 * Meta Pixel. It loads only when an ID is set and the visitor has not opted
 * out. Nothing the applicant types is ever passed to it.
 */
type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const OPT_OUT_KEY = "rl_meta_opt_out";
const OPT_OUT_EVENT = "rl:tracking-choice";

export const hasGlobalPrivacyControl = () => navigator.globalPrivacyControl === true;

export function hasOptedOut() {
  try {
    return localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    // The choice cannot be read, so do not track.
    return true;
  }
}

export const trackingAllowed = () => !hasGlobalPrivacyControl() && !hasOptedOut();

/** Returns false if the browser refused to store the choice. */
export function setOptOut(optOut: boolean) {
  try {
    if (optOut) localStorage.setItem(OPT_OUT_KEY, "1");
    else localStorage.removeItem(OPT_OUT_KEY);
  } catch {
    return false;
  }
  if (optOut) {
    window.fbq?.("consent", "revoke");
    clearMetaCookies();
  } else {
    window.fbq?.("consent", "grant");
  }
  window.dispatchEvent(new Event(OPT_OUT_EVENT));
  return true;
}

export function onTrackingChoice(listener: () => void) {
  window.addEventListener(OPT_OUT_EVENT, listener);
  // Fires when the choice is changed in another tab.
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(OPT_OUT_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

function clearMetaCookies() {
  // The pixel sets its cookies on the widest domain the browser allows.
  const parts = location.hostname.split(".");
  const domains = parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`);
  for (const name of ["_fbp", "_fbc"]) {
    for (const domain of ["", ...domains]) {
      document.cookie = `${name}=; path=/; max-age=0${domain}`;
    }
  }
}

function readCookie(name: string) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

/** Browser identifiers sent with an application so the server can match its event. */
export const metaCookies = () =>
  trackingAllowed() ? { fbp: readCookie("_fbp"), fbc: readCookie("_fbc") } : {};

function loadPixel(id: string) {
  if (window.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  // The form adds history entries for its steps. Those are not page views.
  fbq.disablePushState = true;
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  // Must come before init: stops Meta reading buttons and form fields by itself.
  fbq("set", "autoConfig", false, id);
  fbq("init", id);
}

export function trackPageView() {
  if (!PIXEL_ID || !trackingAllowed()) return;
  loadPixel(PIXEL_ID);
  window.fbq?.("track", "PageView");
}

/** Sends Lead once per event ID, for eligible applications only. */
export function trackLead(eventId: string) {
  if (!PIXEL_ID || !trackingAllowed()) return;
  const key = `rl_lead_sent:${eventId}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // Without storage the submit handler still calls this once per result.
  }
  loadPixel(PIXEL_ID);
  window.fbq?.("track", "Lead", {}, { eventID: eventId });
}
