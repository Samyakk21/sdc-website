import type { Metadata } from "next";
import { connection } from "next/server";
import {
  ArrowUpRight,
  ClipboardList,
  Cpu,
  Megaphone,
  Palette,
  Users,
  UsersRound,
} from "lucide-react";

import { PageHeader } from "@/components/ui/page-header";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDeadline, isSecretariatOpen, mun } from "@/lib/mun";
import { pageMetadata } from "@/lib/seo";

const ANNOUNCEMENT = `The Student Development Council is delighted to announce that applications for the Secretariat of the ${mun.eventName} are officially open.`;

export const metadata: Metadata = pageMetadata({
  // The root layout appends "| SDC IISER Bhopal".
  title: mun.shortName,
  description: ANNOUNCEMENT,
  path: mun.route,
});

// The status badges and Apply button depend on the current time, so this route
// renders on demand instead of into a static shell.
export const instant = false;

// Icon + pastel pairing for each secretariat position, in config order.
const positionCards = [
  { icon: Megaphone, tint: "nb-tint-red" },
  { icon: Palette, tint: "nb-tint-blue" },
  { icon: Users, tint: "nb-tint-yellow" },
  { icon: ClipboardList, tint: "nb-tint-red" },
  { icon: Cpu, tint: "nb-tint-blue" },
  { icon: UsersRound, tint: "nb-tint-yellow" },
] as const;

/** Dates from the config are shown in IST, matching the deadline label. */
function formatMunDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

export default async function MunPage() {
  // Status is derived from server time on every request, so the page flips
  // without a redeploy and without a client-side countdown.
  await connection();
  const now = new Date();
  const secretariatOpen = isSecretariatOpen(now);
  const delegateStatus = mun.participants.status;

  const delegateBadge =
    delegateStatus === "open"
      ? { tone: "open" as const, label: "open" }
      : delegateStatus === "closed"
        ? { tone: "concluded" as const, label: "closed" }
        : { tone: "closing" as const, label: "coming soon" };

  return (
    <>
      <PageHeader
        eyebrow="Initiative · MUN"
        title="IISER Bhopal Model United Nations 2027"
        description="Organized by the Student Development Council at IISER Bhopal."
      >
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Badge tone={secretariatOpen ? "open" : "concluded"}>
            Secretariat applications: {secretariatOpen ? "open" : "closed"}
          </Badge>
          <Badge tone={delegateBadge.tone}>
            Delegate registration: {delegateBadge.label}
          </Badge>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {secretariatOpen ? (
            <Button
              href={mun.secretariat.applicationUrl}
              external
              variant="primary"
              size="md"
            >
              Apply for the Secretariat
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Button>
          ) : null}
          <Button href="#positions" variant="outline" size="md">
            View positions
          </Button>
        </div>
      </PageHeader>

      {/* Delegate sign. Secretariat state never changes this block. */}
      <Container className="pt-8 sm:pt-10">
        {delegateStatus === "open" && mun.participants.registrationUrl ? (
          <section className="nb-card nb-tint-blue p-6 sm:p-8">
            <h2 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
              Delegate registration is open
            </h2>
            <p className="mt-3 text-lg text-text-muted sm:text-xl">
              Registration for participants is now open.
            </p>
            <div className="mt-6">
              <Button
                href={mun.participants.registrationUrl}
                external
                variant="action"
                size="md"
              >
                Register as a delegate
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Button>
            </div>
          </section>
        ) : delegateStatus === "closed" ? (
          <section className="nb-card p-6 sm:p-8">
            <h2 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
              Delegate registration: closed
            </h2>
            <p className="mt-3 text-lg text-text-muted sm:text-xl">
              Registration for participants has closed.
            </p>
          </section>
        ) : (
          <section className="nb-card nb-tint-yellow p-6 sm:p-8">
            <h2 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
              Delegate registration: coming soon
            </h2>
            <p className="mt-3 text-lg text-text-muted sm:text-xl">
              Registration for participants has not opened yet. Details and
              dates will be announced here.
            </p>
            {mun.eventDate ? (
              <p className="mt-2 text-sm text-text-muted">
                Conference date: {formatMunDate(mun.eventDate)}.
              </p>
            ) : null}
            {mun.participants.opensOn ? (
              <p className="mt-2 text-sm text-text-muted">
                Registration opens: {formatMunDate(mun.participants.opensOn)}.
              </p>
            ) : null}
          </section>
        )}
      </Container>

      <Container className="py-16 sm:py-20">
        <div className="space-y-14 sm:space-y-16">
          <section className="nb-card nb-tint-blue p-6 sm:p-8">
            <p className="text-lg leading-relaxed text-text sm:text-xl">
              {ANNOUNCEMENT}
            </p>
          </section>

          <section className="nb-card p-6 sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
              About the Secretariat
            </h2>
            <p className="mt-3 text-base leading-relaxed text-text-muted">
              The Secretariat carries out the substantive and administrative
              work of the Model United Nations. It plays a pivotal role in the
              success of the event.
            </p>
            <p className="mt-3 text-base leading-relaxed text-text-muted">
              We are seeking dedicated individuals who are passionate about
              international affairs, event management, and collaboration.
            </p>
          </section>

          <section id="positions" className="scroll-mt-24">
            <SectionHeading eyebrow="Secretariat" title="Open positions" />
            <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {mun.positions.map((position, index) => {
                const { icon: Icon, tint } = positionCards[index % positionCards.length];
                return (
                  <li key={position} className="min-w-0">
                    <article
                      className={`nb-card ${tint} flex h-full items-start gap-3 p-5`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-secondary">
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <h3 className="text-base font-semibold leading-snug text-text">
                        {position}
                      </h3>
                    </article>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="nb-card flex h-full flex-col p-6 sm:p-8">
              <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
                Apply to the Secretariat
              </h2>
              <div className="mt-3">
                {secretariatOpen ? (
                  <Badge tone="open">Applications open</Badge>
                ) : (
                  <Badge tone="concluded">Secretariat applications closed</Badge>
                )}
              </div>
              {secretariatOpen ? (
                <>
                  <p className="mt-4 text-base leading-relaxed text-text-muted">
                    Closes {formatDeadline()}.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button
                      href={mun.secretariat.applicationUrl}
                      external
                      variant="action"
                      size="md"
                    >
                      Apply for the Secretariat
                      <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </Button>
                  </div>
                  <p className="mt-4 text-sm text-text-muted">
                    Applications are submitted through a Google Form.
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-4 text-base leading-relaxed text-text-muted">
                    Applications have closed. For any queries, email the
                    contacts listed here.
                  </p>
                  <div className="mt-6">
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="nb-btn nb-btn-primary px-5 py-2.5 text-sm disabled:opacity-60"
                    >
                      Apply for the Secretariat
                    </button>
                  </div>
                </>
              )}
            </section>

            <section className="nb-card flex h-full flex-col p-6 sm:p-8">
              <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
                Questions?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-text-muted">
                Reach the SDC team at:
              </p>
              <ul className="mt-3 space-y-2">
                {mun.contacts.map((email) => (
                  <li key={email}>
                    <a
                      href={`mailto:${email}`}
                      className="text-link break-words font-medium"
                    >
                      {email}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <p className="text-lg font-medium leading-relaxed text-text">
            We are looking forward to organizing a memorable MUN Conference for
            the IISERB community.
          </p>
        </div>
      </Container>
    </>
  );
}
