import Link from "next/link";
import { ArrowRight, Megaphone, Pin } from "lucide-react";

import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format";
import type { Announcement } from "@/lib/types";

export function AnnouncementsSection({
  announcements,
  limit = 2,
}: {
  announcements: Announcement[];
  limit?: number;
}) {
  const visible = announcements.slice(0, limit);
  return (
    <section className="bg-surface py-16 sm:py-20 reveal">
      <Container>
        <SectionHeader
          eyebrow="Announcements"
          title="Latest updates"
          description="Important news and notices from the SDC team."
          divider
          action={
            <Link
              href="/events#announcements"
              className="inline-flex items-center gap-1 text-sm font-medium text-secondary hover:text-primary-text"
            >
              View all announcements <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          }
        />
        {visible.length > 0 ? (
          <ul className="mt-8 space-y-4">
            {visible.map((announcement, index) => (
              <li key={announcement.title} className="min-w-0">
                <Card
                  as="a"
                  href="/events#announcements"
                  className="group flex h-full flex-col p-6 transition-[transform] duration-150 ease-out motion-safe:hover:-translate-y-2 hover:border-secondary"
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    {announcement.pinned ? (
                      <Badge tone="brand" className="shrink-0">
                        <Pin className="h-3 w-3" aria-hidden />
                        Pinned
                      </Badge>
                    ) : null}
                    <time className="text-xs text-text-muted shrink-0" dateTime={announcement.date}>
                      {formatDate(announcement.date)}
                    </time>
                  </div>
                  <span className="mt-2 flex h-6 w-6 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-secondary">
                    {index + 1}
                  </span>
                  <h3 className="mt-2 font-semibold text-text break-words">{announcement.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-muted break-words">{announcement.body}</p>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8">
            <EmptyState
              icon={<Megaphone className="h-8 w-8" aria-hidden />}
              title="No announcements yet"
              description="SDC announcements will appear here."
            />
          </div>
        )}
      </Container>
    </section>
  );
}
