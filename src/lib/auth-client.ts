import { createAuthClient } from "better-auth/react";

/**
 * Browser auth client (Phase 2 server + client UI).
 *
 * NEXT_PUBLIC_API_URL points at `<server-origin>/api`; Better Auth
 * expects the server origin and appends `/api/auth` itself.
 */
const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(
  /\/+$/,
  "",
);
const origin = apiUrl.replace(/\/api$/, "");

export const API_URL = apiUrl;

export const authClient = createAuthClient({
  baseURL: origin || apiUrl,
});

export const { signIn, signUp, signOut, useSession } = authClient;
