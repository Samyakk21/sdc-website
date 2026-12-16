import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { PageHeader } from "@/components/ui/page-header";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { initiatives } from "@/lib/content/initiatives";
import { getMunBlurb, mun } from "@/lib/mun";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Initiatives",
  description: "Explore the initiatives run by the Student Development Council at IISER Bhopal.",
  path: "/initiatives",
});

export default function InitiativesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Initiatives"
        title="What we do"
        description="Our core verticals working together to accelerate your growth and success; each built around a real need of the student community."
      />
      <Container className="py-16 sm:py-20">
        <div className="space-y-12">
          {initiatives.map((initiative, index) => {
            // The MUN card reflects the live phase from the MUN config.
            const isMun = initiative.internalHref === mun.route;
            return (
              <article
                key={initiative.slug}
                id={initiative.slug}
                className="nb-card grid gap-6 p-6 sm:p-8 lg:grid-cols-3"
              >
                <div className="lg:col-span-1">
                  <p className="text-sm font-medium text-text-muted">0{index + 1}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h2 className="text-2xl font-bold tracking-tight text-text">{initiative.title}</h2>
                    {initiative.isNew ? <Badge tone="brand">New</Badge> : null}
                  </div>
                </div>
                <div className="lg:col-span-2">
                  {isMun ? (
                    <Suspense fallback={null}>
                      <MunStatusLine />
                    </Suspense>
                  ) : null}
                  <p className="text-base leading-relaxed text-text-muted">{initiative.description}</p>
                  {initiative.internalHref ? (
                    <Link
                      href={initiative.internalHref}
                      className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-link"
                    >
                      Visit the {initiative.shortTitle} page
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  ) : initiative.href ? (
                    <a
                      href={initiative.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-link"
                    >
                      Visit the {initiative.shortTitle} website
                      <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </>
  );
}

async function MunStatusLine() {
  // The phase depends on the current time, so resolve it per request instead
  // of freezing it into the prerendered HTML.
  await connection();
  return <p className="mb-2 text-base font-medium text-text">{getMunBlurb()}</p>;
}
