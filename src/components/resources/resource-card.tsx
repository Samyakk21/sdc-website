import { FileText, Video, Globe, Map as MapIcon, BookOpen, GraduationCap, Link as LinkIcon, File } from "lucide-react";

import type { Resource, ResourceType } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const resourceIcons: Record<ResourceType, React.ComponentType<{ className?: string }>> = {
  pdf: FileText,
  article: FileText,
  video: Video,
  website: Globe,
  roadmap: MapIcon,
  book: BookOpen,
  tutorial: GraduationCap,
  link: LinkIcon,
};

export function ResourceCard({
  resource,
  showMeta = true,
  rank,
}: {
  resource: Resource;
  showMeta?: boolean;
  rank?: number;
}) {
  const Icon = resourceIcons[resource.type] ?? File;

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
      <div className="flex items-start justify-between gap-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary-soft text-secondary">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <Badge tone="brand">{resource.type}</Badge>
      </div>
      <h3 className="mt-4 text-base font-semibold leading-snug text-text">{resource.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-text-muted">{resource.description}</p>
      {showMeta ? (
        <div className="mt-auto flex items-center justify-between pt-5 text-xs text-text-muted">
          <span>{resource.author ?? "SDC"}</span>
          <time dateTime={resource.dateAdded}>{formatDate(resource.dateAdded)}</time>
        </div>
      ) : null}
    </Card>
  );
}
