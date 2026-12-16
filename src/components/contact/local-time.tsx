"use client";

import { useEffect, useState } from "react";

export function LocalTime({ timeZone }: { timeZone: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  if (!now) return <span className="inline-block h-4 w-16 animate-pulse rounded bg-card-hover" />;
  const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", minute: "2-digit", hour12: true }).format(now);
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", hour12: false }).format(now));
  const awake = hour >= 9 && hour < 23;
  return (
    <span className="inline-flex items-center gap-2">
      {time}
      <span className={awake ? "text-accent" : "text-subtle"}>· {awake ? "usually online" : "probably asleep"}</span>
    </span>
  );
}
