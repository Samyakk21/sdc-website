import type { ReactNode } from "react";
import { CalendarDays, CircleCheck, CircleX, Clock } from "lucide-react";

const tones = {
  // Semantic tones — status badges always carry an icon; brand/category
  // badges stay soft-tint and text-only.
  brand: "bg-primary-soft text-primary-text ring-primary/20",
  open: "bg-status-open-soft text-status-open ring-status-open/20",
  closing: "bg-status-closing-soft text-status-closing ring-status-closing/20",
  concluded: "bg-status-concluded-soft text-status-concluded ring-status-concluded/20",
  cancelled: "border border-dashed border-status-cancelled text-status-cancelled",
} as const;

const statusIcons = {
  open: CircleCheck,
  closing: Clock,
  concluded: CalendarDays,
  cancelled: CircleX,
} as const;

type Tone = keyof typeof tones;

export function Badge({
  tone = "brand",
  children,
  className = "",
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  const Icon = tone in statusIcons ? statusIcons[tone as keyof typeof statusIcons] : null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium leading-5 ring-1 ring-inset ring-transparent ${tones[tone]} ${className}`}
    >
      {Icon ? <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden /> : null}
      {children}
    </span>
  );
}
