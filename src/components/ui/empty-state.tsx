import type { ReactNode } from "react";

const Illustration = ({ className = "" }: { className?: string }) => (
  <svg
    className={className}
    width="160"
    height="120"
    viewBox="0 0 160 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
  >
    {/* Gentle accent dots — theme-aware via currentColor */}
    <circle cx="24" cy="32" r="4" fill="currentColor" opacity="0.55" />
    <circle cx="48" cy="20" r="3" fill="currentColor" opacity="0.45" />
    <circle cx="112" cy="44" r="4" fill="currentColor" opacity="0.55" />
    <circle cx="136" cy="28" r="3" fill="currentColor" opacity="0.45" />
    <circle cx="72" cy="88" r="3" fill="currentColor" opacity="0.45" />
    <circle cx="96" cy="72" r="4" fill="currentColor" opacity="0.55" />
    {/* Simple abstract document/notice graphic */}
    <path
      d="M40 34h60a4 4 0 014 4v56a4 4 0 01-4 4H40a4 4 0 01-4-4V38a4 4 0 014-4z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      opacity="0.35"
    />
    <path
      d="M40 50h24M40 66h32M40 82h20M100 50h16M100 66h12M100 82h24"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.35"
    />
  </svg>
);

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
      {icon ? (
        <div className="mb-4 text-secondary">{icon}</div>
      ) : (
        <div className="mb-6 text-secondary">
          <Illustration className="mx-auto h-20 w-24 text-secondary opacity-70" />
        </div>
      )}
      <h3 className="mb-2 mt-0 text-lg font-semibold text-text">{title}</h3>
      {description ? <p className="mt-0 max-w-md text-sm">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
