"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Briefcase, Check, GraduationCap, Loader2 } from "lucide-react";
import { HONEYPOT_FIELD } from "@/lib/validations";
import { cn } from "@/lib/utils";

type Tab = "FREELANCE" | "ACADEMIC";
type Errors = Record<string, string[] | undefined>;


const inputCls =
  "w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-subtle hover:border-line-strong focus:border-accent";

function tabsInitial(want: Tab, c: ContactFormConfig): Tab {
  if (want === "ACADEMIC" ? c.showAcademicTab : c.showFreelanceTab) return want;
  return c.showFreelanceTab ? "FREELANCE" : "ACADEMIC";
}

function Field({
  label,
  name,
  errors,
  children,
}: {
  label: string;
  name: string;
  errors: Errors;
  children: React.ReactNode;
}) {
  const err = errors[name]?.[0];
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="text-xs font-medium text-muted">
        {label}
      </label>
      {children}
      <AnimatePresence>
        {err && (
          <motion.p
            id={`${name}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-red-500"
          >
            {err}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function Select({ name, options, errors, placeholder }: { name: string; options: readonly string[]; errors: Errors; placeholder: string }) {
  return (
    <select
      id={name}
      name={name}
      defaultValue=""
      aria-invalid={!!errors[name]}
      aria-describedby={errors[name] ? `${name}-error` : undefined}
      className={cn(inputCls, "appearance-none")}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

export type ContactFormConfig = {
  showFreelanceTab: boolean;
  showAcademicTab: boolean;
  freelanceLabel: string;
  academicLabel: string;
  projectTypes: string[];
  budgets: string[];
  timelines: string[];
  successTitle: string;
  successMessage: string;
  helpText: string;
};

export function ContactForm({ initialTab = "FREELANCE", config }: { initialTab?: Tab; config: ContactFormConfig }) {
  const tabs: { value: Tab; label: string; icon: typeof Briefcase }[] = [
    ...(config.showFreelanceTab ? [{ value: "FREELANCE" as Tab, label: config.freelanceLabel, icon: Briefcase }] : []),
    ...(config.showAcademicTab ? [{ value: "ACADEMIC" as Tab, label: config.academicLabel, icon: GraduationCap }] : []),
  ];
  const [tab, setTab] = useState<Tab>(tabsInitial(initialTab, config));
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setErrors({});
    setMessage("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, inquiryType: tab }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; fieldErrors?: Errors };
      if (!res.ok) {
        setErrors(json.fieldErrors ?? {});
        setMessage(json.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setMessage("Network error — please try again or email me directly.");
      setStatus("error");
    }
  }

  return (
    <div className="glass relative overflow-hidden rounded-3xl p-6 md:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-[460px] flex-col items-center justify-center text-center"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }}
              className="grid size-16 place-items-center rounded-full bg-accent text-accent-fg"
            >
              <motion.span initial={{ opacity: 0, rotate: -30 }} animate={{ opacity: 1, rotate: 0 }} transition={{ delay: 0.25 }}>
                <Check className="size-7" strokeWidth={3} />
              </motion.span>
            </motion.span>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">{config.successTitle}</h3>
            <p className="mt-2 max-w-sm text-muted">{config.successMessage}</p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="mt-8 rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:text-fg"
            >
              Send another message
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} noValidate>
            {tabs.length > 1 && (
            <div role="tablist" aria-label="Inquiry type" className="mb-8 grid grid-cols-2 gap-1 rounded-full border border-line p-1">
              {tabs.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  onClick={() => {
                    setTab(value);
                    setErrors({});
                    setMessage("");
                  }}
                  className={cn(
                    "relative flex items-center justify-center gap-2 rounded-full px-3 py-2 text-sm transition-colors",
                    tab === value ? "text-bg" : "text-muted hover:text-fg",
                  )}
                >
                  {tab === value && <motion.span layoutId="inquiry-tab" className="absolute inset-0 -z-10 rounded-full bg-fg" />}
                  <Icon className="size-4" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>
            )}

            {/* Honeypot — hidden from humans and assistive tech */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Company website
                <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name" name="name" errors={errors}>
                <input id="name" name="name" autoComplete="name" className={inputCls} placeholder="Your full name" aria-invalid={!!errors.name} />
              </Field>
              <Field label="Email" name="email" errors={errors}>
                <input id="email" name="email" type="email" autoComplete="email" className={inputCls} placeholder="you@example.com" aria-invalid={!!errors.email} />
              </Field>

              <AnimatePresence mode="wait" initial={false}>
                {tab === "FREELANCE" ? (
                  <motion.div
                    key="freelance"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="grid gap-5 sm:col-span-2 sm:grid-cols-3"
                  >
                    <Field label="Project type" name="projectType" errors={errors}>
                      <Select name="projectType" options={config.projectTypes} errors={errors} placeholder="Select…" />
                    </Field>
                    <Field label="Budget range" name="budget" errors={errors}>
                      <Select name="budget" options={config.budgets} errors={errors} placeholder="Select…" />
                    </Field>
                    <Field label="Timeline" name="timeline" errors={errors}>
                      <Select name="timeline" options={config.timelines} errors={errors} placeholder="Select…" />
                    </Field>
                  </motion.div>
                ) : (
                  <motion.div
                    key="academic"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="grid gap-5 sm:col-span-2 sm:grid-cols-2"
                  >
                    <Field label="Institution / Organization" name="organization" errors={errors}>
                      <input id="organization" name="organization" className={inputCls} placeholder="University, lab or foundation" />
                    </Field>
                    <Field label="Subject" name="subject" errors={errors}>
                      <input id="subject" name="subject" className={inputCls} placeholder="e.g. Research assistantship" />
                    </Field>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="sm:col-span-2">
                <Field label={tab === "FREELANCE" ? "Project details" : "Message"} name="message" errors={errors}>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    className={cn(inputCls, "resize-y")}
                    placeholder={
                      tab === "FREELANCE"
                        ? "What do you need built or secured? Share links, current setup and goals."
                        : "Tell me about the program, position or collaboration."
                    }
                    aria-invalid={!!errors.message}
                  />
                </Field>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p role="status" className={cn("text-sm", status === "error" ? "text-red-500" : "text-subtle")}>
                {message || config.helpText}
              </p>
              <button
                type="submit"
                disabled={status === "loading"}
                className="group inline-flex items-center gap-2 rounded-full bg-fg px-6 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send message <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
