import type { ReactNode } from "react";

type Tag = "div" | "article" | "section" | "a";

/** Shared neubrutalist card surface: hard ink edge, thick bottom/right, no soft shadow. */
export function Card({
  as = "div",
  interactive = false,
  className = "",
  children,
  ...props
}: {
  as?: Tag;
  /** Adds the hover lift and pointer cursor. Only for cards that are clickable. */
  interactive?: boolean;
  className?: string;
  children: ReactNode;
  [key: string]: unknown;
}) {
  const Element = as;
  return (
    <Element
      className={`nb-card ${interactive ? "nb-card-clickable" : ""} ${className}`}
      {...props}
    >
      {children}
    </Element>
  );
}
