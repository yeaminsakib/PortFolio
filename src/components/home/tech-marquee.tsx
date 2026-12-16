export function TechMarquee({ items: base }: { items: string[] }) {
  if (base.length === 0) return null;
  const items = [...base, ...base];
  return (
    <div className="mask-fade-x group relative flex overflow-hidden" aria-label="Tech stack">
      <ul className="flex w-max shrink-0 animate-marquee gap-2 pr-2 group-hover:[animation-play-state:paused]">
        {items.map((t, i) => (
          <li
            key={`${t}-${i}`}
            aria-hidden={i >= base.length}
            className="whitespace-nowrap rounded-full border border-line bg-card-hover px-3.5 py-1.5 font-mono text-xs text-muted"
          >
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
