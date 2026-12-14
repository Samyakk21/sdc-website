import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "action";
type Size = "sm" | "md" | "lg";

// Shared neubrutalist button classes live in globals.css so raw <button>
// submits can use the exact same language.
const variantClasses: Record<Variant, string> = {
  primary: "nb-btn nb-btn-primary",
  secondary: "nb-btn nb-btn-secondary",
  outline: "nb-btn nb-btn-outline",
  ghost: "nb-btn nb-btn-ghost",
  // Commit-style actions (Enroll, Save, Create…) bounce on hover/focus.
  action: "nb-btn nb-btn-primary nb-bounce",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-3.5 py-1.5 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  external = false,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  external?: boolean;
}) {
  const classes = `${variantClasses[variant]} ${sizeClasses[size]} ${className}`;
  // mailto:/tel: links open in the same tab — render a plain anchor.
  if (href.startsWith("mailto:") || href.startsWith("tel:")) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
