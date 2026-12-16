import { Fragment } from "react";

/** Tiny inline formatter for admin-edited text: **bold** and ==accent colour==. No HTML is ever interpreted. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|==[^=]+==)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**") && p.length > 4)
          return (
            <span key={i} className="font-medium text-fg">
              {p.slice(2, -2)}
            </span>
          );
        if (p.startsWith("==") && p.endsWith("==") && p.length > 4)
          return (
            <span key={i} className="text-accent">
              {p.slice(2, -2)}
            </span>
          );
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}
