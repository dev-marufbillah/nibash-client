import { API_URL } from "@/lib/auth-client";

/**
 * Helper for authenticated admin API calls.
 *
 * The server's requireAuth middleware expects a Better Auth JWT bearer
 * token. We exchange the session cookie for a short-lived JWT via
 * GET /api/auth/token and cache it in memory until shortly before it
 * expires. Every admin endpoint still re-verifies the user (and role)
 * server-side on each request.
 */

interface CachedToken {
  token: string;
  expiresAt: number;
}

let cached: CachedToken | null = null;

export async function getAccessToken(): Promise<string | null> {
  if (cached && Date.now() < cached.expiresAt - 30_000) return cached.token;
  try {
    const response = await fetch(`${API_URL}/auth/token`, { credentials: "include" });
    if (!response.ok) return null;
    const data = (await response.json()) as { token?: string; expiresAt?: string };
    if (!data.token) return null;
    const expiresAt = data.expiresAt ? Date.parse(data.expiresAt) : NaN;
    cached = {
      token: data.token,
      expiresAt: Number.isFinite(expiresAt) ? expiresAt : Date.now() + 50 * 60_000,
    };
    return cached.token;
  } catch {
    return null;
  }
}

export interface AdminFetchResult<T = unknown> {
  ok: boolean;
  status: number;
  data: T | null;
}

export async function adminFetch<T = unknown>(
  path: string,
  init: RequestInit = {},
): Promise<AdminFetchResult<T>> {
  const token = await getAccessToken();
  if (!token) return { ok: false, status: 401, data: null };
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(init.headers ?? {}),
      },
    });
    let data: T | null = null;
    try {
      data = (await response.json()) as T;
    } catch {
      data = null;
    }
    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

export interface MeUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

export async function fetchMe(): Promise<MeUser | null> {
  const result = await adminFetch<{ user?: MeUser } | MeUser>("/me");
  if (!result.ok || !result.data || typeof result.data !== "object") return null;
  if ("user" in result.data) return (result.data as { user?: MeUser }).user ?? null;
  return result.data as MeUser;
}
