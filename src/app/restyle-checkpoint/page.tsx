import type { Metadata } from "next";
import { ArrowUpRight, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Restyle checkpoint",
  robots: { index: false, follow: false },
};

const rawSwatches = [
  { name: "sdc-red-500", hex: "#f5122b", className: "bg-sdc-red-500" },
  { name: "sdc-red-600", hex: "#d71a2b", className: "bg-sdc-red-600" },
  { name: "sdc-red-700", hex: "#b4141f", className: "bg-sdc-red-700" },
  { name: "sdc-red-400", hex: "#ff5565", className: "bg-sdc-red-400" },
  { name: "sdc-blue-900", hex: "#021e37", className: "bg-sdc-blue-900" },
  { name: "sdc-blue-700", hex: "#0f4a7e", className: "bg-sdc-blue-700" },
  { name: "sdc-blue-600", hex: "#1f74bf", className: "bg-sdc-blue-600" },
  { name: "sdc-blue-500", hex: "#1a68ad", className: "bg-sdc-blue-500" },
  { name: "sdc-blue-300", hex: "#6ab0ea", className: "bg-sdc-blue-300" },
];

const semanticSwatches = [
  { name: "bg", className: "bg-bg" },
  { name: "surface", className: "bg-surface" },
  { name: "surface-2", className: "bg-surface-2" },
  { name: "border", className: "bg-border" },
  { name: "text", className: "bg-text" },
  { name: "text-muted", className: "bg-text-muted" },
  { name: "primary", className: "bg-primary" },
  { name: "primary-hover", className: "bg-primary-hover" },
  { name: "primary-text", className: "bg-primary-text" },
  { name: "primary-soft", className: "bg-primary-soft" },
  { name: "secondary", className: "bg-secondary" },
  { name: "secondary-soft", className: "bg-secondary-soft" },
  { name: "on-primary", className: "bg-on-primary" },
];

const statuses = [
  { name: "open", tone: "open" as const },
  { name: "closing soon", tone: "closing" as const },
  { name: "concluded", tone: "concluded" as const },
  { name: "cancelled", tone: "cancelled" as const },
];

function SwatchGrid({
  title,
  items,
}: {
  title: string;
  items: { name: string; hex?: string; className: string }[];
}) {
  return (
    <div>
      <p className="eyebrow">{title}</p>
      <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {items.map((item) => (
          <li key={item.name} className="min-w-0">
            <div
              className={`h-10 w-full rounded-lg border border-border ${item.className}`}
              aria-hidden
            />
            <p className="mt-1.5 truncate font-mono text-[10px] text-text-muted">{item.name}</p>
            {item.hex ? (
              <p className="truncate font-mono text-[10px] text-text-muted">{item.hex}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ThemePanel({ theme }: { theme: "light" | "dark" }) {
  const isDark = theme === "dark";
  return (
    <section
      aria-label={`${theme} theme`}
      className={`${isDark ? "dark" : "theme-light"} rounded-2xl border border-border bg-bg p-5 text-text shadow-card sm:p-7`}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-h3 font-bold tracking-display">{isDark ? "Dark" : "Light"} theme</h2>
        <p className="font-mono text-xs text-text-muted">
          {isDark ? "blue primary · red secondary" : "red primary · blue secondary"}
        </p>
      </div>

      <div className="mt-6 space-y-7">
        <SwatchGrid title="Raw palette (never swapped)" items={rawSwatches} />
        <hr className="section-divider" />
        <SwatchGrid title="Semantic tokens" items={semanticSwatches} />

        <div>
          <p className="eyebrow">Status (own tokens, icon + text)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {statuses.map(({ name, tone }) => (
              <Badge key={name} tone={tone}>
                {name}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <p className="eyebrow">Buttons</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button href="#">Primary action</Button>
            <Button href="#" variant="secondary">
              Secondary
            </Button>
            <Button href="#" variant="outline">
              Outline
            </Button>
            <Button href="#" variant="ghost">
              Ghost
            </Button>
          </div>
        </div>

        <div>
          <p className="eyebrow">Card</p>
          <Card className="mt-3 p-5 sm:p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
              <Users className="h-5 w-5" aria-hidden />
            </span>
            <p className="eyebrow mt-4">Student-led</p>
            <h3 className="mt-1 text-h3 font-bold tracking-display leading-display">
              Built by students, for students.
            </h3>
            <p className="body-copy mt-2 text-sm text-text-muted">
              A short, friendly line of body copy on the neutral surface, with a 68 character
              measure and plenty of breathing room.
            </p>
            <div className="mt-4 flex items-center gap-3">
              <Button href="#" size="sm">
                Explore <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Button>
              <Badge tone="brand">Brand accent</Badge>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

export default function RestyleCheckpointPage() {
  return (
    <main className="flex-1 bg-bg px-5 py-12 sm:px-8 lg:py-16">
      <div className="mx-auto max-w-7xl">
        <p className="eyebrow">Task 1 · Token checkpoint</p>
        <h1 className="mt-3 max-w-3xl text-h1 font-extrabold leading-display tracking-display">
          Palette, type and components
        </h1>
        <p className="body-copy mt-4 text-text-muted">
          The same semantic tokens under both themes. Raw brand palettes stay fixed; only the
          roles change. Swatches, buttons, badges and a card are shown side by side for approval.
        </p>
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
          <ThemePanel theme="light" />
          <ThemePanel theme="dark" />
        </div>
      </div>
    </main>
  );
}
