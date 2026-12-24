"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ApiError, errorMessage, jsonBody, request, requestRaw } from "@/lib/api";
import type { User } from "@/lib/types";

export const SIGNED_OUT = "rl:signed-out";

/** The API refuses any change without this header, which other websites cannot send. */
const withHeader = (init: RequestInit = {}): RequestInit => ({
  ...init,
  headers: { ...init.headers, "X-Requested-With": "rent-loan-admin" },
});

function watchSession(error: unknown): never {
  if (error instanceof ApiError && error.status === 401) window.dispatchEvent(new Event(SIGNED_OUT));
  throw error;
}

export const adminGet = <T>(path: string, signal?: AbortSignal) =>
  request<T>(`/api/admin/${path}`, { signal }).catch(watchSession);

export const adminSend = <T>(path: string, body: unknown = {}, method = "POST") =>
  request<T>(`/api/admin/${path}`, withHeader(jsonBody(body, method))).catch(watchSession);

export async function adminDownload(path: string, filename: string) {
  const response = await requestRaw(`/api/admin/${path}`).catch(watchSession);
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const authApi = {
  me: () => request<{ user: User }>("/api/auth/me"),
  login: (email: string, password: string) =>
    request<{ mfaToken: string; setup?: { qrDataUrl: string; secret: string } }>(
      "/api/auth/login",
      jsonBody({ email, password }),
    ),
  mfa: (mfaToken: string, code: string) =>
    request<{ user: User }>("/api/auth/mfa", jsonBody({ mfaToken, code })),
  logout: () => request("/api/auth/logout", withHeader(jsonBody({}))),
};

export function query(params: Record<string, string | number | undefined>) {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== "");
  return entries.length ? `?${new URLSearchParams(entries.map(([k, v]) => [k, String(v)]))}` : "";
}

/** Loads a path and reloads it when it changes. Old data stays visible during a refresh. */
export function useLoad<T>(path: string, pollMs?: number) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>({ path });
  const [run, setRun] = useState(0);

  useEffect(() => {
    const abort = new AbortController();
    const load = () =>
      adminGet<T>(path, abort.signal).then(
        (data) => !abort.signal.aborted && setState({ path, data }),
        (e: unknown) => {
          if (abort.signal.aborted) return;
          setState((s) => ({
            path,
            data: s.path === path ? s.data : undefined,
            error: errorMessage(e),
          }));
        },
      );
    void load();
    const timer = pollMs
      ? setInterval(() => document.visibilityState === "visible" && void load(), pollMs)
      : undefined;
    return () => {
      abort.abort();
      clearInterval(timer);
    };
  }, [path, run, pollMs]);

  const reload = useCallback(() => setRun((n) => n + 1), []);
  const setData = useCallback((data: T) => setState({ path, data }), [path]);
  const current = state.path === path ? state : { path };
  return { data: current.data as T | undefined, error: current.error, reload, setData };
}

/** Runs a change, tracking whether it is busy and what went wrong. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<string>();
  const run = useCallback(async (task: () => Promise<unknown>, success?: string) => {
    setBusy(true);
    setError(undefined);
    setDone(undefined);
    try {
      await task();
      setDone(success);
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, error, done, run };
}

export const UserContext = createContext<User | null>(null);
export function useUser() {
  const user = useContext(UserContext);
  if (!user) throw new Error("useUser is for signed-in admin pages only");
  return user;
}
