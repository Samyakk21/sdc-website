import { ArrowRight } from "lucide-react";
import { connection } from "next/server";

import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { formatRelativeTime } from "@/lib/format";
import { listRecentOpportunities } from "@/lib/opportunities-repo";
import type { Opportunity } from "@/lib/opportunity-types";

// Shared by the real section and its skeleton so the header text never jumps.
const copy = {
  eyebrow: "Opportunities",
  title: "Fresh opportunities from the community",
  description:
    "Students and alumni share internships, research positions, and openings here.",
} as const;

/**
 * Server-only wrapper: streams the three newest opportunities into the home
 * page. Any failure (database down, env missing) degrades to the empty line
 * instead of taking the page down.
 */
export async function RecentOpportunitiesSection() {
  // Lets PPR postpone this section until request time (relative timestamps need
  // a real "now"). Must stay outside try/catch: during prerendering this
  // rejection is the signal React uses to postpone the boundary.
  await connection();

  let opportunities: Opportunity[] = [];

  try {
    opportunities = await listRecentOpportunities(3);
  } catch (error) {
    // A database hiccup must never take the home page down.
    console.error("Could not load recent opportunities for the home page:", error);
  }

  return <OpportunitiesSection opportunities={opportunities} />;
}

export function OpportunitiesSection({
  opportunities,
  limit = 3,
}: {
  opportunities: Opportunity[];
  limit?: number;
}) {
  const visible = opportunities.slice(0, limit);
  return (
    <section className="bg-surface py-16 sm:py-20 reveal">
      <Container>
        <SectionHeader
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
          divider
        />
        {visible.length > 0 ? (
          <>
            <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visible.map((opportunity) => (
                <li key={opportunity.id} className="flex min-w-0">
                  <OpportunityCard
                    opportunity={opportunity}
                    // Preview cards expose no actions, so the session is irrelevant.
                    isSignedIn={false}
                    preview
                    postedLabel={formatRelativeTime(opportunity.created_at)}
                  />
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-text-muted">
              Showing the latest {visible.length}. See all opportunities for details and how to apply.
            </p>
          </>
        ) : (
          <p className="mt-8 text-sm text-text-muted">No opportunities posted yet.</p>
        )}
        <div className="mt-8 flex justify-center sm:justify-start">
          <Button href="/opportunities" size="md">
            View all opportunities
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </Container>
    </section>
  );
}

/** Matches OpportunitiesSection's frame so streaming in causes no layout shift. */
export function RecentOpportunitiesSkeleton() {
  return (
    <section className="bg-surface py-16 sm:py-20" aria-hidden>
      <Container>
        <SectionHeader
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
          divider
        />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-52 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="mt-6 h-4 w-80 max-w-full rounded" />
        <div className="mt-8 flex justify-center sm:justify-start">
          <Skeleton className="h-11 w-56 rounded-lg" />
        </div>
      </Container>
    </section>
  );
}
