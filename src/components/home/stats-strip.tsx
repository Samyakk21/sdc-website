import { initiatives } from "@/lib/content/initiatives";
import { tracks } from "@/lib/content/tracks";
import { resources } from "@/lib/content/resources";

const STATS = [
  { label: "Initiatives", value: initiatives.length.toString() },
  { label: "Tracks", value: tracks.length.toString() },
  { label: "Resources", value: resources.length.toString() },
] as const;

export function StatsStrip() {
  return (
    <section className="bg-surface py-12 sm:py-16 border-t border-border reveal">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {STATS.map((stat) => (
            <div key={stat.label} className="border-r border-border last:border-0">
              <dt className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                {stat.label}
              </dt>
              <dd className="mt-1 text-3xl font-bold font-mono text-text tracking-tight">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
