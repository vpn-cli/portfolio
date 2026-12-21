"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";
import type { SignInState } from "@/lib/admin-shared";

export function SignIn({ ready }: { ready: boolean }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, null);

  return (
    <form action={action} className="rec-form adm-signin" aria-labelledby="admin-signin-title">
      <div>
        <h1 id="admin-signin-title" className="adm-title">
          Song picks
        </h1>
        <p className="adm-lead">Sign in with the admin key to look after the list on the About page.</p>
      </div>

      {/* Lets a password manager file the key under a name. */}
      <input type="text" name="username" value="admin" autoComplete="username" readOnly hidden />

      <div className="rec-field">
        <label className="rec-label" htmlFor="admin-key">
          Admin key
        </label>
        <input
          id="admin-key"
          name="key"
          className="rec-input"
          type="password"
          autoComplete="current-password"
          spellCheck={false}
          required
          disabled={!ready}
          aria-describedby={ready ? undefined : "admin-off"}
        />
        {!ready && (
          <p id="admin-off" className="rec-fine">
            Sign-in is off until ADMIN_KEY is set on this server.
          </p>
        )}
      </div>

      <div className="rec-send">
        <button type="submit" className="btn-primary" disabled={pending || !ready}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </div>
      {/* The last try's error stays out of the way while the next one is checked. */}
      <p className="rec-error" role="alert">
        {!pending && state?.error}
      </p>
    </form>
  );
}
