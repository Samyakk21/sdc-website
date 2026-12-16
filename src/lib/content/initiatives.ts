import type { Initiative } from "@/lib/types";
import { mun } from "@/lib/mun";

export const initiatives: Initiative[] = [
  {
    slug: "placements-internships",
    title: "Placements & Internships",
    shortTitle: "Placements",
    description:
      "Aid the CCD office to conduct placement and career related activities",
    status: "active",
  },
  {
    slug: "carma",
    title: "CARMA (Career Magazine)",
    shortTitle: "CARMA",
    description:
      "Stay ahead with curated content on tech, career advice, and industry insights all at one place.",
    status: "active",
  },
  {
    slug: "career-talks",
    title: "Career Talks & Orientations",
    shortTitle: "Career Talks",
    description:
      "Learn from seniors, industry leaders, and alumni who have achieved what you aspire to.",
    status: "active",
  },
  {
    slug: "mun",
    title: "IISER Bhopal Model United Nations (MUN) Conference",
    shortTitle: "MUN",
    description:
      "To cultivate a generation of informed, empathetic, and dynamic leaders.",
    status: "active",
    // Internal route, so the card links through next/link instead of a new tab.
    internalHref: mun.route,
    isNew: mun.showNewBadge,
  },
  {
    slug: "ylac-policy-collective",
    title: "YLAC Policy Collective (IISER Bhopal Chapter)",
    shortTitle: "YLAC Policy",
    description:
      "A student-led chapter of the YLAC Policy Collective, building public-policy awareness through dialogue, research, and civic engagement.",
    status: "active",
  },
  {
    slug: "alumni-network",
    title: "Alumni Network & Institute Outreach",
    shortTitle: "Alumni Network",
    description:
      "Building networks of alumni and bringing external opportunities directly to campus.",
    status: "active",
  },
  {
    slug: "entrepreneurship-cell",
    title: "Entrepreneurship Cell",
    shortTitle: "E-Cell",
    description:
      "Turn your ideas into reality with support, mentorship, and resources. Explore the world of startups and innovation.",
    status: "active",
    href: "https://ecell-iiser-bhopal.vercel.app/",
  },
];

export const aboutHighlights = [
  {
    title: "Industry Connected",
    description: "Direct access to recruiters, mentors, and industry professionals.",
  },
  {
    title: "Student First",
    description: "Every initiative designed with your success and growth in mind.",
  },
  {
    title: "Always Active",
    description: "Year-round programs ensuring continuous learning and opportunities.",
  },
];

export const aboutStatement =
  "SDC is the driving force behind student development at our institute. We're not just another council. We're your partners in growth, connecting the dots between where you are and where you want to be.";