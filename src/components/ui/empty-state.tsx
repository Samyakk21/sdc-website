import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-2 px-6 py-16 text-center text-text-muted">
      {icon ? <div className="mb-4 text-secondary">{icon}</div> : null}
      <h3 className="mb-2 mt-0 text-lg font-semibold text-text">{title}</h3>
      {description ? <p className="mt-0 max-w-md text-sm">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}