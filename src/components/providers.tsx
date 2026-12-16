"use client";

import { ThemeProvider } from "next-themes";
import { MotionConfig } from "framer-motion";

export function Providers({ children, defaultTheme = "dark" }: { children: React.ReactNode; defaultTheme?: "dark" | "light" | "system" }) {
  return (
    <ThemeProvider attribute="class" defaultTheme={defaultTheme} enableSystem={defaultTheme === "system"} disableTransitionOnChange>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 260, damping: 30 }}>
        {children}
      </MotionConfig>
    </ThemeProvider>
  );
}
