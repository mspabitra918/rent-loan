import "server-only";
import type { PublicConfig } from "@/lib/types";

const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:4000").replace(/\/$/, "");

/**
 * Reads the public settings on the server so the first form step is in the
 * first response. Returns null if the API is slow or down; the form then
 * loads them itself in the browser.
 */
export async function getPublicConfig(): Promise<PublicConfig | null> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/public/config`, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(2000),
    });
    return response.ok ? ((await response.json()) as PublicConfig) : null;
  } catch {
    return null;
  }
}
