import Link from "next/link";

export default function RootNotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">HTTP 404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Page not found</h1>
        <Link href="/" className="mt-6 inline-block text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
          ← Back home
        </Link>
      </div>
    </main>
  );
}
