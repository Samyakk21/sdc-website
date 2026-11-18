import Link from "next/link";
import { ArrowRight, Compass, HandHeart, CalendarCheck } from "lucide-react";

import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-heading";
import { Card } from "@/components/ui/card";
import { aboutStatement, aboutHighlights } from "@/lib/content/initiatives";

const highlightIcons = [HandHeart, Compass, CalendarCheck];

export function AboutSection() {
  return (
    <section className="bg-bg py-16 sm:py-20 reveal">
      <Container>
        <SectionHeader
          eyebrow="About"
          title="Who we are"
          description="The Student Development Council accelerates student growth at IISER Bhopal — placements, careers, leadership, and entrepreneurship."
          divider
          action={
            <Link
              href="/about"
              className="inline-flex items-center gap-1 text-sm font-medium text-secondary hover:text-primary-text"
            >
              More about SDC <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          }
        />
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-h2 font-bold leading-display tracking-display text-text">
              Who we are
            </h2>
            <p className="mt-4 body-copy">{aboutStatement}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {aboutHighlights.map((highlight, index) => {
              const Icon = highlightIcons[index];
              return (
                <li key={highlight.title} className="min-w-0">
                  <Card
                    as="a"
                    href="/about"
                    className="group flex h-full flex-col p-6 transition-[transform] duration-150 ease-out motion-safe:hover:-translate-y-2 hover:border-secondary"
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary-soft text-secondary shrink-0"
                    >
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="mt-4 flex h-6 w-6 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-secondary">
                      {index + 1}
                    </span>
                    <h3 className="mt-4 font-semibold text-text">{highlight.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-text-muted">{highlight.description}</p>
                  </Card>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
