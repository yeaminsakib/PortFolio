import { MapPin } from "lucide-react";

/** Turns what the admin typed into an embeddable Google Maps address, or null if it cannot be embedded. */
export function mapEmbedSrc(input: string, fallbackAddress: string): string | null {
  let value = input.trim();
  const fromIframe = value.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
  if (fromIframe) value = fromIframe[1].replace(/&amp;/g, "&");
  if (/^https?:\/\//i.test(value)) {
    // Only Google's own embed addresses are accepted; anything else falls back to the address below.
    if (/^https:\/\/www\.google\.com\/maps\/embed\?/i.test(value)) return value;
    value = "";
  }
  const query = value || fallbackAddress.trim();
  return query ? `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed` : null;
}

export function MapEmbed({ src, openUrl, label }: { src: string; openUrl: string; label: string }) {
  return (
    <div className="glass overflow-hidden rounded-3xl">
      <iframe
        src={src}
        title="Map showing my location"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-64 w-full border-0 sm:h-72"
        allowFullScreen
      />
      <a href={openUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 border-t border-line px-6 py-3 text-sm text-muted transition-colors hover:bg-card-hover hover:text-fg">
        <MapPin className="size-4" aria-hidden /> {label} ↗
      </a>
    </div>
  );
}
