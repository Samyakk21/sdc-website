import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className = "",
  id,
  divider = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  id?: string;
  divider?: boolean;
}) {
  const alignment = align === "center" ? "mx-auto text-center" : "";
  const barAlignment = align === "center" ? "mx-auto" : "";
  return (
    <div className={`max-w-2xl ${alignment} ${className}`}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 id={id} className="mt-2 text-h2 font-bold leading-display tracking-display text-text">
        {title}
      </h2>
      {/* Two-tone accent bar: 48x4, half primary and half secondary. Pure CSS. */}
      <span aria-hidden className={`mt-4 flex h-1 w-12 overflow-hidden rounded-full ${barAlignment}`}>
        <span className="h-full w-1/2 bg-primary" />
        <span className="h-full w-1/2 bg-secondary" />
      </span>
      {description ? <p className="body-copy mt-3 text-sm text-text-muted">{description}</p> : null}
      {divider ? <hr className="section-divider mt-8" /> : null}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
  action,
  divider = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
  divider?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        description={description}
        align={align}
        divider={divider}
      />
      {action}
    </div>
  );
}
