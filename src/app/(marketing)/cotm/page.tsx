import type { Metadata } from "next";
import { ArrowRight, UserPlus, CalendarCheck, Gauge, Trophy } from "lucide-react";

import { PageHeader } from "@/components/ui/page-header";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { TrackCard } from "@/components/cotm/track-card";
import { tracks } from "@/lib/content/tracks";
import { getEventsByTrack } from "@/lib/content/events";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Career of the Month",
  description:
    "Career of the Month is starting in January 2027. The first topic, Bioinformatics, is to be confirmed.",
  path: "/cotm",
});

const steps = [
  {
    icon: UserPlus,
    title: "Enroll",
    description: "Join the track with your IISER Bhopal account.",
  },
  {
    icon: CalendarCheck,
    title: "Participate",
    description: "Attend the track's events and work through its resources.",
  },
  {
    icon: Gauge,
    title: "Track progress",
    description: "Watch your progress grow as you join each part of the track.",
  },
  {
    icon: Trophy,
    title: "Complete",
    description: "Reach the threshold to complete the track.",
  },
];

export default function CotMPage() {
  const active = tracks.find((track) => track.status === "active");
  return (
    <>
      <PageHeader
        eyebrow="Career of the Month"
        title="One field, one month, one structured path"
        description="Each month, Career of the Month takes you deep into a career domain — through events, resources, and activities put together so you actually walk away knowing the field."
      />

      <section className="mt-8 sm:mt-10 rounded-xl border border-border bg-surface-2 p-6 sm:p-8">
        <h2 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
          Coming January 2027
        </h2>
        <p className="mt-3 text-lg text-text-muted sm:text-xl">
          Career of the Month is taking a break this semester and returns in
          January.
        </p>
        <p className="mt-2 text-sm text-text-muted">
          First topic: Bioinformatics — to be confirmed.
        </p>
      </section>

      <Container className="py-16 sm:py-20">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-xl border border-border bg-surface shadow-card p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Step {index + 1}</p>
                <span className="mt-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h2 className="mt-3 font-semibold text-text">{step.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-text-muted">{step.description}</p>
              </div>
            );
          })}
        </div>

        {active ? (
          <section className="mt-16">
            <SectionHeading
              eyebrow="Current"
              title="Active track this month"
              description="The track that's running right now."
            />
            <div className="mt-8 rounded-2xl border border-border bg-surface p-8 shadow-card sm:p-10">
              <div className="grid items-center gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <p className="text-sm uppercase tracking-wider text-secondary">This month</p>
                  <h2 className="mt-2 text-3xl font-bold text-text">{active.title}</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted">{active.tagline}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button href={`/cotm/${active.slug}`} variant="primary" size="md">
                      Enroll now
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button
                      href={`/cotm/${active.slug}`}
                      variant="outline"
                      size="md"
                      className="border border-border text-text hover:border-primary hover:bg-surface-2 hover:text-text"
                    >
                      View track details
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {tracks.length > 0 ? (
          <section className="mt-16">
            <SectionHeading eyebrow="Tracks" title="All tracks" />
            <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-2">
              {tracks.map((track) => (
                <li key={track.slug}>
                  <TrackCard track={track} eventCount={getEventsByTrack(track.slug).length} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>
    </>
  );
}