import type {
  ApplicationPayload,
  ApplicationResult,
  CallbackSlots,
  PublicConfig,
} from "@/lib/types";

/** Public API address. Empty means this site's own /api, forwarded by Next.js. */
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    /** 0 when the request never reached the server. */
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function toApiError(response: Response) {
  const body = (await response.json().catch(() => null)) as {
    message?: string | string[];
    code?: string;
  } | null;
  const detail = Array.isArray(body?.message) ? body.message.join(". ") : body?.message;

  if (response.status === 429) {
    return new ApiError(
      "Too many tries in a short time. Please wait a few minutes and try again.",
      429,
      body?.code,
    );
  }
  if (response.status >= 500 || !detail) {
    return new ApiError(
      "Something went wrong on our side. Please try again in a moment.",
      response.status,
      body?.code,
    );
  }
  return new ApiError(detail, response.status, body?.code);
}

/** Fetch from the API, turning every failure into an ApiError. */
export async function requestRaw(path: string, init: RequestInit = {}) {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { cache: "no-store", credentials: "same-origin", ...init });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      "We could not connect. Check your internet connection and try again.",
      0,
    );
  }
  if (!response.ok) throw await toApiError(response);
  return response;
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await requestRaw(path, init);
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const jsonBody = (body: unknown, method = "POST"): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : "Something went wrong. Please try again.";

export const publicApi = {
  config: () => request<PublicConfig>("/api/public/config"),
  slots: (timezone: string) =>
    request<CallbackSlots>(
      `/api/public/callback-slots?timezone=${encodeURIComponent(timezone)}`,
    ),
  sendCode: (phone: string, captchaToken?: string) =>
    request<{ sent: true; resendInSeconds: number; devCode?: string }>(
      "/api/public/otp/send",
      jsonBody({ phone, captchaToken }),
    ),
  verifyCode: (phone: string, code: string) =>
    request<{ otpToken: string }>("/api/public/otp/verify", jsonBody({ phone, code })),
  submit: (payload: ApplicationPayload) =>
    request<ApplicationResult>("/api/public/applications", jsonBody(payload)),
};
