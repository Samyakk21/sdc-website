import { ArrowRight, CalendarX2 } from "lucide-react";

import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { EventCard } from "@/components/events/event-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { SDCEvent } from "@/lib/types";

export function EventsSection({ events, limit = 3 }: { events: SDCEvent[]; limit?: number }) {
  const visible = events.slice(0, limit);
  return (
    <section className="bg-bg py-16 sm:py-20 reveal">
      <Container>
        <SectionHeader
          eyebrow="Events"
          title="Upcoming events"
          description="Talks, workshops, and sessions you can attend now."
          divider
          action={
            <Button href="/events" variant="outline" size="sm">
              View all events
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          }
        />
        {visible.length > 0 ? (
          <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((event, index) => (
              <li key={event.slug} className="min-w-0">
                <EventCard event={event} rank={index + 1} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-10">
            <EmptyState
              icon={<CalendarX2 className="h-8 w-8" aria-hidden />}
              title="No upcoming events"
              description="New events will appear here as soon as they're announced."
            />
          </div>
        )}
      </Container>
    </section>
  );
}

/** Matches EventsSection's frame so the hero and static sections can paint first. */
export function EventsSectionSkeleton() {
  return (
    <section className="bg-bg py-16 sm:py-20" aria-hidden>
      <Container>
        <SectionHeader
          eyebrow="Events"
          title="Upcoming events"
          description="Talks, workshops, and sessions you can attend now."
          divider
        />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[22rem] w-full rounded-2xl" />
          ))}
        </div>
      </Container>
    </section>
  );
}
