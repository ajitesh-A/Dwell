"use client";

import Link from "next/link";
import { useState } from "react";

/**
 * Accounts skeleton: the form validates locally and submits nowhere. Real
 * auth arrives with the co-founder's backend; this page only fixes the UX.
 */
export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address, like name@carrier.com.");
      return;
    }
    if (password.length < 8) {
      setError("Passwords are at least 8 characters — add more and try again.");
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-sm">
      <div className="card p-6">
        <h1 className="text-2xl font-bold">{mode === "signin" ? "Sign In" : "Create An Account"}</h1>
        <p className="muted mt-1 text-sm">
          {mode === "signin"
            ? "Access your carrier's recovery workspace."
            : "Set up your carrier's recovery workspace."}
        </p>

        {submitted ? (
          <p role="status" className="mt-4 rounded-lg border px-3 py-3 text-sm" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
            Accounts aren&apos;t wired up yet — the backend owns authentication. This
            screen is the skeleton that system will fill.
          </p>
        ) : (
          <form className="mt-4 space-y-3" onSubmit={onSubmit} noValidate>
            <div>
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                placeholder="name@carrier.com…"
                className="input mt-1"
                aria-invalid={error && error.includes("email") ? true : undefined}
              />
            </div>
            <div>
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                placeholder="8+ characters…"
                minLength={8}
                className="input mt-1"
                aria-invalid={error && error.includes("8 characters") ? true : undefined}
              />
            </div>
            {error && (
              <p role="alert" className="text-xs" style={{ color: "var(--danger)" }}>
                {error}
              </p>
            )}
            <button type="submit" className="btn btn-primary w-full justify-center">
              {mode === "signin" ? "Sign In" : "Create Account"}
            </button>
            <p className="muted text-center text-xs">
              Skeleton only — submitting sends nothing anywhere.
            </p>
          </form>
        )}
      </div>

      <p className="muted mt-4 text-center text-sm">
        {mode === "signin" ? (
          <>
            New to Dwell?{" "}
            <Link href="/signup" className="ulink">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/signin" className="ulink">
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
