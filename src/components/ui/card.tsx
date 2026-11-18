import type { ReactNode } from "react";

type Tag = "div" | "article" | "section";

/** Shared card surface: 16px radius, hairline border, one soft shadow. */
export function Card({
  as = "div",
  className = "",
  children,
}: {
  as?: Tag;
  className?: string;
  children: ReactNode;
}) {
  const Element = as;
  return (
    <Element className={`rounded-2xl border border-border bg-surface shadow-card ${className}`}>
      {children}
    </Element>
  );
}
