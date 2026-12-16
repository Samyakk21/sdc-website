import { cacheLife } from "next/cache";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { formatDeadline, getMunPhase, mun } from "@/lib/mun";

/**
 * Compact "NEW!" strip above the home page's "Who we are" section.
 *
 * The message is picked from `getMunPhase()`, so it flips on its own at the
 * Secretariat deadline. It renders nothing once the conference is wrapped up,
 * when `homeBanner.show` is false, or after `homeBanner.hideAfter`.
 *
 * The strip is not clickable: the button is the only interactive element and
 * always points at `mun.route`, never at the Google Form.
 *
 * `use cache` + a one minute lifetime keeps the home page prerendered (no
 * layout shift, strip present in the first paint) while still refreshing the
 * copy shortly after the deadline.
 */
export async function MunStrip() {
  "use cache";
  cacheLife("minutes");

  const now = new Date();

  if (!mun.homeBanner.show) return null;
  if (mun.homeBanner.hideAfter && now.getTime() >= new Date(mun.homeBanner.hideAfter).getTime()) {
    return null;
  }

  const phase = getMunPhase(now);
  if (phase === "wrapped-up") return null;

  const { message, cta } =
    phase === "secretariat-open"
      ? {
          message: `${mun.shortName}: Secretariat applications are open. Apply by ${formatDeadline()}. Delegate registration coming soon.`,
          cta: "Learn more",
        }
      : phase === "delegates-open"
        ? {
            message: "Delegate registration is open!",
            cta: "Register",
          }
        : {
            message: `${mun.shortName} is coming. Delegate registration opens soon.`,
            cta: "Learn more",
          };

  return (
    <section aria-label="MUN announcement" className="bg-bg pt-6 sm:pt-8">
      <Container>
        <div className="nb-card nb-tint-yellow flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6">
          <div className="flex items-start gap-4 sm:items-center">
            <span className="nb-sticker" aria-hidden>
              NEW!
            </span>
            <p className="min-w-0 text-sm font-semibold leading-relaxed text-text sm:text-base">
              <span className="sr-only">New. </span>
              {message}
            </p>
          </div>
          <Button
            href={mun.route}
            variant="primary"
            size="sm"
            className="shrink-0 self-start sm:self-auto"
          >
            {cta}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </Container>
    </section>
  );
}
