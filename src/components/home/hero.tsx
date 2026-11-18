import { ArrowRight, Compass, HandHeart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/layout/logo-mark";
import { HeroFactChip } from "@/components/ui/hero-fact-chip";
import { initiatives, aboutHighlights } from "@/lib/content/initiatives";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-bg">
      <Container className="relative grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
        <div className="max-w-[36rem]">
          <p className="eyebrow inline-flex max-w-full items-center rounded-full bg-surface px-3 py-1 ring-1 ring-inset ring-border whitespace-nowrap">
            <span className="sm:hidden">SDC · IISER Bhopal</span>
            <span className="hidden sm:inline">Student Development Council · IISER Bhopal</span>
          </p>
          <h1 className="mt-5 text-hero font-extrabold leading-display tracking-display text-text">
            <span className="text-primary-text md:whitespace-nowrap">Building Tomorrow’s</span>{" "}
            <span className="relative inline-block pb-1">
              Leaders
              <svg
                className="absolute -bottom-1 left-0 h-2 w-full text-secondary"
                viewBox="0 0 100 6"
                fill="none"
                aria-hidden
              >
                <path
                  d="M2 4.2C18 1.6 33 5 50 3.1S80 1.4 98 4.1"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="body-copy mt-5 max-w-xl text-text-muted">
            From placements to entrepreneurship, we&apos;re here to accelerate your professional
            journey at IISER Bhopal and connect you with opportunities that matter.
          </p>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Button href="/initiatives" variant="primary" size="lg" className="group justify-center sm:justify-start">
              Explore initiatives
              <ArrowRight
                className="h-4 w-4 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:translate-x-1"
                aria-hidden
              />
            </Button>
            <Button href="/events" variant="outline" size="lg" className="justify-center sm:justify-start">
              View events
            </Button>
          </div>
          <p className="mt-6 text-sm font-medium text-text-muted">
            Want to join?{" "}
            <a href="/about" className="text-link font-semibold">
              Learn about SDC
            </a>
          </p>
        </div>

        <div className="relative flex justify-center md:justify-end">
          {/* Pattern lives only in the logo column, so it never sits behind the headline. */}
          <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden md:[mask-image:linear-gradient(to_right,transparent,black_65%)] [mask-image:linear-gradient(to_bottom,transparent,black_65%)]" aria-hidden>
            <svg
              className="absolute inset-y-0 right-0 h-full w-full text-secondary opacity-[0.05] dark:hidden"
              width="120"
              height="120"
              viewBox="0 0 120 120"
              fill="none"
            >
              <defs>
                <pattern id="hero-cubes" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M20 8 32 20 20 32 8 20Z" stroke="currentColor" strokeWidth="1" />
                  <path d="M20 8V20H32M20 32V20H8" stroke="currentColor" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="120" height="120" fill="url(#hero-cubes)" />
            </svg>
            <svg
              className="absolute inset-y-0 right-0 hidden h-full w-full text-secondary opacity-[0.05] dark:block"
              width="120"
              height="120"
              viewBox="0 0 120 120"
              fill="none"
            >
              <defs>
                <pattern id="hero-dots" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="currentColor" />
                </pattern>
              </defs>
              <rect width="120" height="120" fill="url(#hero-dots)" />
            </svg>
          </div>

          <div className="relative max-w-[24rem]">
            <HeroFactChip
              className="absolute -left-8 -top-5 hidden md:flex"
              label={initiatives.length.toString().padStart(2, "0")}
              caption="initiatives"
              icon={<Compass className="h-3.5 w-3.5" aria-hidden />}
            />
            <HeroFactChip
              className="absolute -bottom-5 -right-6 hidden md:flex"
              label={aboutHighlights.length.toString().padStart(2, "0")}
              caption="focus areas"
              icon={<HandHeart className="h-3.5 w-3.5" aria-hidden />}
            />
            <div className="relative">
              <div
                className="absolute -inset-1 -z-10 rounded-full"
                style={{
                  background:
                    "conic-gradient(from 90deg, var(--color-sdc-red-500) 0deg 120deg, var(--color-sdc-blue-700) 120deg 240deg, var(--color-sdc-red-700) 240deg 360deg)",
                  WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
                  mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
                }}
                aria-hidden
              />
              <LogoMark
                preload
                className="logo-chip relative z-10 h-48 w-48 rounded-full bg-white p-2 shadow-card ring-8 ring-secondary-soft sm:h-52 sm:w-52 sm:p-3 lg:h-56 lg:w-56 lg:p-4"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
