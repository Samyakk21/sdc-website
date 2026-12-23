"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Plus, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";
import { departments, type Opportunity } from "@/lib/opportunity-types";
import type { OpportunityBoardStatus } from "@/lib/opportunities-repo";

type OpportunityTypeKey =
  | "research"
  | "internship"
  | "hackathon"
  | "fellowship"
  | "scholarship"
  | "competition"
  | "project"
  | "workshop";

type DeadlineBucket = "closing_3d" | "this_week" | "this_month" | "rolling";
type PostedBucket = "today" | "this_week" | "this_month" | "this_year";
type FeatureKey =
  | "hide_expired"
  | "closing_soon"
  | "open_to_all"
  | "paid"
  | "remote"
  | "on_campus"
  | "beginner";
type SortMode = "relevance" | "popular" | "deadline" | "newest";

interface OpportunityFilters {
  type: OpportunityTypeKey | null;
  deadline: DeadlineBucket | null;
  posted: PostedBucket | null;
  features: FeatureKey[];
  departments: string[];
  tags: string[];
  sort: SortMode;
}

const DEFAULT_FILTERS: OpportunityFilters = {
  type: null,
  deadline: null,
  posted: null,
  features: [],
  departments: [],
  tags: [],
  sort: "relevance",
};

const TYPE_OPTIONS: { value: OpportunityTypeKey; label: string }[] = [
  { value: "research", label: "Research" },
  { value: "internship", label: "Internship" },
  { value: "hackathon", label: "Hackathon" },
  { value: "fellowship", label: "Fellowship" },
  { value: "scholarship", label: "Scholarship" },
  { value: "competition", label: "Competition" },
  { value: "project", label: "Project" },
  { value: "workshop", label: "Workshop" },
];

const DEADLINE_OPTIONS: { value: DeadlineBucket; label: string }[] = [
  { value: "closing_3d", label: "Closing in 3 days" },
  { value: "this_week", label: "This week" },
  { value: "this_month", label: "This month" },
  { value: "rolling", label: "Rolling / No deadline" },
];

const POSTED_OPTIONS: { value: PostedBucket; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "this_week", label: "This week" },
  { value: "this_month", label: "This month" },
  { value: "this_year", label: "This year" },
];

const FEATURE_OPTIONS: { value: FeatureKey; label: string }[] = [
  { value: "hide_expired", label: "Hide expired" },
  { value: "closing_soon", label: "Closing soon (≤ 7d)" },
  { value: "open_to_all", label: "Open to all depts" },
  { value: "paid", label: "Paid / Stipend / Prize" },
  { value: "remote", label: "Remote / Hybrid" },
  { value: "on_campus", label: "On-campus" },
  { value: "beginner", label: "Beginner / UG friendly" },
];

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "popular", label: "Most upvoted" },
  { value: "deadline", label: "Closing soonest" },
  { value: "newest", label: "Newest posted" },
];

const DAY_MS = 1000 * 60 * 60 * 24;

const TYPE_PATTERNS: Record<OpportunityTypeKey, RegExp> = {
  research:
    /\b(research|lab|thesis|phd|faculty|paper|publication|ra|srf|jrf)\b/i,
  internship: /\b(intern|interns|internship|internships|co-?op|trainee)\b/i,
  hackathon:
    /\b(hackathon|hackathons|hack|ideathon|buildathon|ctf|codefest|datathon)\b/i,
  fellowship: /\b(fellowship|fellowships|fellow|srfp|iasc|insa|nasi)\b/i,
  scholarship:
    /\b(scholarship|scholarships|bursary|tuition|financial aid|merit award)\b/i,
  competition:
    /\b(competition|competitions|contest|challenge|olympiad|case study|tournament|quiz)\b/i,
  project:
    /\b(project|projects|open[- ]?source|contributor|volunteer|club team)\b/i,
  workshop:
    /\b(workshop|workshops|bootcamp|seminar|webinar|summer school|winter school|symposium|conference)\b/i,
};

const PAID_NEGATIONS =
  /\b(unpaid|non[- ]?paid|not paid|no stipend|without stipend|no funding|self[- ]?funded)\b/gi;

const SMART_PATTERNS = {
  paid: /(\b(stipend|paid|salary|prize|bounty|grant|funding|funded|scholarship|fellowship|honorarium|inr|usd)\b|\brs\.?\s*\d|₹|\$\s*\d)/i,
  remote: /\b(remote|online|virtual|work from home|wfh|hybrid)\b/i,
  on_campus: /\b(on[- ]?campus|in[- ]?person|iiser\s*bhopal|iiserb|bhopal)\b/i,
  beginner:
    /\b(beginner|freshman|freshers?|first[- ]?year|1st[- ]?year|2nd[- ]?year|second[- ]?year|no prior|all years|undergrad(?:uate)?s?|ug)\b/i,
  open_to_all:
    /\b(all departments|any department|open to all|all branches|interdisciplinary)\b/i,
};

function getTextBlob(opportunity: Opportunity): string {
  return [
    opportunity.title,
    opportunity.organization,
    opportunity.description,
    ...(opportunity.department ?? []),
    ...(opportunity.tags ?? []),
  ].join(" ");
}

function parseDateMs(
  value: string | null | undefined,
  endOfDayIfDateOnly = false,
): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Treat YYYY-MM-DD deadlines as end-of-day local time so "due today" stays active
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnly && endOfDayIfDateOnly) {
    const year = Number(dateOnly[1]);
    const month = Number(dateOnly[2]);
    const day = Number(dateOnly[3]);
    return new Date(year, month - 1, day, 23, 59, 59, 999).getTime();
  }

  const parsed = new Date(trimmed).getTime();
  return Number.isNaN(parsed) ? null : parsed;
}

function daysUntilDeadline(
  deadline: string | null | undefined,
  nowMs: number,
): number | null {
  const targetMs = parseDateMs(deadline, true);
  if (targetMs === null) return null;
  return (targetMs - nowMs) / DAY_MS;
}

function daysSincePosted(createdAt: string, nowMs: number): number {
  const postedMs = parseDateMs(createdAt, false);
  if (postedMs === null) return Number.POSITIVE_INFINITY;
  return (nowMs - postedMs) / DAY_MS;
}

function matchesSearch(opportunity: Opportunity, rawQuery: string): boolean {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) return true;
  const blob = getTextBlob(opportunity).toLowerCase();
  return normalized.split(/\s+/).every((token) => blob.includes(token));
}

function matchesDeadline(
  opportunity: Opportunity,
  bucket: DeadlineBucket | null,
  nowMs: number,
): boolean {
  if (!bucket) return true;
  const days = daysUntilDeadline(opportunity.deadline, nowMs);
  if (bucket === "rolling") return days === null;
  if (days === null || days < 0) return false;
  if (bucket === "closing_3d") return days <= 3;
  if (bucket === "this_week") return days <= 7;
  if (bucket === "this_month") return days <= 30;
  return true;
}

function matchesPosted(
  opportunity: Opportunity,
  bucket: PostedBucket | null,
  nowMs: number,
): boolean {
  if (!bucket) return true;
  const age = daysSincePosted(opportunity.created_at, nowMs);
  if (!Number.isFinite(age)) return false;
  if (age < 0) return true;
  if (bucket === "today") return age <= 1;
  if (bucket === "this_week") return age <= 7;
  if (bucket === "this_month") return age <= 30;
  if (bucket === "this_year") return age <= 365;
  return true;
}

function matchesFeature(
  opportunity: Opportunity,
  feature: FeatureKey,
  nowMs: number,
): boolean {
  const days = daysUntilDeadline(opportunity.deadline, nowMs);
  const blob = getTextBlob(opportunity);

  switch (feature) {
    case "hide_expired":
      return days === null || days >= 0;
    case "closing_soon":
      return days !== null && days >= 0 && days <= 7;
    case "open_to_all": {
      const depts = opportunity.department ?? [];
      return (
        depts.length === 0 ||
        depts.some((d) => /^(all|open|any)/i.test(d.trim())) ||
        SMART_PATTERNS.open_to_all.test(blob)
      );
    }
    case "paid":
      return SMART_PATTERNS.paid.test(blob.replace(PAID_NEGATIONS, ""));
    case "remote":
      return SMART_PATTERNS.remote.test(blob);
    case "on_campus":
      return SMART_PATTERNS.on_campus.test(blob);
    case "beginner":
      return SMART_PATTERNS.beginner.test(blob);
  }
}

function relevanceScore(
  opportunity: Opportunity,
  rawQuery: string,
  nowMs: number,
): number {
  let score = 0;
  const q = rawQuery.trim().toLowerCase();

  if (q) {
    const title = opportunity.title.toLowerCase();
    const org = opportunity.organization.toLowerCase();
    const tags = (opportunity.tags ?? []).join(" ").toLowerCase();
    const depts = (opportunity.department ?? []).join(" ").toLowerCase();
    const desc = opportunity.description.toLowerCase();

    for (const token of q.split(/\s+/)) {
      if (title.includes(token)) score += 10;
      if (tags.includes(token) || depts.includes(token)) score += 6;
      if (org.includes(token)) score += 4;
      if (desc.includes(token)) score += 2;
    }
  }

  const days = daysUntilDeadline(opportunity.deadline, nowMs);
  if (days !== null && days >= 0 && days <= 7) score += 3;
  else if (days !== null && days < 0) score -= 8;

  const age = daysSincePosted(opportunity.created_at, nowMs);
  if (age <= 7) score += 2;

  score += Math.min(opportunity.upvote_count, 50) * 0.08;
  return score;
}

function filterOpportunities(
  opportunities: Opportunity[],
  filters: OpportunityFilters,
  query: string,
  nowMs: number,
): Opportunity[] {
  const filtered = opportunities.filter((opportunity) => {
    if (!matchesSearch(opportunity, query)) return false;

    if (
      filters.type &&
      !TYPE_PATTERNS[filters.type].test(getTextBlob(opportunity))
    ) {
      return false;
    }

    if (!matchesDeadline(opportunity, filters.deadline, nowMs)) return false;
    if (!matchesPosted(opportunity, filters.posted, nowMs)) return false;

    if (
      filters.departments.length > 0 &&
      !(opportunity.department ?? []).some((d) =>
        filters.departments.some((sel) => sel.toLowerCase() === d.toLowerCase()),
      )
    ) {
      return false;
    }

    if (
      filters.tags.length > 0 &&
      !(opportunity.tags ?? []).some((tag) =>
        filters.tags.some((sel) => sel.toLowerCase() === tag.toLowerCase()),
      )
    ) {
      return false;
    }

    if (
      filters.features.length > 0 &&
      !filters.features.every((f) => matchesFeature(opportunity, f, nowMs))
    ) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    const postedA = parseDateMs(a.created_at, false) ?? 0;
    const postedB = parseDateMs(b.created_at, false) ?? 0;

    if (filters.sort === "popular") {
      return b.upvote_count - a.upvote_count || postedB - postedA;
    }
    if (filters.sort === "newest") {
      return postedB - postedA;
    }
    if (filters.sort === "deadline") {
      const da = daysUntilDeadline(a.deadline, nowMs);
      const db = daysUntilDeadline(b.deadline, nowMs);
      // Upcoming deadlines first, rolling next, expired last
      const rank = (d: number | null) =>
        d === null ? 100_000 : d < 0 ? 200_000 - d : d;
      return rank(da) - rank(db) || postedB - postedA;
    }

    const diff =
      relevanceScore(b, query, nowMs) - relevanceScore(a, query, nowMs);
    return diff !== 0 ? diff : postedB - postedA;
  });
}

function countActiveFilters(filters: OpportunityFilters): number {
  return (
    (filters.type ? 1 : 0) +
    (filters.deadline ? 1 : 0) +
    (filters.posted ? 1 : 0) +
    filters.features.length +
    filters.departments.length +
    filters.tags.length +
    (filters.sort !== "relevance" ? 1 : 0)
  );
}

interface ActiveFilterChip {
  key: string;
  label: string;
  remove: (prev: OpportunityFilters) => OpportunityFilters;
}

function getActiveFilterChips(filters: OpportunityFilters): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (filters.type) {
    const label =
      TYPE_OPTIONS.find((o) => o.value === filters.type)?.label ?? filters.type;
    chips.push({
      key: `type:${filters.type}`,
      label,
      remove: (p) => ({ ...p, type: null }),
    });
  }
  if (filters.deadline) {
    const label =
      DEADLINE_OPTIONS.find((o) => o.value === filters.deadline)?.label ??
      filters.deadline;
    chips.push({
      key: `deadline:${filters.deadline}`,
      label: `Due: ${label}`,
      remove: (p) => ({ ...p, deadline: null }),
    });
  }
  if (filters.posted) {
    const label =
      POSTED_OPTIONS.find((o) => o.value === filters.posted)?.label ??
      filters.posted;
    chips.push({
      key: `posted:${filters.posted}`,
      label: `Posted: ${label}`,
      remove: (p) => ({ ...p, posted: null }),
    });
  }
  for (const f of filters.features) {
    const label = FEATURE_OPTIONS.find((o) => o.value === f)?.label ?? f;
    chips.push({
      key: `feature:${f}`,
      label,
      remove: (p) => ({ ...p, features: p.features.filter((x) => x !== f) }),
    });
  }
  for (const d of filters.departments) {
    chips.push({
      key: `dept:${d}`,
      label: d,
      remove: (p) => ({
        ...p,
        departments: p.departments.filter((x) => x !== d),
      }),
    });
  }
  for (const tag of filters.tags) {
    chips.push({
      key: `tag:${tag}`,
      label: `#${tag}`,
      remove: (p) => ({ ...p, tags: p.tags.filter((x) => x !== tag) }),
    });
  }
  if (filters.sort !== "relevance") {
    const label =
      SORT_OPTIONS.find((o) => o.value === filters.sort)?.label ?? filters.sort;
    chips.push({
      key: `sort:${filters.sort}`,
      label: `Sort: ${label}`,
      remove: (p) => ({ ...p, sort: "relevance" }),
    });
  }

  return chips;
}

export function OpportunityBoard({
  opportunities,
  isSignedIn,
  status,
  contributorName,
}: {
  opportunities: Opportunity[];
  isSignedIn: boolean;
  status: OpportunityBoardStatus;
  contributorName?: string;
}) {
  const isAvailable = status === "ready";
  const [filters, setFilters] = useState<OpportunityFilters>(DEFAULT_FILTERS);
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const handleOpenFilters = useCallback(() => {
    setNowMs(Date.now());
    setShowFilters(true);
  }, []);

  const handleCloseFilters = useCallback(() => {
    setShowFilters(false);
    requestAnimationFrame(() => filterButtonRef.current?.focus());
  }, []);

  // All unique tags across opportunities, for the tag filter chips inside the popup.
  const allTags = useMemo(() => {
    const set = new Set<string>();
    opportunities.forEach((o) => (o.tags ?? []).forEach((tag) => set.add(tag)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [opportunities]);

  const visibleOpportunities = useMemo(
    () => filterOpportunities(opportunities, filters, query, nowMs),
    [opportunities, filters, query, nowMs],
  );

  const activeFilterCount = countActiveFilters(filters);
  const activeChips = useMemo(() => getActiveFilterChips(filters), [filters]);

  return (
    <>
      <section className="nb-card relative overflow-hidden bg-surface-2 px-6 py-8 sm:px-9 sm:py-10">
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary-soft px-3 py-1 text-xs font-medium text-secondary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Shared by students, for students
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-text sm:text-3xl">
              Good things happen when we share.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted sm:text-base">
              Find a research role, internship, hackathon, or project, and help
              your peers find theirs.
            </p>
          </div>
          {isAvailable && isSignedIn ? (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              disabled={!isAvailable}
              className="nb-btn nb-btn-primary nb-bounce shrink-0 cursor-pointer px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden />
              Share an opportunity
            </button>
          ) : isAvailable ? (
            <Link
              href="/login?next=/opportunities"
              className="nb-btn nb-btn-primary shrink-0 px-5 py-3 text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden />
              Sign in to share
            </Link>
          ) : (
            <span className="inline-flex shrink-0 items-center justify-center rounded-lg border border-border px-5 py-3 text-sm font-semibold text-text-muted">
              {status === "migration-required"
                ? "Setup required"
                : "Board coming soon"}
            </span>
          )}
        </div>
      </section>

      <div className="mt-10 flex flex-col gap-5">
        {/* Search + Filters popup trigger */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full sm:max-w-md">
            <span className="sr-only">Search opportunities</span>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search opportunities, labs, skills..."
              className="w-full rounded-full border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
            />
          </label>

          <button
            ref={filterButtonRef}
            type="button"
            onClick={handleOpenFilters}
            aria-haspopup="dialog"
            aria-expanded={showFilters}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text transition-[background-color,border-color,color] duration-150 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <SlidersHorizontal
              className="h-4 w-4 text-secondary"
              aria-hidden
            />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-on-primary">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Removable active filter chips */}
        {activeChips.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-2"
            aria-label="Active filters"
          >
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setFilters((prev) => chip.remove(prev))}
                aria-label={`Remove filter ${chip.label}`}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3 py-1.5 text-xs font-medium text-text transition-[background-color,border-color] duration-150 hover:bg-surface"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3 text-text-muted" aria-hidden />
              </button>
            ))}
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="cursor-pointer px-2 py-1 text-xs font-medium text-text-muted underline-offset-2 hover:text-text hover:underline"
            >
              Clear all
            </button>
          </div>
        )}

        {isAvailable ? (
          visibleOpportunities.length > 0 ? (
            <>
              <p
                className={`text-sm ${
                  activeFilterCount > 0
                    ? "font-medium text-primary-text"
                    : "text-text-muted"
                }`}
                aria-live="polite"
              >
                Showing {visibleOpportunities.length}{" "}
                {visibleOpportunities.length === 1
                  ? "opportunity"
                  : "opportunities"}
              </p>
              <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {visibleOpportunities.map((opportunity) => (
                  <li key={opportunity.id} className="flex min-w-0">
                    <OpportunityCard
                      opportunity={opportunity}
                      isSignedIn={isSignedIn}
                    />
                  </li>
                ))}
              </ul>
            </>
          ) : opportunities.length > 0 ? (
            <EmptyState
              title="No opportunities match your filters"
              description="Try adjusting your search filters or keyword to see more results."
              action={
                activeFilterCount > 0 || query.trim().length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setFilters(DEFAULT_FILTERS);
                      setQuery("");
                    }}
                    className="nb-btn nb-btn-primary cursor-pointer px-4 py-2.5 text-sm"
                  >
                    Clear filters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <EmptyState
              title="The board is open"
              description="No opportunities have been shared yet. Be the first to post one and help someone take their next step."
              action={
                isSignedIn ? (
                  <button
                    type="button"
                    onClick={() => setShowForm(true)}
                    className="nb-btn nb-btn-primary cursor-pointer px-4 py-2.5 text-sm"
                  >
                    Share the first opportunity
                  </button>
                ) : (
                  <Link
                    href="/login?next=/opportunities"
                    className="nb-btn nb-btn-primary px-4 py-2.5 text-sm"
                  >
                    Sign in to share
                  </Link>
                )
              }
            />
          )
        ) : (
          <EmptyState
            title={
              status === "migration-required"
                ? "One setup step left"
                : "The board is getting ready"
            }
            description={
              status === "migration-required"
                ? "The opportunities database migration has not been applied yet. Apply the migration listed in the project README to enable posts and voting."
                : "The opportunities board needs a connected database before students can post and vote. Please check back soon."
            }
          />
        )}
      </div>

      {showFilters ? (
        <OpportunityFiltersModal
          opportunities={opportunities}
          allTags={allTags}
          query={query}
          filters={filters}
          nowMs={nowMs}
          resultCount={visibleOpportunities.length}
          onChange={setFilters}
          onClose={handleCloseFilters}
        />
      ) : null}

      {showForm ? (
        <OpportunityForm
          contributorName={contributorName}
          onClose={() => setShowForm(false)}
        />
      ) : null}
    </>
  );
}

function OpportunityFiltersModal({
  opportunities,
  allTags,
  query,
  filters,
  nowMs,
  resultCount,
  onChange,
  onClose,
}: {
  opportunities: Opportunity[];
  allTags: string[];
  query: string;
  filters: OpportunityFilters;
  nowMs: number;
  resultCount: number;
  onChange: (next: OpportunityFilters) => void;
  onClose: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  const countWith = (patch: Partial<OpportunityFilters>) =>
    filterOpportunities(opportunities, { ...filters, ...patch }, query, nowMs)
      .length;

  function toggleFeature(key: FeatureKey) {
    const exists = filters.features.includes(key);
    onChange({
      ...filters,
      features: exists
        ? filters.features.filter((f) => f !== key)
        : [...filters.features, key],
    });
  }

  function toggleDepartment(department: string) {
    const exists = filters.departments.some(
      (d) => d.toLowerCase() === department.toLowerCase(),
    );
    onChange({
      ...filters,
      departments: exists
        ? filters.departments.filter(
            (d) => d.toLowerCase() !== department.toLowerCase(),
          )
        : [...filters.departments, department],
    });
  }

  function toggleTag(tag: string) {
    const exists = filters.tags.some(
      (t) => t.toLowerCase() === tag.toLowerCase(),
    );
    onChange({
      ...filters,
      tags: exists
        ? filters.tags.filter((t) => t.toLowerCase() !== tag.toLowerCase())
        : [...filters.tags, tag],
    });
  }

  const activeCount = countActiveFilters(filters);

  return createPortal(
    <div
      className="fixed inset-0 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-12 backdrop-blur-[2px] sm:items-center sm:pt-4"
      style={{ zIndex: 1000 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="opportunity-filters-title"
        onClick={(event) => event.stopPropagation()}
        className="my-auto max-h-[calc(100vh-2rem)] w-full max-w-4xl overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl sm:p-8"
      >
        {/* Header */}
        <div className="mb-7 flex items-center justify-between gap-4">
          <h2
            id="opportunity-filters-title"
            className="text-xl font-semibold tracking-tight text-text"
          >
            Search filters
          </h2>

          <div className="flex items-center gap-3">
            {activeCount > 0 && (
              <button
                type="button"
                onClick={() => onChange(DEFAULT_FILTERS)}
                className="cursor-pointer text-xs font-medium text-text-muted transition-colors hover:text-text"
              >
                Reset all
              </button>
            )}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="cursor-pointer rounded-full p-2 text-text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        {/* 5-column filter grid */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          <FilterColumn title="Type">
            {TYPE_OPTIONS.map((opt) => {
              const active = filters.type === opt.value;
              const count = countWith({ type: opt.value });
              return (
                <FilterOption
                  key={opt.value}
                  label={opt.label}
                  count={count}
                  active={active}
                  disabled={!active && count === 0}
                  onClick={() =>
                    onChange({ ...filters, type: active ? null : opt.value })
                  }
                />
              );
            })}
          </FilterColumn>

          <FilterColumn title="Deadline">
            {DEADLINE_OPTIONS.map((opt) => {
              const active = filters.deadline === opt.value;
              const count = countWith({ deadline: opt.value });
              return (
                <FilterOption
                  key={opt.value}
                  label={opt.label}
                  count={count}
                  active={active}
                  disabled={!active && count === 0}
                  onClick={() =>
                    onChange({ ...filters, deadline: active ? null : opt.value })
                  }
                />
              );
            })}
          </FilterColumn>

          <FilterColumn title="Posted Date">
            {POSTED_OPTIONS.map((opt) => {
              const active = filters.posted === opt.value;
              const count = countWith({ posted: opt.value });
              return (
                <FilterOption
                  key={opt.value}
                  label={opt.label}
                  count={count}
                  active={active}
                  disabled={!active && count === 0}
                  onClick={() =>
                    onChange({ ...filters, posted: active ? null : opt.value })
                  }
                />
              );
            })}
          </FilterColumn>

          <FilterColumn title="Features">
            {FEATURE_OPTIONS.map((opt) => {
              const active = filters.features.includes(opt.value);
              const count = active
                ? resultCount
                : countWith({ features: [...filters.features, opt.value] });
              return (
                <FilterOption
                  key={opt.value}
                  label={opt.label}
                  count={count}
                  active={active}
                  disabled={!active && count === 0}
                  onClick={() => toggleFeature(opt.value)}
                />
              );
            })}
          </FilterColumn>

          <FilterColumn title="Prioritize">
            {SORT_OPTIONS.map((opt) => {
              const active = filters.sort === opt.value;
              return (
                <FilterOption
                  key={opt.value}
                  label={opt.label}
                  active={active}
                  onClick={() => onChange({ ...filters, sort: opt.value })}
                />
              );
            })}
          </FilterColumn>
        </div>

        {/* Departments & Tags */}
        {(departments.length > 0 || allTags.length > 0) && (
          <div className="mt-8 space-y-5 border-t border-border pt-6">
            {departments.length > 0 && (
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text">
                  Departments
                </h3>
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Filter by department"
                >
                  {departments.map((department) => {
                    const active = filters.departments.some(
                      (d) => d.toLowerCase() === department.toLowerCase(),
                    );
                    const count = countWith({ departments: [department] });
                    const disabled = !active && count === 0;
                    return (
                      <button
                        key={department}
                        type="button"
                        aria-pressed={active}
                        disabled={disabled}
                        onClick={() => toggleDepartment(department)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-[background-color,border-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          active
                            ? "cursor-pointer border border-transparent bg-primary text-on-primary"
                            : disabled
                              ? "cursor-not-allowed border border-border bg-surface-2 text-text-muted opacity-40"
                              : "cursor-pointer border border-border bg-surface-2 text-text-muted hover:bg-surface hover:text-text"
                        }`}
                      >
                        {department}
                        {count > 0 ? (
                          <span className="ml-1.5 tabular-nums opacity-75">
                            {count}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {allTags.length > 0 && (
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text">
                  Tags
                </h3>
                <div
                  className="flex flex-wrap gap-x-4 gap-y-2"
                  role="group"
                  aria-label="Filter by tag"
                >
                  {allTags.map((tag) => {
                    const active = filters.tags.some(
                      (t) => t.toLowerCase() === tag.toLowerCase(),
                    );
                    const count = countWith({ tags: [tag] });
                    const disabled = !active && count === 0;
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={active}
                        disabled={disabled}
                        onClick={() => toggleTag(tag)}
                        className={`text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          active
                            ? "cursor-pointer font-semibold text-text"
                            : disabled
                              ? "cursor-not-allowed text-text-muted opacity-40"
                              : "cursor-pointer text-text-muted hover:text-text"
                        }`}
                      >
                        #{tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-border pt-4">
          <p className="text-sm text-text-muted" aria-live="polite">
            Showing{" "}
            <span className="font-semibold text-text">{resultCount}</span>{" "}
            {resultCount === 1 ? "opportunity" : "opportunities"}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn nb-btn-primary cursor-pointer px-5 py-2 text-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function FilterColumn({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <h3 className="border-b border-border pb-3 text-xs font-semibold uppercase tracking-wider text-text">
        {title}
      </h3>
      <ul className="mt-4 space-y-3">{children}</ul>
    </div>
  );
}

function FilterOption({
  label,
  count,
  active,
  disabled = false,
  onClick,
}: {
  label: string;
  count?: number;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={active}
        disabled={disabled}
        onClick={onClick}
        className={`group flex w-full items-center justify-between gap-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          active
            ? "cursor-pointer font-semibold text-text"
            : disabled
              ? "cursor-not-allowed text-text-muted opacity-40"
              : "cursor-pointer text-text-muted hover:text-text"
        }`}
      >
        <span className="truncate">{label}</span>
        {typeof count === "number" && (
          <span
            className={`shrink-0 text-xs tabular-nums ${
              active
                ? "text-text-muted"
                : "opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            }`}
          >
            {count}
          </span>
        )}
      </button>
    </li>
  );
}