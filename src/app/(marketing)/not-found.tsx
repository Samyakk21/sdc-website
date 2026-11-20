import Link from "next/link";
import { Compass } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Brand } from "@/components/layout/brand";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col">
      <Container className="flex flex-col items-center justify-center py-24 text-center sm:py-32">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-text">
          <Compass className="h-7 w-7" aria-hidden />
        </div>
        <h1 className="mt-6 text-6xl font-extrabold tracking-tight text-text">404</h1>
        <p className="mt-3 text-lg font-medium text-text">Page not found</p>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-text-muted">
          The page you're looking for doesn't exist or may have moved. Head back home to keep exploring.
        </p>
        <div className="mt-8 flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-on-primary transition-[background-color,opacity] duration-150 ease-out hover:bg-primary-hover"
          >
            Back to home
          </Link>
          <Link
            href="/events"
            className="inline-flex items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-text transition-[border-color,background-color,color] duration-150 ease-out hover:border-primary hover:bg-surface-2 hover:text-text"
          >
            Browse events
          </Link>
        </div>
        <div className="mt-12 border-t border-border pt-8">
          <Brand />
        </div>
      </Container>
    </main>
  );
}
