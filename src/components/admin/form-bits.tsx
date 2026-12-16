"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const inputCls =
  "w-full rounded-xl border border-line bg-card px-3.5 py-2 text-sm outline-none transition-colors placeholder:text-subtle hover:border-line-strong focus:border-accent";

export function FormField({
  label,
  name,
  errors,
  hint,
  children,
  className,
}: {
  label: string;
  name: string;
  errors?: Record<string, string[] | undefined>;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const err = errors?.[name]?.[0];
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={name} className="text-xs font-medium text-muted">
        {label}
      </label>
      {children}
      {err ? <p className="text-xs text-red-500">{err}</p> : hint ? <p className="text-xs text-subtle">{hint}</p> : null}
    </div>
  );
}

/** Button that runs a bound Server Action in a transition (no form needed). */
export function ActionButton({
  action,
  children,
  className,
  confirm,
  title,
}: {
  action: () => Promise<void>;
  children: React.ReactNode;
  className?: string;
  /** If set, the first click arms the button and shows this label; the second click runs the action. */
  confirm?: string;
  title?: string;
}) {
  const [pending, start] = useTransition();
  const [armed, setArmed] = useState(false);

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={pending}
      onBlur={() => setArmed(false)}
      onClick={() => {
        if (confirm && !armed) {
          setArmed(true);
          return;
        }
        setArmed(false);
        start(() => action());
      }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs text-muted transition-colors hover:border-line-strong hover:text-fg disabled:opacity-50",
        armed && "border-red-500/40 bg-red-500/10 text-red-500 hover:text-red-500",
        className,
      )}
    >
      {pending ? <Loader2 className="size-3.5 animate-spin" /> : armed ? confirm : children}
    </button>
  );
}
