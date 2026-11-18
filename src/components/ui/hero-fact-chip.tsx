import type { ReactNode } from "react";

export function HeroFactChip({
  label,
  icon,
  caption,
  className = "",
}: {
  label: string;
  icon: ReactNode;
  caption: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text shadow-card ${className}`}
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary-soft text-secondary">
        {icon}
      </span>
      <span className="font-mono font-bold">{label}</span>
      <span className="text-text-muted">{caption}</span>
    </div>
  );
}
