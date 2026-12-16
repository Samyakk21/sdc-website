/**
 * Single source of truth for the IISER Bhopal MUN Conference.
 *
 * Everything MUN-related (copy, dates, links, positions, visibility) must be
 * read from this file. Never hardcode MUN content, dates, or URLs elsewhere.
 *
 * There are two independent tracks:
 *   1. Secretariat (organizing committee) applications: open now, with their
 *      own deadline. Only this track is time-limited by `secretariat.deadline`.
 *   2. Delegate (participant) registration: has not started yet. It opens
 *      later, with no announced date, so its status lives in `participants`.
 *
 * The MUN page, its Initiatives card, and the home strip stay live after the
 * Secretariat deadline. Only Secretariat-specific UI changes at that point.
 */

export type ParticipantsStatus = "coming-soon" | "open" | "closed";

export type MunConfig = {
  eventName: string;
  /** Compact event name for metadata titles and narrow UI (strips, cards). */
  shortName: string;
  /** Conference date, ISO 8601. `null` means "to be announced". */
  eventDate: string | null;
  secretariat: {
    /** Google Form for secretariat (organizing committee) applications. */
    applicationUrl: string;
    /** Applications close at this instant (ISO 8601, includes IST offset). */
    deadline: string;
  };
  participants: {
    status: ParticipantsStatus;
    /** Delegate registration link; `null` until it exists. */
    registrationUrl: string | null;
    /** When delegate registration opens (ISO 8601); `null` if unannounced. */
    opensOn: string | null;
    /** When delegate registration closes (ISO 8601); `null` if unannounced. */
    closesOn: string | null;
  };
  contacts: string[];
  /** Open secretariat positions, in the order they should be shown. */
  positions: string[];
  homeBanner: {
    /** Whether the home page strip is allowed to render at all. */
    show: boolean;
    /** Optional ISO instant after which the strip disappears; `null` = no cap. */
    hideAfter: string | null;
  };
  /** Public route for the MUN page. */
  route: string;
  /** Whether the Initiatives card shows its "New" tag. Set to false to hide it. */
  showNewBadge: boolean;
};

export const mun: MunConfig = {
  eventName: "IISER Bhopal Model United Nations Conference 2027",
  shortName: "IISER Bhopal MUN 2027",
  eventDate: null,
  secretariat: {
    applicationUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSerlsDy-MX1iB9ej0w8l4WlHH4vl9YyeUY9e8H5Aay830Bt3g/viewform",
    // 25 December 2026, 11:59 PM IST. Secretariat applications only.
    deadline: "2026-12-25T23:59:00+05:30",
  },
  participants: {
    status: "coming-soon",
    registrationUrl: null,
    opensOn: null,
    closesOn: null,
  },
  contacts: ["sdc@iiserb.ac.in", "iiserbmun@gmail.com"],
  positions: [
    "Under Secretary General of PR and Marketing",
    "Under Secretary General of Design",
    "Under Secretary General of Delegate Affairs",
    "Under Secretary General of Logistics and Operations",
    "Under Secretary of Technical Affairs",
    "Working Team",
  ],
  homeBanner: {
    show: true,
    hideAfter: null,
  },
  route: "/mun",
  showNewBadge: true,
};

/**
 * The overall MUN state, used to pick which message the page and home strip
 * should show.
 *
 * - "secretariat-open"      Secretariat applications are still accepting
 *                           submissions. This takes priority over everything
 *                           else while it lasts, because it is the only
 *                           action a visitor can take right now.
 * - "delegates-coming-soon" Secretariat has closed and delegate registration
 *                           has not opened yet (the current state).
 * - "delegates-open"        Delegate registration is live.
 * - "wrapped-up"            Delegate registration is closed.
 */
export type MunPhase =
  | "secretariat-open"
  | "delegates-coming-soon"
  | "delegates-open"
  | "wrapped-up";

/** True while secretariat applications are still open (strictly before the deadline). */
export function isSecretariatOpen(now: Date = new Date()): boolean {
  return now.getTime() < new Date(mun.secretariat.deadline).getTime();
}

/**
 * Resolve the current phase from the config. Secretariat openness wins while
 * it lasts; afterwards the delegate status decides.
 */
export function getMunPhase(now: Date = new Date()): MunPhase {
  if (isSecretariatOpen(now)) return "secretariat-open";
  if (mun.participants.status === "open") return "delegates-open";
  if (mun.participants.status === "closed") return "wrapped-up";
  return "delegates-coming-soon";
}

/**
 * One-line status blurb for the MUN initiative card, derived from the phase so
 * the wording never drifts from the page. Deliberately contains no dates.
 */
export function getMunBlurb(now: Date = new Date()): string {
  switch (getMunPhase(now)) {
    case "secretariat-open":
      return "Secretariat applications are open. Delegate registration coming soon.";
    case "delegates-open":
      return "Delegate registration is open.";
    case "wrapped-up":
      return "Delegate registration is closed.";
    default:
      return "Delegate registration coming soon.";
  }
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Human-readable secretariat deadline, e.g. "16 December 2026, 11:59 PM IST".
 * Computed from `mun.secretariat.deadline` so the date is never duplicated,
 * and formatted by hand (not via the host locale) so server and client output
 * always match.
 */
export function formatDeadline(): string {
  const deadline = new Date(mun.secretariat.deadline);
  // The config carries an explicit +05:30 offset, so shifting to UTC+5:30 and
  // reading the UTC parts gives the IST wall-clock time.
  const ist = new Date(deadline.getTime() + IST_OFFSET_MS);

  const day = ist.getUTCDate();
  const month = MONTHS[ist.getUTCMonth()];
  const year = ist.getUTCFullYear();
  const hours24 = ist.getUTCHours();
  const minutes = String(ist.getUTCMinutes()).padStart(2, "0");
  const meridiem = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;

  return `${day} ${month} ${year}, ${hours12}:${minutes} ${meridiem} IST`;
}
