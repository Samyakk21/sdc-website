import Link from "next/link";
import { ArrowRight, CalendarRange } from "lucide-react";

import type { Track } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

const trackStatusTone = {
  planned: "brand",
  active: "open",
  completed: "concluded",
} as const;

export function TrackCard({ track, eventCount }: { track: Track; eventCount: number }) {
  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-border bg-surface shadow-card p-6 motion-safe:hover:-translate-y-2 motion-safe:hover:border-secondary transition-[transform,border-color] duration-150 ease-out">
      <div className="flex items-center justify-between gap-4">
        <Badge tone={trackStatusTone[track.status]}>
          {track.status === "active" ? "Current Track" : "Past Track"}
        </Badge>
      </div>
      <h3 className="mt-4 text-xl font-bold text-text">
        <Link href={`/cotm/${track.slug}`} className="after:absolute after:inset-0">
          {track.title}
        </Link>
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">{track.tagline}</p>
      <div className="mt-4 flex items-center gap-2 text-sm text-text-muted">
        <CalendarRange className="h-4 w-4 text-secondary" aria-hidden />
        <span>
          {eventCount > 0 ? `${eventCount} events across ` : ""}
          {track.timeline.length} weeks
        </span>
      </div>
      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="text-sm font-medium text-secondary">
          Explore track
          <ArrowRight className="ml-1 inline h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </article>
  );
}
