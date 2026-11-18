import type { ReactNode } from "react";

type Tag = "div" | "article" | "section" | "a";

/** Shared card surface: 16px radius, hairline border, one soft shadow. */
export function Card({
  as = "div",
  className = "",
  children,
  ...props
}: {
  as?: Tag;
  className?: string;
  children: ReactNode;
  [key: string]: unknown;
}) {
  const Element = as;
  return (
    <Element className={`rounded-2xl border border-border bg-surface shadow-card ${className}`} {...props}>
      {children}
    </Element>
  );
}
