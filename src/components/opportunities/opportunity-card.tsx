"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowUp, CalendarDays, ExternalLink, UserRound } from "lucide-react";

import { toggleOpportunityVote } from "@/lib/opportunities/actions";
import type { Opportunity } from "@/lib/opportunity-types";
import { Card } from "@/components/ui/card";

function formatDeadline(deadline: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${deadline}T00:00:00`));
}

export function OpportunityCard({
  opportunity,
  isSignedIn,
  rank,
}: {
  opportunity: Opportunity;
  isSignedIn: boolean;
  rank?: number;
}) {
  const [hasUpvoted, setHasUpvoted] = useState(opportunity.has_upvoted);
  const [count, setCount] = useState(opportunity.upvote_count);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function handleVote() {
    setMessage("");
    startTransition(async () => {
      const result = await toggleOpportunityVote(opportunity.id);
      if (!result.ok) {
        setMessage(result.message ?? "Couldn't update your vote.");
        return;
      }
      setHasUpvoted(result.upvoted ?? false);
      setCount(result.count ?? count);
    });
  }

  return (
    <Card
      as="article"
      className="group relative flex h-full flex-col p-5 sm:p-6 transition-[transform] duration-150 ease-out motion-safe:hover:-translate-y-2 hover:border-secondary"
    >
      {rank !== undefined ? (
        <span
          aria-hidden
          className="absolute top-6 left-6 flex h-6 w-6 items-center justify-center rounded-full bg-secondary-soft text-secondary text-[10px] font-bold"
        >
          {String(rank).padStart(2, "0")}
        </span>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-2">
        {opportunity.department.map((department) => (
          <span
            key={department}
            className="inline-flex rounded-full bg-secondary-soft px-3 py-1 text-xs font-semibold text-secondary"
          >
            {department}
          </span>
        ))}
        {opportunity.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {opportunity.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex rounded-full bg-surface-2 px-2 py-0.5 text-xs text-text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
        {opportunity.deadline ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-2 px-2.5 py-1 text-xs font-medium text-text-muted transition-[border-color] duration-150 ease-out">
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden />
            Deadline {formatDeadline(opportunity.deadline)}
          </span>
        ) : null}
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-text-muted">
        {opportunity.organization}
      </p>
      <h2 className="mt-1 text-xl font-semibold leading-snug tracking-tight text-text">
        {opportunity.title}
      </h2>
      <p className="mt-3 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-text-muted">
        {opportunity.description}
      </p>

      {opportunity.is_anonymous ? (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-text-muted">
          <UserRound className="h-3.5 w-3.5" aria-hidden />
          Shared anonymously
        </p>
      ) : opportunity.contributor_name ? (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-text-muted">
          <UserRound className="h-3.5 w-3.5" aria-hidden />
          Contributed by {opportunity.contributor_name}
        </p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 mt-6">
        <div>
          {isSignedIn ? (
            <button
              type="button"
              onClick={handleVote}
              disabled={pending}
              aria-pressed={hasUpvoted}
              aria-label={`${hasUpvoted ? "Remove upvote" : "Upvote"} ${opportunity.title}; ${count} upvotes`}
              className={`inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold transition-[transform,opacity] duration-150 ease-out disabled:cursor-wait disabled:opacity-60 ${
                hasUpvoted
                  ? "border-secondary bg-secondary-soft text-secondary hover:bg-surface-2 hover:opacity-90"
                  : "text-text-muted hover:border-secondary hover:bg-surface-2 hover:text-text"
              }`}
            >
              <ArrowUp className="h-4 w-4" aria-hidden />
              {count}
            </button>
          ) : (
            <Link
              href="/login?next=/opportunities"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-text-muted transition-[transform,opacity] duration-150 ease-out hover:border-secondary hover:bg-surface-2 hover:text-text"
              aria-label={`Sign in to upvote ${opportunity.title}; ${count} upvotes`}
            >
              <ArrowUp className="h-4 w-4" aria-hidden />
              {count}
            </Link>
          )}
          {message ? <p role="alert" className="mt-2 max-w-48 text-xs text-secondary">{message}</p> : null}
        </div>

        <a
          href={opportunity.application_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-[transform,opacity] duration-150 ease-out hover:-translate-y-px hover:bg-primary-hover hover:opacity-95"
        >
          Apply now
          <ExternalLink className="h-4 w-4" aria-hidden />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </Card>
  );
}
