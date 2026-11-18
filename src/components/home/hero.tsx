import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/layout/logo-mark";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-bg">
      <Container className="relative grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
        <div>
          <p className="eyebrow inline-flex rounded-full bg-surface px-3 py-1 ring-1 ring-inset ring-border">
            Student Development Council · IISER Bhopal
          </p>
          <h1 className="mt-5 text-hero font-extrabold leading-display tracking-display text-text">
            <span className="text-primary-text">Building Tomorrow&apos;s</span>
            <br />
            Leaders
          </h1>
          <p className="body-copy mt-5 max-w-xl text-text-muted">
            From placements to entrepreneurship, we&apos;re here to accelerate your professional
            journey at IISER Bhopal and connect you with opportunities that matter.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button href="/initiatives" variant="primary" size="lg">
              Explore initiatives
            </Button>
            <Button href="/events" variant="outline" size="lg">
              View events
            </Button>
            <Button href="/about" variant="ghost" size="lg">
              Learn about SDC
            </Button>
          </div>
        </div>

        <div className="flex justify-center md:justify-end">
          <div className="relative">
            <LogoMark
              preload
              className="logo-chip h-72 w-72 rounded-full bg-white p-2 shadow-card ring-8 ring-secondary-soft sm:h-80 sm:w-80 sm:p-3 lg:h-96 lg:w-96 lg:p-4"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
