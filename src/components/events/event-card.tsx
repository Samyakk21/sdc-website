import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin } from "lucide-react";

import type { SDCEvent } from "@/lib/types";
import { formatDate, formatDateShort, formatTime } from "@/lib/format";
import { eventStatusMeta } from "@/lib/event-status";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function EventCard({
  event,
  rank,
}: {
  event: SDCEvent;
  rank?: number;
}) {
  const meta = eventStatusMeta[event.status];
  const day = formatDateShort(event.date).split(" ")[0];
  const month = formatDateShort(event.date).split(" ")[1];

  return (
    <Card
      as="article"
      className="group relative flex h-full flex-col p-6 transition-[transform] duration-150 ease-out motion-safe:hover:-translate-y-2 hover:border-secondary"
    >
      {rank !== undefined ? (
        <span
          aria-hidden
          className="absolute top-6 left-6 flex h-6 w-6 items-center justify-center rounded-full bg-secondary-soft text-secondary text-[10px] font-bold"
        >
          {String(rank).padStart(2, "0")}
        </span>
      ) : null}
      <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <time
            dateTime={event.date}
            className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-secondary-soft px-2 py-2 text-center"
          >
            <span className="text-lg font-bold leading-none text-secondary">{day}</span>
            <span className="mt-1 text-xs font-medium uppercase tracking-wide text-secondary">
              {month}
            </span>
          </time>
          <div className="min-w-0">
            <h3
              className={`text-base font-semibold leading-snug break-words ${
                event.status === "cancelled"
                  ? "text-text-muted line-through decoration-1"
                  : "text-text"
              }`}
            >
              <Link href={`/events/${event.slug}`} className="after:absolute after:inset-0">
                {event.title}
              </Link>
            </h3>
            <p className="mt-1 text-sm text-text-muted break-words">{event.organizer}</p>
          </div>
        </div>
        <Badge tone={meta.tone} className="shrink-0">
          {meta.label}
        </Badge>
      </div>

      <p className="mt-4 line-clamp-2 text-sm text-text-muted break-words">{event.description}</p>

      <dl className="mt-4 space-y-1.5 text-sm text-text-muted">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Calendar className="h-4 w-4 shrink-0 text-secondary" aria-hidden />
          <span className="break-words">{formatDate(event.date)}</span>
          {event.startTime ? (
            <span className="flex items-center gap-1 break-words">
              <Clock className="ml-2 h-4 w-4 shrink-0 text-secondary" aria-hidden />
              {event.endTime
                ? `${formatTime(event.startTime)} – ${formatTime(event.endTime)}`
                : formatTime(event.startTime)}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="h-4 w-4 shrink-0 text-secondary" aria-hidden />
          <span className="break-words min-w-0">{event.location}</span>
        </div>
      </dl>

      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="text-link text-sm font-medium">
          View details
          <ArrowRight
            className="ml-1 inline h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </span>
      </div>
    </Card>
  );
}
