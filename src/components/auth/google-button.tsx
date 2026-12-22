"use client";

import { useState } from "react";
import { signIn } from "@/lib/auth-client";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.2 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5.1 3.7-8.7z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"
      />
      <path
        fill="#EA4335"
        d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.9 3.6-4.9 6.8-4.9z"
      />
    </svg>
  );
}

interface GoogleButtonProps {
  label?: string;
}

/** Starts Google OAuth via Better Auth; the server redirects back to /profile. */
export function GoogleButton({ label = "Continue with Google" }: GoogleButtonProps) {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    const origin = window.location.origin;
    await signIn.social({
      provider: "google",
      callbackURL: `${origin}/profile`,
      errorCallbackURL: `${origin}/login?error=google`,
    });
    // On success the browser navigates away to Google; if we are still
    // here, re-enable the button so the user can retry.
    setPending(false);
  }

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-3 border border-ink/25 bg-white px-6 py-3 text-[11px] font-semibold tracking-[0.24em] text-ink uppercase transition-colors hover:border-bronze disabled:cursor-wait disabled:opacity-60"
    >
      <GoogleIcon />
      {pending ? "Redirecting to Google…" : label}
    </button>
  );
}
