import type { Utm } from "@/lib/types";

/** Where the visitor came from. Holds only ad parameters, never anything they type. */
type Attribution = { angle?: string; utm: Utm; fbclid?: string };

const KEY = "rl_attribution";
const UTM_KEYS = ["source", "medium", "campaign", "content", "term"] as const;

/** Keeps the ad parameters for this tab, so opening another page first does not lose them. */
export function saveAttribution() {
  const params = new URLSearchParams(location.search);
  const read = (name: string, max: number) => params.get(name)?.slice(0, max) || undefined;
  const utm: Utm = {};
  for (const key of UTM_KEYS) {
    const value = read(`utm_${key}`, 200);
    if (value) utm[key] = value;
  }
  const found: Attribution = { angle: read("angle", 30), utm, fbclid: read("fbclid", 500) };
  if (!found.angle && !found.fbclid && Object.keys(utm).length === 0) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(found));
  } catch {
    // Storage is blocked. The application is sent without ad parameters.
  }
}

export function readAttribution(): Attribution {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "") as Attribution;
  } catch {
    return { utm: {} };
  }
}
