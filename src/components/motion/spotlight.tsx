"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/**
 * Dot-grid background with an ambient spotlight that follows the cursor across
 * the parent element. Only transforms CSS variables → stays on the compositor.
 */
export function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(50);
  const my = useMotionValue(35);
  const x = useSpring(mx, { stiffness: 80, damping: 20 });
  const y = useSpring(my, { stiffness: 80, damping: 20 });
  const glow = useMotionTemplate`radial-gradient(520px circle at ${x}% ${y}%, rgb(var(--accent-rgb) / 0.13), transparent 65%)`;
  const reveal = useMotionTemplate`radial-gradient(360px circle at ${x}% ${y}%, black, transparent 70%)`;

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent || reduce) return;
    const onMove = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect();
      mx.set(((e.clientX - r.left) / r.width) * 100);
      my.set(((e.clientY - r.top) / r.height) * 100);
    };
    parent.addEventListener("pointermove", onMove);
    return () => parent.removeEventListener("pointermove", onMove);
  }, [mx, my, reduce]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="dot-grid mask-fade-b absolute inset-0 opacity-60" />
      <motion.div
        className="dot-grid absolute inset-0"
        style={{
          maskImage: reveal,
          WebkitMaskImage: reveal,
          backgroundImage: "radial-gradient(rgb(var(--accent-rgb) / 0.55) 1px, transparent 1px)",
        }}
      />
      <motion.div className="absolute inset-0" style={{ background: glow }} />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
    </div>
  );
}
