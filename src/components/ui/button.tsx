import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-primary font-medium text-on-primary transition-[transform,opacity] duration-150 ease-out hover:-translate-y-px hover:bg-primary-hover hover:ring-2 hover:ring-primary-soft hover:ring-offset-2 hover:ring-offset-bg active:translate-y-0 active:opacity-90",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-full border border-secondary bg-transparent font-medium text-secondary transition-[transform,opacity] duration-150 ease-out hover:-translate-y-px hover:bg-secondary-soft active:translate-y-0 active:opacity-90",
  outline:
    "inline-flex items-center justify-center gap-2 rounded-full border border-border bg-surface font-medium text-text transition-[transform,opacity] duration-150 ease-out hover:-translate-y-px hover:border-text-muted/40 hover:bg-surface-2 active:translate-y-0 active:opacity-90",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full font-medium text-text transition-[transform,opacity] duration-150 ease-out hover:opacity-70 active:translate-y-0 active:opacity-60",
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
