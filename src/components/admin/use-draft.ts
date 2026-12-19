"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/admin/ui";

type Result = { ok: boolean; error?: string };
type Flags = Record<string, Record<string, boolean>>;
type Orders = Record<string, string[]>;
type Row = { id: string; sortOrder?: number };

/** Whether the server's order of these rows is not the wanted one. */
function differs(initial: Row[], wanted: string[]) {
  const ids = wanted.filter((id) => initial.some((r) => r.id === id));
  const now = [...initial].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)).filter((r) => ids.includes(r.id));
  return now.some((r, i) => r.id !== ids[i]);
}

/**
 * Holds switch and ordering changes on a list screen until the admin presses Save.
 * Returns the rows as they will look, plus what the SaveBar needs.
 */
export function useDraft<T extends Row>(initial: T[], actions: { toggle: (id: string, key: string) => Promise<Result>; reorder?: (ids: string[]) => Promise<Result> }) {
  const router = useRouter();
  const toast = useToast();
  const [flags, setFlags] = useState<Flags>({});
  const [orders, setOrders] = useState<Orders>({});
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  // When fresh rows arrive, drop only what the server now agrees with. A switch clicked while
  // a save was still on its way stays pending instead of being thrown away.
  useEffect(() => {
    setFlags((current) => {
      const next: Flags = {};
      for (const [id, values] of Object.entries(current)) {
        const row = initial.find((r) => r.id === id) as Record<string, unknown> | undefined;
        if (!row) continue;
        const left = Object.entries(values).filter(([key, value]) => Boolean(row[key]) !== value);
        if (left.length) next[id] = Object.fromEntries(left);
      }
      return next;
    });
    setOrders((current) => Object.fromEntries(Object.entries(current).filter(([, ids]) => differs(initial, ids))));
  }, [initial]);

  const rows = useMemo(() => {
    const out: T[] = initial.map((r) => ({ ...r, ...flags[r.id] }) as T);
    for (const wanted of Object.values(orders)) {
      const ids = wanted.filter((id) => out.some((r) => r.id === id));
      const places = ids.map((id) => out.findIndex((r) => r.id === id)).sort((a, b) => a - b);
      const moved = ids.map((id) => out.find((r) => r.id === id)!);
      const slots = moved.map((r) => r.sortOrder).filter((n): n is number => n !== undefined).sort((a, b) => a - b);
      const distinct = new Set(slots).size === slots.length;
      places.forEach((place, i) => {
        out[place] = slots.length ? { ...moved[i]!, sortOrder: distinct ? slots[i]! : slots[0]! + i } : moved[i]!;
      });
    }
    return out;
  }, [initial, flags, orders]);

  const changedFlags = Object.entries(flags).flatMap(([id, values]) => {
    const row = initial.find((r) => r.id === id) as Record<string, unknown> | undefined;
    return row ? Object.keys(values).filter((key) => Boolean(row[key]) !== values[key]).map((key) => [id, key] as const) : [];
  });
  const changedOrders = Object.values(orders)
    .map((wanted) => wanted.filter((id) => initial.some((r) => r.id === id)))
    .filter((ids) => differs(initial, ids));

  return {
    rows,
    dirty: changedFlags.length + changedOrders.length > 0,
    pending,
    error,
    toggle(id: string, key: string) {
      setError("");
      const shown = rows.find((r) => r.id === id) as Record<string, unknown> | undefined;
      setFlags((f) => ({ ...f, [id]: { ...f[id], [key]: !shown?.[key] } }));
    },
    reorder(ids: string[]) {
      setError("");
      const key = [...ids].sort().join();
      // Re-insert at the end so the most recent ordering is applied last.
      setOrders((o) => {
        const rest = { ...o };
        delete rest[key];
        return { ...rest, [key]: ids };
      });
    },
    /** Drops pending switch changes for a row that was just saved through its own edit dialog. */
    forget(id: string) {
      setFlags((f) => {
        const rest = { ...f };
        delete rest[id];
        return rest;
      });
    },
    discard() {
      setError("");
      setFlags({});
      setOrders({});
    },
    save() {
      start(async () => {
        const jobs = [...changedFlags.map(([id, key]) => () => actions.toggle(id, key)), ...changedOrders.map((ids) => () => actions.reorder!(ids))];
        for (const job of jobs) {
          const res = await job();
          if (!res.ok) {
            setError(res.error ?? "Could not save.");
            setFlags({});
            setOrders({});
            router.refresh();
            return;
          }
        }
        toast.success("Changes saved — the website is updated");
        router.refresh();
      });
    },
  };
}
