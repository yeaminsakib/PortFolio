import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="relative grid min-h-[80vh] place-items-center overflow-hidden px-6 text-center">
      <div aria-hidden className="dot-grid mask-fade-b absolute inset-0 opacity-60" />
      <div className="relative">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">HTTP 404</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight md:text-7xl">Nothing to find here.</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">No vulnerabilities either — this page simply doesn&apos;t exist.</p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/">Back home</ButtonLink>
          <ButtonLink href="/blog" variant="secondary">
            Read the blog
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
