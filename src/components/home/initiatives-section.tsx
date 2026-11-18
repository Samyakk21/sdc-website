import { ArrowRight } from "lucide-react";

import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { initiatives } from "@/lib/content/initiatives";

export function InitiativesSection({ limit = 6 }: { limit?: number }) {
  const visible = initiatives.slice(0, limit);
  return (
    <section className="bg-surface py-16 sm:py-20 reveal">
      <Container>
        <SectionHeader
          eyebrow="What we do"
          title="Six core verticals working together"
          description="Every initiative exists to accelerate your growth — from placements and careers to leadership and entrepreneurship."
          divider
          action={
            <Button href="/initiatives" variant="outline" size="sm">
              View all initiatives
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          }
        />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((initiative) => (
            <li key={initiative.slug} className="min-w-0">
              <Card
                as="a"
                href={initiative.href ?? `/initiatives#${initiative.slug}`}
                target={initiative.href ? "_blank" : undefined}
                rel={initiative.href ? "noopener noreferrer" : undefined}
                className="group flex h-full flex-col p-6 transition-[transform] duration-150 ease-out motion-safe:hover:-translate-y-2 hover:border-secondary"
              >
                <h3 className="text-lg font-semibold text-text">{initiative.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">{initiative.description}</p>
                <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-medium text-secondary">
                  {initiative.href ? "Visit website" : "Learn more"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Card>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
