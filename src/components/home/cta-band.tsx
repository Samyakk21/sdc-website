import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { contact } from "@/lib/content/site";

export function CtaBand() {
  return (
    <section className="bg-bg py-16 sm:py-20 reveal">
      <Container>
        <div className="rounded-2xl border border-border bg-surface-2 px-6 py-12 text-center sm:px-12 sm:py-16">
          <h2 className="mx-auto max-w-2xl text-h2 font-bold leading-display tracking-display text-text sm:text-h1">
            Get involved towards development today!
          </h2>
          <p className="mx-auto mt-4 max-w-2xl body-copy text-text-muted">
            Whether you're looking for placement support, want to contribute to our initiatives, or explore
            entrepreneurship, we've got you covered.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button href={`mailto:${contact.email}`} variant="secondary" size="lg">
              Connect with us
            </Button>
            <Button
              href="/initiatives"
              variant="outline"
              size="lg"
              className="border-border text-text hover:border-secondary hover:bg-surface-2 hover:text-text"
            >
              Explore opportunities
            </Button>
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-sm text-text-muted">
            Email us at{" "}
            <a href={`mailto:${contact.email}`} className="text-link font-medium">
              {contact.email}
            </a>{" "}
            or call{" "}
            <a
              href={`tel:${contact.phone.replace(/\s/g, "")}`}
              className="text-link font-medium"
            >
              {contact.phone}
            </a>
            .
          </p>
        </div>
      </Container>
    </section>
  );
}
