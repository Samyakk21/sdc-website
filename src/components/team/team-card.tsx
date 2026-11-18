import Image from "next/image";
import { Mail } from "lucide-react";

import type { TeamMember } from "@/lib/types";

function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Social link pill using surface/secondary tokens — no hard-coded slate/brand. */
const linkClass =
  "flex h-9 w-9 items-center justify-center rounded-lg bg-surface-2 border border-border text-text transition-[background-color,border-color,color] duration-150 ease-out hover:bg-secondary hover:text-on-secondary hover:border-secondary";

export function TeamCard({ member }: { member: TeamMember }) {
  const isLead = member.lead ?? false;
  const hasImage = Boolean(member.image && member.image.trim());
  const nameInitials = initials(member.name);
  const dia = isLead ? 48 : 28; // lead tile image diameter (rem-scale via classes)
  const imageClass = `object-cover ${isLead ? "duration-300 group-hover:scale-105" : ""}`;

  return (
    <article
      className={`group relative flex h-full flex-col items-center rounded-2xl border border-border bg-surface p-6 text-center shadow-card transition-[transform] duration-150 ease-out motion-safe:hover:-translate-y-2 ${
        isLead ? "py-8" : "py-6"
      }`}
    >
      <div className="relative mx-auto mb-4 overflow-hidden rounded-full bg-surface-2 aspect-square">
        {hasImage ? (
          <Image
            src={member.image}
            alt={member.name}
            fill
            sizes={isLead ? "(max-width: 640px) 160px, 192px" : "(max-width: 640px) 96px, 140px"}
            loading="lazy"
            className={imageClass}
            style={{ width: `${dia}rem`, height: `${dia}rem` }}
          />
        ) : (
          // Initials avatar fallback when image is empty.
          <div className="flex h-full w-full items-center justify-center rounded-full bg-border text-text font-mono font-bold text-[10px] sm:text-[12px]">
            {nameInitials}
          </div>
        )}
      </div>

      <h3 className={`mb-1 ${isLead ? "text-lg" : "text-base"} font-semibold text-text`}>
        {member.name}
      </h3>
      <p className={`mt-1 text-xs sm:text-sm ${isLead ? "text-primary-text" : "text-muted"}`}>
        {member.role}
      </p>

      {member.quote ? (
        <p className="mt-3 flex-1 text-sm italic leading-relaxed text-text-muted">{`“${member.quote}”`}</p>
      ) : null}

      {member.linkedin || member.email ? (
        <div className="mt-4 flex items-center justify-center gap-2">
          {member.linkedin ? (
            <a
              href={member.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${member.name} on LinkedIn`}
              className={linkClass}
            >
              <LinkedInIcon />
            </a>
          ) : null}
          {member.email ? (
            <a
              href={`mailto:${member.email}`}
              aria-label={`Email ${member.name}`}
              className={linkClass}
            >
              <Mail className="h-4 w-4" aria-hidden />
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
