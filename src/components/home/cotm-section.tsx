import { ArrowRight, Compass } from "lucide-react";

import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getEventsByTrack } from "@/lib/content/events";
import type { Track } from "@/lib/types";

export function CotMSection({ track }: { track: Track }) {
  const trackEvents = getEventsByTrack(track.slug);
  return (
    <section className="relative overflow-hidden bg-surface py-16 sm:py-20 reveal">
      <Container className="relative">
        <SectionHeader
          eyebrow="Career of the Month"
          title={track.title}
          description={track.tagline}
          divider
          action={
            <Badge tone="brand">Career of the Month</Badge>
          }
        />
        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mt-3 text-sm leading-relaxed text-text-muted">
              {trackEvents.length > 0 ? `${trackEvents.length} events · ` : ""}
              {track.timeline.length} weeks · this month's structured track
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button href={`/cotm/${track.slug}`} variant="primary" size="md">
                Explore this track
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button href="/cotm" variant="outline" size="md" className="border-border text-text hover:border-secondary hover:bg-surface-2">
                All tracks
              </Button>
            </div>
          </div>

          <Card as="div" className="p-6 ring-1 ring-inset ring-border">
            <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-secondary">
              <Compass className="h-4 w-4" aria-hidden />
              This month's journey
            </h3>
            <ol className="mt-5 space-y-4">
              {track.timeline.map((entry, index) => (
                <li key={entry.week} className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-secondary text-xs font-bold">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-text">{entry.title}</p>
                    <p className="text-xs text-text-muted">{entry.week}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </Container>
    </section>
  );
}
