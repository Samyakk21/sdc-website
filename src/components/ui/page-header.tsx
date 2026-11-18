import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-border bg-surface-2 py-14 sm:py-16">
      <Container>
        <div className="max-w-3xl">
          {eyebrow ? (
            <p className="text-sm font-semibold uppercase tracking-wider text-secondary">{eyebrow}</p>
          ) : null}
          <h1 className="mt-2 text-h1 font-bold leading-display tracking-display text-text sm:text-hero">
            {title}
          </h1>
          {description ? <p className="mt-4 text-lg leading-relaxed text-text-muted">{description}</p> : null}
          {children}
        </div>
      </Container>
    </section>
  );
}
