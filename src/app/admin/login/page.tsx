import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getSession()) redirect("/admin");
  return (
    <main className="relative grid min-h-screen place-items-center px-6">
      <div aria-hidden className="dot-grid mask-fade-b absolute inset-0 opacity-60" />
      <div className="relative w-full max-w-sm">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Admin</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm text-muted">Manage posts, projects and messages.</p>
        <LoginForm next={next ?? "/admin"} />
      </div>
    </main>
  );
}
