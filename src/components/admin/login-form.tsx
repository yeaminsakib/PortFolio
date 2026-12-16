"use client";

import { useActionState, useState } from "react";
import { Loader2, LockKeyhole } from "lucide-react";
import { loginAction } from "@/actions/auth";
import type { ActionState } from "@/lib/validations";
import { inputCls } from "@/components/admin/form-bits";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(loginAction, {});
  // Controlled, so React's form reset after a failed attempt does not wipe the email.
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="glass mt-8 space-y-4 rounded-3xl p-6">
      <input type="hidden" name="next" value={next} />
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-xs font-medium text-muted">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
        />
        {state.fieldErrors?.email && <p className="text-xs text-red-500">{state.fieldErrors.email[0]}</p>}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="password" className="text-xs font-medium text-muted">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputCls} />
        {state.fieldErrors?.password && <p className="text-xs text-red-500">{state.fieldErrors.password[0]}</p>}
      </div>
      {state.error && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-fg py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}
        Sign in
      </button>
    </form>
  );
}
