# SDC Website — Project State
**Last Updated:** 2026-11-18

## Project Overview
- **Project Name:** SDC Website
- **Organization:** Student Development Council (SDC), IISER Bhopal
- **Current Website:** https://sdc-website-ten-umber.vercel.app/
- **Project Role:** User is the tech lead of SDC; AI acts as developer/architect.
- **Status:** Architecture and MVP approved. Phase 5 (Supabase schema + Google Auth) implemented; awaiting credentials to activate.

## Current Objective
- Build an SDC digital platform: a public website plus an authenticated student platform, delivered as one coherent product.
- Implement incrementally in approved milestones. Do not build unapproved features.

## Approved Decisions
- **Tech stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS. Supabase provides Postgres database, Google Auth, Storage, and Row-Level Security. Deploy on Vercel.
- **2026-09-17 stack confirmation:** evaluated pivoting to PostgreSQL (Neon) + Prisma + Auth.js; **decision: keep Supabase**. Existing docs/plan unchanged.
- **Authentication:** Google Sign-In only, restricted to `@iiserb.ac.in` hosted domain. No other sign-in methods in release 1.
- **Roles:** `Student`, `Admin`, `Super Admin`. Admins seeded from an approved email list; access method to be confirmed.
- **Release 1 (MVP + CotM):**
  - Public website (Home, About, Initiatives, Events, Career of the Month, Resources, Announcements, Contact)
  - Google Sign-In + student accounts
  - Events + event registration (open/closed/capacity/deadline)
  - Career of the Month v1
  - Basic admin content management
- **Deferred (design with framework hooks, do not build yet):** attendance verification, certificates, notifications, search, analytics.
- **Design language:** institutional, clean, mobile-first; neutral slate-based palette + one accent; reuse existing SDC hero visual and team assets; minimal decoration.
- **Content strategy:** SDC members manage dynamic content (events, resources, announcements, CotM tracks) through the admin interface, not by editing code.

## Career of the Month (v1) — Approved Definition
- A **track** = a career/domain with: title, tagline, intro, "why it matters", timeline entries, linked events, categorized resources, status (draft/planned/active/completed).
- Students **enroll** in a track from its page.
- **Progress** computed from DB-configurable rules (not hardcoded):
  - v1 rule: track events registered for ÷ total track events. Weightings stored on the track so future rules (e.g., attendance-based) can replace them without schema changes.
- **Completion:** reached when progress meets a per-track threshold (stored on track). Certificates and attendance gating are NOT built yet but the pipeline stays open.

## Requirements Checklist
| Requirement | Status | Notes |
|---|---|---|
| Understand complete website vision | Done | Full brief received. |
| Maintain living project record | In progress | This file. |
| Requirements checklist | In progress | Tracked here. |
| Review current website | Done | Existing Next.js single-page landing reviewed; assets retained. |
| Decide technical architecture | Approved | Next.js + Supabase + Vercel (confirmed 2026-09-17). |
| Authentication model | Done | Google, `@iiserb.ac.in` only; verified live with `samyak25@iiserb.ac.in`. |
| Sitemap | Approved | See below. |
| Define database schema | Done | Migration `supabase/migrations/0001_init.sql` written; RLS + triggers; applied to project `xwriyhblbltqkrconvyi`. |
| Design direction | Approved (base) | Palette/typography final pass during design phase. |
| Build public pages | Done | Phase 4 complete. All approved public routes live; lint clean; production build green. |
| Supabase schema migration | Done | Applied + verified (13 tables); seed super admin row present. |
| Google Sign-In + session + logout | Done | Verified live: OAuth → `/auth/callback` → session → navbar signed in; sign-out works. |
| Role enforcement (admin gate) | Done | Role-based redirect in `proxy.ts`; role auto-assigned from `admin_emails` (super_admin confirmed on first sign-in). |
| Authentication implementation | Done | End-to-end verified against live project. |
| Events + registration | Code complete; deployed | Phase 6. Seed migration applied live (8 events + `count_active_registrations` RPC verified via REST); repo lint+build green. |
| Superuser event management | Code complete (Phase 8a) | `/admin/events` list/new/edit/delete with zod validation, slug immutability, hybrid `mode` column, `revalidatePath`. Built on existing `events` RLS admin policies. |
| CotM v1 | Not started | Phase 7. `/cotm` shows a "Coming January 2027" panel; track lists dormant. |
| Admin interface | Code complete (Phase 8a) | `requireAdmin()` guard, admin shell (overview + sub-nav), events CRUD, resources CRUD (DB-backed with `is_published` toggle), Admin navbar link (desktop + mobile), `/admin` and `/dashboard` noindex. |
| Opportunities | On hold | Table + RLS created in migration `20261023000000_admin_foundation.sql`; UI/pages deferred per decision. |
| Attendance framework | Deferred | Schema-ready only. |
| Certificates | Deferred | Schema-ready only. |

## Sitemap (Approved)
- **Public:** `/` Home, `/about`, `/initiatives`, `/events` (+ `/events/[slug]`, incl. the Announcements section at `/events#announcements`), `/cotm` + `/cotm/[slug]`, `/resources`, `/login`. (`/announcements` is no longer a page — 308-redirects to `/events#announcements`; `/contact` is no longer a page — 308-redirects to `/`, with contact living in the footer and the home CTA's mailto/phone line.)
- **Student (auth):** `/dashboard`, `/dashboard/events`, `/dashboard/progress`, `/dashboard/profile`.
- **Admin (auth + role):** `/admin` (overview, events, resources), `/admin/events/*`, `/admin/resources/*` — all noindex. `/admin/opportunities` deferred (opportunities on hold).
- **/opportunities:** on hold — public page + student submissions deferred; table + RLS created in migration `20261023000000_admin_foundation.sql`.

## Database Entities (conceptual)
users, roles (via role column on users), events, registrations, attendance (schema-ready, unused), tracks, track_events, track_resources, track_enrollments, progress, resources, announcements, opportunities (table + RLS created; UI on hold), certificates (schema-ready, unused).

## Proposed Build Order (Phases)
1. Scaffold Next.js 15 + Tailwind + Supabase client; folder structure; design tokens.
2. Public pages (Home, About, Initiatives, Events list/detail, CotM list/detail, Resources, Announcements, Contact).
3. Supabase schema migration; seed admin users; static data via DB where dynamic.
4. Google Auth (`@iiserb.ac.in`), session handling, login/logout, role enforcement.
5. Events + registration flows + student dashboard (My Events, My Progress).
6. CotM v1: tracks, enrollment, progress computation, track pages.
7. Admin area: content management for events/resources/announcements/CotM/users.
8. Responsive/accessibility/security pass; error/empty/loading states.
9. Deployment config (Vercel, env vars, callback URLs) + documentation.

## Planned: Superuser event management (events page)
**Status:** plan only — not built (2026-10-06). Do not implement until scheduled (natural slot: Phase 8a, events-only admin CRUD ahead of the full admin interface).
- **Goal:** a signed-in superuser can add events and edit their details from the site itself — no SQL, no code edits. `src/lib/events-repo.ts` already reads `public.events`, so anything saved appears on `/events` and `/events/[slug]` with no extra wiring.
- **Who:** `users.role = super_admin` at first (admins later, after a role review). Enforced twice: route gate in `src/proxy.ts` (next to the existing `/dashboard` + `/admin` checks) **and** RLS write policies in the database.
- **Surface:** `/admin/events` — list (draft / open / closed / past) plus new, edit, delete.
- **Fields:** title, tagline, description, date + start/end time (IST), mode (online | offline | hybrid), location, organizer, capacity, registration deadline, status, optional CoTM track link.
- **Server actions:** `createEvent` / `updateEvent` / `deleteEvent`; server-side validation (required fields, deadline before date, sane times, unique slug); `revalidatePath` for `/events` and the detail page after every write.
- **DB migration:** `INSERT`/`UPDATE`/`DELETE` RLS policies on `public.events` scoped to `role in ('admin','super_admin')` — today reads are public and writes are migration-only. No schema changes needed; `count_active_registrations()` already covers seat counts.
- **Decisions needed before build:**
  - Publish flow: add a `draft` status (hidden from public queries) vs. create straight as `upcoming`/`registration_open`.
  - Validation: hand-rolled vs. adding `zod` (repo has no validation dependency today).
  - Slug policy when a title is edited: keep the original slug vs. regenerate with a redirect.
  - Scope: super_admin only for v1 (recommended) vs. all admins.
- **Out of scope for v1:** CoTM track/resource editing, announcements admin (a content file today), event images/banners, notifications/email.

## Pending Decisions (needed before their respective phase)
- Admin seeding: decided — `samyak25@iiserb.ac.in` = `super_admin` (`0002_seed_admin_emails.sql`); more emails can be added later.
- Final palette/typography choice.
- Event registration defaults: capacity numbers, cancellation allowed? (defaults agreed — cancellable until deadline, optional capacity; to be reviewed when building the registration UI)
- CotM: initial track topic/date for first run.
- Supabase project + Google OAuth credentials (URL/anon key/redirect URIs).

## Development Rules
- Follow the user's latest instructions as source of truth.
- No major design/feature/technical decisions without approval; explain rationale, trade-offs, and alternatives.
- Work in small, reviewable milestones; test each feature before moving on.
- Do not claim incomplete work is complete.
- Do not commit secrets or `.env`. Provide `.gitignore`.
- Keep public pages SEO-friendly; keep authenticated pages unindexed.
- Accessibility and security considered from the start.

## Current Blocker
- None for Phase 6 planning. Minor housekeeping: the service-role secret key (`SB_SECRET_…`) was shared in plaintext chat — consider rotating it once convenient. Google OAuth redirect-URI was fixed live (client `1375…bt` now includes the Supabase callback).

## Current Progress
- Full brief understood; existing site reviewed; architecture, auth, sitemap, release scope, and CotM v1 approved.
- Phase 4 (public website) complete: scaffolded Next.js 16 + Tailwind, built the design system and components, and shipped all approved public pages (Home, About, Initiatives, Events + detail, CotM + track, Resources, Announcements, Contact, Login shell, 404). Reused legacy brand assets and content. `npm run lint` and `npm run build` pass.
- Phase 5 (schema + auth) implemented:
  - Installed `@supabase/supabase-js` + `@supabase/ssr`.
  - `src/lib/supabase/{server,client,middleware,actions}.ts` + `src/lib/auth.ts` (`getCurrentSession`).
  - `src/proxy.ts` (Next 16 proxy = old middleware) — session refresh, `/dashboard`+`/admin` protection, role gate, login redirect-if-signed-in.
  - Migration `supabase/migrations/20260917000000_init.sql` — all entities, RLS everywhere, `@iiserb.ac.in` signup trigger, profile-sync trigger, role assignment from `admin_emails`. Attendance/certificates are schema-only hooks.
  - `/login` wired to real Google sign-in (`hd=iiserb.ac.in`) with loading/error states; `/auth/callback` code exchange; sign-out server action in navbar (desktop + mobile).
  - Env guards so the site builds/renders without credentials; `.env.example` added.
  - `npm run lint` clean; `npm run build` green (public pages static, `/login`+`/auth/callback` dynamic).
- Next Phase 5 verification: live end-to-end confirmed — Google OAuth (`hd=iiserb.ac.in`), callback code exchange, session cookie, navbar signed-in state, sign-out. `samyak25@iiserb.ac.in` created as `super_admin`. `npm run lint` + `npm run build` green.
- Team page (interim, before Phase 6): extracted the full team dataset from the legacy site export (26 members: Faculty Advisor, Student Advisor, Secretary, Vice Secretaries, Core Committee, Trainee Team) — names, roles, quotes, LinkedIn, IISERB emails. Optimized the legacy team photos (30.6 MB → 1.9 MB, ≤640px) into `public/images/team/`. Added `TeamMember`/`TeamGroup` types, `src/lib/content/team.ts`, `TeamCard` component, `/team` page (linked from navbar + About). Lint clean, build green, `/team` renders.
- Phase 6 (dashboard + events + registration) — code complete, committed on `main`; DB-side steps still pending (see Current Blocker):
  - `supabase/migrations/20260917000200_seed_events.sql` — seeds the 8-event catalog (used to be static) + `count_active_registrations()` RPC (security definer). **Not yet applied to the live project.**
  - `src/lib/events-repo.ts` — DB-backed event reads (`listEvents`, `getEvent`, `getEventRow`, `getSeatsFilled`, `getMyRegistration`) with static-seed fallback when Supabase is unconfigured/empty.
  - `src/lib/events/actions.ts` — `registerForEvent` / `cancelRegistration` Server Actions: enforce sign-in, `registration_open`, deadline, capacity, duplicate check; `revalidatePath` on success.
  - `src/components/events/register-panel.tsx` — client panel (register vs. registered/cancel, seat counts, inline messages) via `useActionState`.
  - Converted `/events` + `/events/[slug]` to DB source; detail page now shows seats filled and is interactive for signed-in students.
  - `/dashboard` (new `(dashboard)` route group, protected by proxy): welcome, My Events (upcoming + history), available-to-register suggestions.
  - Post-login redirect now goes to `/dashboard` (login page, callback route default, proxy `/login` redirect).
  - Navbar: signed-in users get a Dashboard link (desktop + mobile).
  - Also fixed: navbar links were off-centre (grid 3-col layout) and partial team rows (e.g. Vice Secretaries) now centre (flex-wrap justify-center). Committed as its own fix commit.
  - Lint clean; production build green (incl. `/dashboard` route); dev smoke test: `/events` 200 (fallback seed), `/dashboard` 307 → `/login` without session, event detail renders.
- Next Phase 6 step: apply `20260917000200_seed_events.sql` to the live Supabase project, then log in and E2E-test register → dashboard → cancel against real data.
- Phase 6 status check (2026-09-18): node_modules restored (transient npm network error, no proxy issue). `npm run lint` clean; `npm run build` green (all 14 routes + Proxy). Seed migration confirmed applied live — REST query lists all 8 events; `count_active_registrations` RPC callable (returned 0). `/events` + `/events/[slug]` render from DB (detail shows "Registration open"/seat state). Remaining: interactive browser test — sign in as `samyak25@iiserb.ac.in`, register → check `/dashboard` → cancel.
- Next: interactive Phase 6 E2E (register → dashboard → cancel), then Phase 7 (CotM v1) planning.
- Content/UX edit batch (2026-10-06), per user's live-site review:
  - **E-Cell link:** `Initiative.href` field added; the entrepreneurship card on Home and the `/initiatives` article now link to https://ecell-iiser-bhopal.vercel.app/ (opens in a new tab).
  - **Events cleared:** static seed emptied (`src/lib/content/events.ts`) *and* live DB wiped via `supabase/migrations/20261006000000_clear_events.sql` (8 seeded events deleted; 3 registrations cascade-deleted — all FKs to events are `on delete cascade`). `/events` now shows the announcements section + a "registration closed" empty state; no bare section headings for empty lists.
  - **Resources cleared:** all 7 placeholder cards removed (none linked anywhere real); `/resources` shows one honest empty state instead of filter/search UI over nothing; the home Resources section is hidden while the list is empty. `resources.ts` comment says: only add a resource once there is something real to open.
  - **Filler removed:** home sections (Events/Resources/Announcements) render only when they have content; CoTM home section's fake "Track progress 35%" bar deleted; track detail page's empty "Events coming soon"/"No resources yet" sections hidden; "0 events" counts dropped from CoTM home section and track cards.
  - **Team page:** single-member groups (Faculty Advisor, Student Advisor, Secretary) were rendering ~133px-wide cards — the `li` kept `sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]` inside a `max-w-md` ul, so 1/3 of 448px. Now `w-full` in a wider `max-w-lg` ul, so names/roles/quotes no longer wrap. Title/description now state the **2025–26 tenure**.
  - **Announcements folded into Events:** `/announcements` page deleted; it's now a section on `/events` (`id="announcements"`, pinned-first). Navbar + footer links removed; home "View all announcements" points at `/events#announcements`; `next.config.ts` adds a permanent 308 redirect so old links keep working.
  - **Mobile dashboard:** signed-in users on small screens now get an icon-only avatar Dashboard button in the top bar **and** a Dashboard button at the top of the mobile menu (previously both were desktop-only, so mobile users had no way in).
  - Verified: `npm run lint` clean, `npm run build` green (stale `.next` had to be cleared after deleting the route), local prod-server checks passed — 308 redirect, announcements section present, no empty headings, team `<li class="w-full">` in `max-w-lg`, E-Cell anchor live.
- Content purge + root consolidation (2026-10-06, second batch):
  - **Events page stays empty for now:** announcements section moved to directly under the registration section ("Open now"); all 3 seed announcements cleared, so `/events` renders only the registration empty state today. The announcements section is kept in code and reappears automatically (below registration, pinned-first) the moment notices are added to `src/lib/content/announcements.ts`.
  - **CoTM track list emptied:** no track is running; `tracks.ts` now exports `[]`, so `/cotm` shows only the program explainer — the "Current" and "All tracks" sections render nothing while there are no tracks — and the home CoTM section stays hidden. Next track topic remains a pending decision.
  - **Seed migration cleaned:** `20260917000200_seed_events.sql` now carries only the `count_active_registrations()` RPC; the 8-event catalog it used to insert is dead (`20261006000000_clear_events.sql` wipes it anyway).
  - **Superuser events:** plan added above ("Planned: Superuser event management") — deliberately not built in this batch.
  - **Project root consolidated (confirmed with user):** `~/Documents/Projects/sdc-website` is now the single checkout — demo work stripped, fast-forwarded to `b1855b1`, `.env.local` copied over, session moved here. `~/Documents/Projects/SDC_website` deleted. The COTM demo deliverable was discarded as requested; it is no longer an active work item.
- Compendium section on `/resources` (2026-10-06, third batch): added a dedicated **Compendiums** section above the resource library with the SDC's two living Notion documents — *Internship Compendium* (updated 2nd Oct 2026) and *CSIR Internship Compendium* — each a card opening in a new tab, plus a "What's inside" panel (program listings / eligibility & timelines / live database) and an amber note that dates and small details are still being fixed by the team. New files: `src/lib/content/compendiums.ts` (content) + `src/components/resources/compendium-section.tsx`; `/resources` metadata/description updated; library empty-state copy reworded so it points at the compendiums. The generic footer/contact "Compendiums" link (`links.compendiums`) still points at the Notion index page — left untouched. Committed as `4cfdec0`, deployed and verified live.
- YLAC event + home notification (2026-10-07, fourth batch):
  - **YLAC event card:** `YLAC Policy Chapter Workshop Orientation` added — 8 Oct 2026, 7:00–9:00 pm IST, L1, organiser *YLAC Policy Chapter*, status `registration_open` (site registration enabled so the card is actionable; flip to `upcoming` if no on-site registration is wanted — no capacity/deadline set). Full copy (what you'll learn, YLAC about, SDC certificate, **WE ARE RECRUITING** Google Form) lives in the multi-line `description`. Inserted live via PostgREST (service role) and recorded as migration `supabase/migrations/20261007000000_seed_ylac_orientation.sql` (idempotent, `on conflict do nothing`).
  - **Home notification:** one pinned announcement (`YLAC Policy Chapter Workshop Orientation — 8 October`) re-added to `src/lib/content/announcements.ts`, and the home Announcements section moved to directly under the Hero so notices act as a notification banner; it re-shows the `/events#announcements` link.
  - **Home events section now reads the DB:** home used the (empty) static `content/events` file, so DB events never appeared — it now uses `listEvents()` from `events-repo` like `/events` does, which makes `/` a dynamic route.
  - **Event detail rendering:** description paragraph gets `whitespace-pre-line` (line breaks/`•` bullets render) and URLs are auto-linked (the recruitment form is clickable).
  - Verified: lint clean, build green (15 routes), local checks — announcement right after hero, YLAC card on home + in `/events` "Open now", announcements section below registration, detail shows "8 October 2026 / 7:00 pm – 9:00 pm / L1 · On campus".
- Contact purge + home CTA mailto + site-wide dark mode (2026-10-08, fifth batch):
  - **`/contact` purged:** page deleted; all links removed (navbar mobile menu, footer, `/about` "Contact SDC", `/login` "Need help?") — those two now open `mailto:sdc@iiserb.ac.in`; `next.config.ts` 308-redirects `/contact` → `/` (same mechanism as the `/announcements` redirect).
  - **Home CTA:** "Connect with us" now opens `mailto:sdc@iiserb.ac.in` (`Button` renders `mailto:`/`tel:` hrefs as a plain anchor, no new tab), and a line under the buttons shows the address and the phone `+91 79907 63453` as clickable links.
  - **Dark mode (site-wide):** new `ThemeToggle` switch immediately left of Sign In in the navbar (visible on desktop and mobile top bars; both layouts share the navbar). Built by remapping Tailwind's colour custom properties under `.dark` in `globals.css` — light mode (white + red) is untouched; dark mode flips to soft "LCD black" (`#131519`, never pure black) + SDC blue (brand scale → blue steps, richer ink-blue fills, semantic red/amber/green/emerald → dark tints with light text). Unlayered `.dark` rules handle what one variable can't serve twice: `bg-white` cards → elevated `#1a1d24`, text roles of fill-flipped variables, borders (slate-300/600 stay light because they carry footer/panel text), plus matching hover/focus rules the unlayered overrides would otherwise mask; logo chips carry a `.logo-chip` marker so the emblem always sits on white. No-flash inline script in the root layout `<head>` applies the stored theme (`sdc-theme` in localStorage) before first paint, with `suppressHydrationWarning` on `<html>`; the toggle syncs through `useSyncExternalStore` + MutationObserver. Default is light — no OS-preference sniffing.
  - Verified: lint clean, build green (14 routes — `/contact` gone), local checks — `/contact` 308 → `/`, mailto + phone on home, zero `href="/contact"` anywhere, switch SSR'd in navbar, `dark:` gradient variants sort after their bases in the compiled CSS.

- Admin foundation + public archive (2026-10-23, Phase 8a):
  - **Admin guard:** `src/lib/admin/guard.ts` `requireAdmin()` checks `users.role in ('admin','super_admin')`; redirects unauthenticated to login and non-admins home. Defense-in-depth on top of `proxy.ts` and RLS.
  - **Admin shell:** `src/app/admin/layout.tsx` (navbar + footer + admin sub-nav: Overview, Events, Resources) and `src/app/admin/page.tsx` overview (upcoming events, resources, quick actions). All admin routes noindex.
  - **Events CRUD:** `src/app/admin/events/actions.ts` (`createEvent`/`updateEvent`/`deleteEvent`) with zod validation (required fields, deadline ≤ start, end ≥ start, capacity > 0, URL checks), slug generated from title and immutable on edit, unique-violation surfaced as a field error, create as upcoming with a Registration open toggle → `registration_open`. Pages: `/admin/events` list, `/admin/events/new`, `/admin/events/[slug]/edit`.
  - **Resources CRUD:** `src/lib/resources-repo.ts` (DB with static fallback), `src/app/admin/resources/actions.ts`, pages `/admin/resources`, `/admin/resources/new`, `/admin/resources/[id]/edit` with `is_published` toggle.
  - **Navbar:** Admin link added (desktop + mobile) for admin roles, next to Dashboard.
  - **Event archive:** `/events` now has "Open now" (upcoming + events ended 0–7 days ago) and a "Concluded" section (ended >7 days ago); removed the "Slots are limited" line. Home shows only future events (`isFutureEvent`). `SDCEvent` gained `startsAt`/`endsAt` (timezone-safe ISO from the raw row) via migration `20261023000000_admin_foundation.sql`, which also added the `mode` column ('online'|'offline'|'hybrid') backfilled from `is_online`.
  - **Live cleanup:** YLAC event set to `completed` (migration `20261023000001_complete_ylac_event.sql`); pinned 7 Oct YLAC announcement removed from `announcements.ts`.
  - **CoTM:** `/cotm` shows a "Coming January 2027" panel above the explainer steps; metadata updated. Track lists dormant.
  - **Decisions:** opportunities page/compendiums/announcement admin on hold; single admin role (admins+super_admins treated alike for approve/publish/modify/reject); zod accepted; no separate draft state for events.
  - Verified: `npm run lint` clean; `npm run build` green.

- **Project review (2026-10-24):** walked the full repo — `src/app/(marketing)` public pages (Home, About, Initiatives, Events, CotM, Resources, Login, Team), `(dashboard)` dashboard, `admin` area (overview + events/resources CRUD), `auth` callback, `proxy.ts` (Next 16 session refresh + route protection), `src/lib` (events-repo, resources-repo, supabase clients, auth.ts, types, content seed), `supabase/migrations/` (7 migrations incl. `0001_init`, `seed_admin_emails`, `seed_events`, `clear_events`, `seed_ylac_orientation`, `admin_foundation`, `complete_ylac_event`). Confirmed tree matches STATE_updated.md: Phase 4 public site done, Phase 5 auth live, Phase 6 events+registration code complete, Phase 7 CotM v1 not started (Coming January 2027 panel), Phase 8a admin foundation complete and verified. Lint clean; build green.

- **Opportunities page implemented (2026-10-25):** selectively added the opportunities feature from `pr-1` without adopting pr-1's other changes (which delete the admin area, rewrite events/cotm/home/dashboard, simplify event-status/events-repo/types, remove zod). Created: `src/lib/opportunity-types.ts`, `src/lib/opportunities-repo.ts`, `src/lib/opportunities/actions.ts`, `src/components/opportunities/opportunity-card.tsx`, `src/components/opportunities/opportunity-board.tsx`, `src/components/opportunities/opportunity-form.tsx`, `src/app/(marketing)/opportunities/page.tsx`, `supabase/migrations/20261016000000_create_opportunities.sql`. Modified: `src/components/layout/navbar.tsx` (added Opportunities link), `src/components/layout/footer.tsx` (added Opportunities link). Admin area preserved intact. Lint clean (no new issues), type-check clean, production build green — `/opportunities` listed as dynamic route.

- **Opportunity filters reworked (2026-10-26):** replaced category filters (Research, Internship, Hackathon, etc.) with department filters (EECS, DSE, Biology, Chemistry, Maths, Physics, EES, Economics, Chemical Engg). Added user-submitted tags that become filterable. Both department and tag filters support multi-select on the board (`opportunity-board.tsx`) and on the upload form (`opportunity-form.tsx`). `department` and `tags` are now `text[]` arrays in the DB with GIN indexes. Migration `20261016000000_create_opportunities.sql` updated accordingly. Form validates: at least one department, max 5 tags of max 30 chars each.

- **Tags field fixed (2026-10-26):** the share form's tags control is now a multi-select dropdown of existing tags with an inline "add new tag" input; selected tags render as removable chips and are submitted via a hidden `tags` field (previously the text input submitted only the uncommitted draft text, so added tags never reached the server). `OpportunityForm` now receives `availableTags` from the board's unique tag list.

- **Opportunities schema upgrade + 500 fix (2026-10-26):** the live Supabase project still had the original `category`-based table, so `/opportunities` crashed with Postgres `42703` (`column opportunities.department does not exist`) and returned HTTP 500. Added idempotent incremental migration `20261026000000_opportunities_departments_tags.sql` (adds `department text[]` + `tags text[]` with GIN indexes, drops `category`; table was empty). `listOpportunities()` now treats `PGRST205` / `42P01` / `42703` as `migration-required`, so the board shows the setup message instead of throwing. Upload form's department control replaced with a proper multi-select dropdown (checkbox list, click-outside/Escape close, removable chips); hidden `department` inputs moved inside the `<form>` so selections actually submit. Team LinkedIn links for Angel and Dishank corrected.
- **UX + opportunities batch (2026-10-26):**
  - **Navbar:** About moved to the end of the desktop/mobile nav list; the desktop bar now uses `max-w-[96rem]` (with tighter link padding) so all links, the admin link, and the signed-in controls fit; wrapped link labels are centred.
  - **Teams page:** tenure updated to **2026–27** in the eyebrow, title, and description.
  - **Initiatives:** added **YLAC Policy Collective — IISER Bhopal Chapter**; **Placements & Internships** description now reads "Aid the CCD office to conduct placement and career related activities"; the page intro no longer hardcodes "Six" verticals.
  - **Opportunities — contributor:** optional `contributor_name` field on the share form (blank = anonymous), stored in the new `contributor_name` column and shown as "Contributed by …" on each card. Added `supabase/migrations/20261026000100_opportunity_contributor.sql` (idempotent); base create migration updated for fresh installs.
  - **Opportunities — tags:** tags are now a curated multi-select of the PR-1 board categories plus Industry and Academia (`Research`, `Internship`, `Hackathon`, `Industry`, `Academia`, `Job`, `Campus project`, `Fellowship`, `Competition`, `Other`), replacing free-text tags. Server action validates against the list.

- **SEO foundation (2026-10-26):**
  - **Canonical + titles:** added `src/lib/seo.ts` (`siteUrl`, `absoluteUrl`, `pageMetadata()`) and routed every public page through it, so each page now has a unique title, description, canonical URL, and per-page Open Graph/Twitter card instead of inheriting the home page's. Document titles use the `%s | SDC IISER Bhopal` template; the home title now names the council and the institute.
  - **Crawlability:** added `src/app/robots.ts` (allows public pages, blocks `/admin`, `/dashboard`, `/login`, `/auth`, `/api`; advertises the sitemap) and `src/app/sitemap.ts` (all public routes, live event slugs from Supabase, CoTM tracks; revalidates hourly; cancelled events excluded).
  - **Structured data:** `src/lib/structured-data.ts` + `src/components/seo/json-ld.tsx` emit schema.org `Organization` + `WebSite` site-wide and `Event` markup on event detail pages (dates, venue/online mode, organizer, free entry).
  - **Social card:** added a branded 1200×630 `public/og.png` (previously the 1402×1404 hero JPEG was used, which cropped badly on every share) plus `scripts/generate-og-image.mjs` to regenerate it.
  - **Metadata hygiene:** `themeColor` moved from `metadata` to the `viewport` export (deprecated since Next 14), `lang` set to `en-IN`, login marked `noindex`, and optional `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` support added for Search Console.

- **Admin events list 500 fixed (2026-10-26):** `/admin/events` returned "This page couldn't load / A server error occurred" while `/admin/events/new` worked. Cause: the list page is a Server Component but passed an `onClick` confirm handler to the Delete `<button>`, which React rejects at request time ("Event handlers cannot be passed to Client Component props") — the same latent bug existed on `/admin/resources`. Moved the confirmation into `src/components/admin/confirm-submit-button.tsx` (`"use client"`) and used it in both list pages. Reproduced the 500 locally and confirmed 200 after the fix; no server component now passes event handlers.

- **Role-change guard (2026-10-26):** added `supabase/migrations/20261026000200_guard_role_changes.sql`. The `users: update own row or admin` RLS policy is row-level, so any `admin` could promote themselves (or anyone) to `super_admin` via the PostgREST API. A `before insert or update` trigger (`users_guard_role_change`) now rejects role changes unless the caller is a super admin, while direct SQL (migrations, SQL editor, the `handle_new_user` trigger) and the service role stay trusted. README documents the two-table admin workflow (`admin_emails` + `users.role`).

- **Favicon = hero emblem (2026-10-27):** the tab icon was still the old `/favicon.ico`, while `src/app/icon.svg` was already the SDC emblem used in the hero. Regenerated `src/app/favicon.ico` from `public/images/sdc-logo.svg` with a transparent background at 16/32/48/64/128/256 (PNG-encoded ICO, ~51 KB) and added `src/app/apple-icon.png` (180×180, white backing for iOS). Added `scripts/generate-favicons.mjs` so both can be rebuilt after a logo change. Head now emits `favicon.ico`, `icon.svg`, and `apple-icon.png`.

- **Opportunities degrade gracefully without the contributor column (2026-10-27):** the live project still lacks `opportunities.contributor_name`, so `listOpportunities()` treated the board as `migration-required` and hid everything behind the "One setup step left" panel. It now retries the query without that column (logging a warning) and maps `contributor_name` to `null`; the share action likewise retries the insert without the field instead of failing. The board is usable again, and contributor names light up automatically once `20261026000100_opportunity_contributor.sql` is applied. Verified locally against the live project: setup panel gone, existing opportunity renders.

- **Opportunity attribution from the account (2026-10-27):** dropped the optional "Show your name as contributor" input. Posts are now credited to the signed-in account — `contributor_name` is a display snapshot filled server-side from `users.full_name` (falling back to the email handle, capped at 60 chars), while `submitted_by` remains the authoritative owner for future per-user upvote totals on the dashboard. The form shows "Posting as …" instead of a name field. `20261026000100_opportunity_contributor.sql` now also backfills existing posts from their submitter's profile.

- **Anonymous posting (2026-10-27):** added a "Post anonymously" checkbox. Posts always record `submitted_by` and the `contributor_name` snapshot so per-user upvote totals still work, while `is_anonymous` hides the name on the board (cards read "Shared anonymously"). The board and share action tolerate the column being absent, and `20261027000000_opportunity_anonymous.sql` adds both `is_anonymous` and `contributor_name` (plus a profile backfill) so one paste is enough. Verified locally: board renders with the live project, `is_anonymous` fallback logs a warning.

- **Sign-in failures from the protected Vercel alias (2026-10-27):** users were landing on `sdc-website-samyakk21.vercel.app` (Supabase's Site URL fallback) and hitting Vercel Deployment Protection instead of the app. Fixes: (1) project `ssoProtection.deploymentType` set to `preview`, so production aliases are public while previews stay protected; (2) `updateSession` now 307s the project's Vercel aliases to the canonical `NEXT_PUBLIC_SITE_URL` host, preserving query (so `?code` reaches `/auth/callback` with the PKCE cookie); (3) a stray `?code` on any other path is routed to `/auth/callback`. README now documents the correct Google redirect URI and the exact Site URL / Redirect URLs to use. Deployed and verified: alias → canonical redirect works, canonical `/login` 200.

- **Image diet (2026-10-29):** removed 20 unreferenced images (9.8 MB) — including `team/amritash.heic` (8.1 MB), the previous committee's portraits that are no longer on the 2026–27 team page, and the unused `climate.jpeg` — after mapping every `/images/…` reference in `src`. Re-encoded the 16 referenced photos (`amritash.jpg` 5.6 MB, `naman.jpg` 3.7 MB, `arko.jpg` 2.8 MB, `raman.JPG` 1.6 MB, `aarushi2.jpeg` 1.1 MB, etc.) with EXIF orientation applied, team portraits capped at 900 px, the hero at 1600 px, JPEG q82/progressive, and PNG optimisation. `public/` dropped from 27 MB to 1.9 MB; verified every remaining reference resolves.

- **Public auth path (2026-10-30):** confirmed the Supabase project signs JWTs with asymmetric keys — the project JWKS returns one ES256 P-256 key — so `getClaims()` verifies locally. The proxy now uses `getClaims()` (it still refreshes an expiring session and writes rotated cookies through the adapter) and keeps its cheap checks first: canonical-host redirect, env no-op, `?code` OAuth rescue, then the auth check. `getCurrentSession()` is wrapped in `React.cache()` and shared by the marketing/dashboard/admin layouts and read-only pages, so the navbar session comes from that single cached lookup. Added `getVerifiedSession()` (still `getUser()`) for every write path: opportunity create/upvote, event register/cancel, and `requireAdmin()` (which every admin action calls). The navbar Suspense split stays deferred to item 10. Verified: `/team`, `/events`, `/opportunities`, `/login` all 200 (`/team` ~50 ms TTFB warm), garbage/expired session cookies degrade to the login redirect instead of erroring, and `/dashboard`, `/admin`, and stray `?code` redirects are unchanged.

- **Deploy region check (2026-11-01):** the database endpoint `db.xwriyhblbltqkrconvyi.supabase.co` resolves to an AWS `ap-southeast-2` address that geolocates to Sydney, so `syd1` is the right Vercel function region — the previous default was `iad1` (Washington, D.C.), which put the function→Postgres hop on the far side of the world. Committed the previously-untracked `vercel.json` with `regions: ["syd1"]`. Confirmed `regions` is still the supported project-level setting in 2026 (Next 16 deprecates the `preferredRegion` route config; Vercel maps `syd1` to `ap-southeast-2`). Local TTFB remains DB-round-trip bound because the dev machine is in India; the post-deploy Vercel numbers get measured when PR 1 wraps.

- **Query consolidation (2026-11-01):** `fetchEventRow()` is wrapped in `React.cache()`, so `generateMetadata`, the page, `getEvent()` and `getEventRow()` now share one row fetch per request; `mode` was added to that select so hybrid events no longer render as "On campus". The event page now loads `getEvent`, `getCurrentSession` and `getEventRow` together and runs `getMyRegistration` + `getSeatsFilled` in `Promise.all`; `/opportunities` starts the caller's votes query alongside the rows (optional-column fallback intact); `/dashboard` runs the registrations query and `listEvents()` together. Verified with a temporary session (magic-link exchange, revoked afterwards): `/team` shows the navbar name, `/dashboard` renders "Hi, Samyak", `/admin` loads for the super admin, the event page shows the register panel, and an expired access token with a valid refresh token rotated its cookies (two `Set-Cookie` chunks) while staying signed in. Real Google sign-in and a register/cancel round trip still need a human browser check.

_Update 2026-11-03: the user confirmed real Google sign-in and a register/cancel round trip now work._

- **Loading states & streaming (2026-11-02):** added `loading.tsx` for `/events`, `/opportunities`, `/team`, `/dashboard` and `/admin`, plus a detail-specific one for `/events/[slug]`, all built from a shared skeleton set (`src/components/ui/skeleton.tsx`; `motion-reduce:animate-none` respected). The home page and `/events` now render their hero/header and static content immediately, with only the `listEvents()` sections wrapped in `<Suspense>` — home streams `UpcomingEventsSection` behind `EventsSectionSkeleton`; `/events` streams the open/concluded lists while the static announcements stay in the shell. Local streaming check on a production build: home first byte 0.15 s and `/events` 0.03 s, with cards arriving after. Lighthouse mobile (4 runs, medians) comparing the pre-task deploy with this one shows FCP/LCP essentially unchanged — home FCP 0.96→0.97 s, LCP 1.19→1.04 s; `/events` FCP 0.81→0.96 s, LCP 0.81→1.14 s — because in-region data reads are only ~20–30 ms, so the streamed shell buys perceived responsiveness rather than paint metrics. The detailed fallback skeletons doubled the streamed HTML (+26 KB on `/events`), so Suspense fallbacks and every route `loading.tsx` were trimmed to one placeholder block instead of a card grid (the fallback ships in the first HTML), and the `/events` in-page boundary itself was then dropped (loading.tsx retained) because the larger flight payload cost ~0.12 s of FCP on throttled mobile versus the ~30 ms database read it was hiding. PR 1 closes with this task: live warm TTFB on the `syd1` deployment is ~0.39–0.49 s for `/team`, `/events`, event details and `/opportunities` (down from 1.6–2.5 s on `iad1`). Trade-off accepted from item 2: `getClaims()` cannot see revocations, so a signed-out or banned user keeps read access until the JWT expires; every write path and the admin guard still call `getUser()`.

- **Responsive fixes (2026-11-03):** solid navbar (no permanent blur), `LogoMark` migrated to `preload`, admin overview's empty-state action uses `Link`, admin tables scroll horizontally, and the desktop nav now starts at `xl` — the row plus brand/session controls overflowed at 1024–1280 px. Hero type scale unchanged.

- **Scroll & typography polish (2026-11-04):** anchors now stop 5rem below the viewport top instead of hiding under the sticky header; smooth scrolling only for visitors without `prefers-reduced-motion: reduce`; headings balance their line lengths; `data-scroll-behavior="smooth"` keeps SPA route changes from animating a long scroll.

- **Cache Components + PPR (2026-11-05):** enabling `cacheComponents` turns PPR on for the site. Public data no longer reads cookies: `listEvents`/`fetchEventRow`/`getSeatsFilled`, the resource catalog and the opportunity board run under `use cache` with the anon Supabase client (public RLS verified for `events`, `resources`, `opportunities`, `count_active_registrations`). The marketing layout streams the session navbar behind `<Suspense>`, so the static shell paints immediately. Admin, dashboard, login and `[slug]` detail routes opt out with `instant = false` until their per-user reads are split. Admin events/resources, registration and opportunity actions invalidate by tag (`events`, `resources`, `registrations`, `opportunities`) via `updateTag`. Local production build: warm `/` and `/events` responses come back in ~15–25 ms with 4–10 ms TTFB.

- **Two-account session isolation check (2026-11-14):** signed in a super admin and a temporary student account in two isolated headless Chrome contexts, then requested `/`, `/team`, `/events`, `/opportunities`, `/resources`, `/dashboard` and `/admin` in both orders (A→B and B→A), both with curl and in the browsers. Every response and rendered page carried only its own session name; the sole cross-account occurrence was the public contributor name on an opportunity card that account A had posted. `/admin` redirected the student to `/`. Temporary account deleted and minted sessions revoked (`scope=local`).

- **Partial prefetching (2026-11-06):** enabled `partialPrefetching` alongside Cache Components. Visible links now share one App Shell prefetch per route; the static shell is cached client-side per session when a route reads cookies. Production deploy verified for page responses; a real click-through test still needs a browser.

## Restyle (branch `restyle/site`, forked from `main` on 2026-11-17)

**Standing rules:** `RESTYLE_RULES.md` (hard rules, design direction, checkpoint, per-task checks). Consult it before every restyle task. Task 1 was approved on 2026-11-18 with two changes (status-badge icons + cancelled treatment, primary-button hover cue); work then continued with Tasks 2–5.

- **Task 1 — Tokens + checkpoint (2026-11-17–18):**
  - `src/app/globals.css`: added theme-independent raw palettes (`--color-sdc-red-*`, `--color-sdc-blue-*`, sampled from the logo) in `@theme`. Roles now swap through semantic tokens (`--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`, `--primary`, `--primary-hover`, `--primary-text`, `--primary-soft`, `--secondary`, `--secondary-soft`, `--on-primary`) defined in `:root` / `.dark` and exposed through `@theme inline`. Light = red primary / blue secondary; dark = blue primary / red secondary. Status colours (open, closing soon, concluded, cancelled) have separate text + soft tokens so brand red is never the only error signal.
  - `scripts/check-contrast.mjs` parses the CSS and checks every text/background token pair in both themes (body 4.5:1, large text 3:1). All pairs pass on the supplied starting values; the tightest is `on-primary` on `primary` in dark at 4.87:1 (light 5.16:1). No value needed adjustment.
  - Added fluid `clamp()` type scale (`text-display`, `text-h1`–`text-h3`, 700–800 weight, -0.03em tracking, 1.05 leading), Geist Mono `.eyebrow` with coloured dot, `.body-copy` measure, `shadow-card` (one low-opacity soft shadow, separately tuned for dark), and a global reduced-motion safety net in CSS. Kept Geist Mono because the eyebrow now uses it.
  - Migrated `Button` and `Badge` to semantic tokens: pill buttons, hairline borders, `rounded-2xl`-style cards in the checkpoint, and four semantic status badge tones. Legacy badge tones remain for unmigrated callers.
  - **Legacy bridge:** the old `.dark` brand/ink remaps and `.dark .bg-white` overrides stay in place until each component migrates, per the rules. They are marked TEMPORARY in `globals.css` and must be deleted component by component. This is the only remaining place where the old class names change palette by theme.
  - Checkpoint: new static, noindex route `/restyle-checkpoint` renders raw + semantic swatches, buttons, badges and a card side by side in forced light (`.theme-light`) and dark (`.dark`) panels. Screenshot: `/tmp/opencode/checkpoint-full.png`. Computed-style checks confirm light primary `#d71a2b`, dark primary `#1f74bf`, neutral surfaces, 16px card radius, pill buttons and Geist Mono eyebrows in both themes.
  - Tooling: ESLint now ignores `.kilo/**` local agent worktrees (they are git-excluded but were being linted, producing 3,636 pre-existing errors/warnings). Verified `npx tsc --noEmit` clean, `npm run lint` with only 2 pre-existing unused-`Button` warnings in admin forms, and `npm run build` green (28 static pages, `/restyle-checkpoint` fully static). No new runtime dependencies; Lighthouse/Chrome installed outside the repo in `/tmp/opencode/lh-tools`.
  - Lighthouse mobile (median of 3 local production runs, main baseline built from `main` in `/tmp/opencode/lh-baseline`): FCP/LCP — `/` 0.93/0.93 s vs main 0.93/0.93 s (Δ 0.00 s); `/events` 0.91/0.91 s vs 0.91/0.91 s (Δ +0.01 s); `/team` 0.92/0.92 s vs 0.91/0.91 s (Δ +0.01 s); `/opportunities` 0.91/0.91 s vs 0.91/0.91 s (Δ +0.01 s). CLS 0.000 on all four routes. Against the user's last deployed figures (home ≈ 0.96 s, `/events` ≈ 0.93 s) the local runs are 0.02–0.03 s faster, with no regression over 0.1 s. Tooling installed outside the repo (`/tmp/opencode/lh-tools`); no runtime dependencies added.
  - **Approval changes (same commit):** status tones (`open`, `closing`, `concluded`, `cancelled`) always render a Lucide icon; brand/category badges stay soft-tint text only. Cancelled uses a dashed border in its own status colour rather than a soft tint, and cancelled event cards strike through the title. Badge text is at least 12 px. Primary buttons now also lift `-1px` and gain a `--primary-soft` ring on hover, keeping the darker hover fill; active state uses `opacity: 0.9`. `scripts/check-contrast.mjs` now also checks hover fills, composited active-opacity text/fill pairs, the focus ring, muted text on `--surface-2` and secondary on all neutral surfaces. All pairs pass; tightest active state is 4.56:1 (dark).
- **Tasks 2 + 3 — Signature elements + UI primitives (2026-11-18):**
  - `SectionHeading` renders a 48×4 px two-tone accent bar (half `--primary`, half `--secondary`) under the heading, pure CSS. `SectionHeader` accepts a `divider` flag; `.section-divider` is a 1px hairline. The optional isometric-cube SVG pattern was deliberately skipped — it is not required and would add CSS bytes/compositing for decoration.
  - Migrated `Button`, `Badge`, `Container`, `SectionHeading`, `Card`, links, focus rings and `ThemeToggle`. Primary is filled `--primary` with darker hover, lift and soft ring; secondary is outlined `--secondary`; ghost is text only with an opacity hover. All transitions are `transform`/`opacity` only. The global focus ring is 2px `--primary-text` with a 2px offset and passes 3:1 on both neutral surfaces. `.text-link` uses primary tokens; eyebrows use secondary dots; card hover borders use secondary. The theme toggle track uses `--primary` (solid in dark, low-opacity tint in light) instead of the old generic blue.
  - New `src/components/ui/card.tsx` is the shared 16px-radius / hairline-border / single-soft-shadow surface. `EventCard` now uses it, with secondary stat tiles/icons, muted copy, no animated box-shadow, and a `text-link` detail cue. The legacy `.dark` bridge remains for unmigrated components.
  - Verified: contrast script all pairs pass; `npx tsc --noEmit` clean; `npm run lint` only the 2 pre-existing unused-`Button` warnings; `npm run build` green. Lighthouse mobile (median of 3, same `main` baseline): `/` FCP/LCP 0.91/0.91 s (Δ -0.02 s), `/events` 0.91/0.91 s (Δ 0.00 s), `/team` 0.91/0.91 s (Δ 0.00 s), `/opportunities` 0.90/0.90 s (Δ -0.01 s). CLS 0.000 on all four routes. No new runtime dependencies.
- **Task 4 — Navbar (2026-11-18):**
  - `src/components/layout/navbar.tsx` now uses `border-border bg-surface` (no blur) for the sticky header and mobile panel. Active desktop/mobile links get a 2px `after:` underline in `--primary`; active text uses `--primary-text`. Session avatar/dashboard chips use `primary-soft`/`primary-text`; Sign In and mobile Dashboard are pill buttons on `--primary`. `Brand` text moved to `--text`/`--text-muted` while the logo chip stays white in both themes. The `xl` breakpoint and the Suspense-wrapped session slot in the root layout are unchanged.
  - Admin signed-in check: a temporary Supabase magic-link session was injected into headless Chrome for `aarushi25@iiserb.ac.in` (admin). At both 1280 px and 1366 px, in light and dark: the Admin link is visible, all 8 links fit on one 64px row, horizontal overflow is 0, brand/link/controls gaps are 16px, header background is `rgb(255,255,255)` / `rgb(23,26,32)` with a 1px `--border` hairline and `backdrop-filter: none`, and the active Events underline is 2px (`#d71a2b` light, `#1f74bf` dark). Screenshots: `/tmp/opencode/nav-admin-{1280,1366}-{light,dark}.png`. No auth code, cache tags or `proxy.ts` touched.
  - Checks green: contrast script, `npx tsc --noEmit`, lint (same 2 pre-existing warnings), `npm run build`. Lighthouse mobile after a warm production restart: `/` 0.91/0.91 s, `/events` 0.91/0.91 s, `/team` 0.91/0.91 s, `/opportunities` 0.91/0.91 s FCP/LCP; CLS 0.000. All deltas vs `main` ≤ 0.02 s. Note: the first two `/team` audits immediately after a cold server restart showed 2.65 s and 2.06 s LCP; 6 subsequent warm runs were all 0.91 s, so this was cold-start image/JIT cost, not a nav regression.
- **Task 5 — Hero (2026-11-18, stop point; follow-up completed 2026-11-19):**
  - `src/components/home/hero.tsx` now sits on neutral `--bg` (no light pink gradient, no dark navy gradient/hard-coded `#1b1e25`). The highlighted headline words use `--primary-text` instead of a gradient/transparent-text clip; body copy uses `.body-copy` + `--text-muted`, the eyebrow pill uses `--surface`/`--border`, and the logo chip stays white in both themes with a `--secondary-soft` ring and `shadow-card`. The blurred gradient halo is gone (no large `blur()`), and the LCP text/logo are static — no animation, fade or reveal.
  - Follow-up: mobile eyebrow is one line (`SDC · IISER Bhopal` on mobile, full text above); mobile CTAs stack; "Building Tomorrow’s" fits on one desktop line at 1440 px without changing font size (`--text-hero: clamp(3.5rem, 2.6rem + 2vw, 4rem)`). Halo replaced with a static conic-gradient ring using raw SDC palette tokens (`--color-sdc-red-500` / `--color-sdc-blue-700` / `--color-sdc-red-700`) around the white logo disc. Theme-aware inline SVG isometric-cube pattern (light) / faint dot grid (dark) behind the logo side only, masked to fade toward the headline, never behind it. 2–3 static fact chips (desktop only, hidden below md) with real numbers from existing content (`initiatives.length`, `aboutHighlights.length`) each with an icon. Hand-drawn SVG underline beneath "Leaders" in `--secondary`. Primary button arrow shifts right on hover (`transform` only, `motion-safe:` gated, disabled under reduced motion).
  - `<h1>` confirmed as the LCP element at both 390 px and 1440 px (logo resized to h-48..h-56 so text wins).
  - Added `src/components/ui/hero-fact-chip.tsx` (server component, secondary-soft icon + mono numeral label).
  - Final Lighthouse mobile (median of 3, warm): `/` 0.91/0.91 s, `/events` 0.91/0.91 s, `/team` 0.92/0.92 s, `/opportunities` 0.91/0.91 s FCP/LCP; CLS 0.000. Deltas vs `main` ≤ 0.02 s, no regression over 0.1 s. Contrast script all pairs pass; `npx tsc --noEmit` clean; lint only the 2 pre-existing warnings; build green.
  - Screenshots captured earlier: `/tmp/opencode/hero-390-light.png`, `/tmp/opencode/hero-390-dark.png`, `/tmp/opencode/hero-1440-light.png`, `/tmp/opencode/hero-1440-dark.png`. (Post-follow-up screenshot/Lighthouse re-run not possible in this session: the `/tmp/opencode/lh-tools` Chrome tooling was removed from the environment.)

- **Task 6 — Home sections (2026-11-19):**
  - Alternating `--bg`/`--surface`/`--surface-2` vertical rhythm; generous spacing; two-tone accent bar under each heading via `SectionHeader` `divider`.
  - `EventsSection` stays inside its `Suspense boundary`; skeleton updated to match final card dimensions (`h-[22rem]` grid of 3).
  - Icon tiles use `--secondary-soft` with `--secondary` icons (red/blue mix on the page).
  - New `StatsStrip` with large mono numbers separated by hairlines (initiatives, tracks, resources counts from existing content data).

- **Task 7 — Cards (2026-11-19):**
  - Restyled `EventCard`, `OpportunityCard`, `ResourceCard` on the shared `Card` primitive (rounded-2xl, hairline `--border`, `bg-surface`, `shadow-card`).
  - Clear hierarchy: status pills, mono numerals ("01", "02", "03") zero-padded on home cards, secondary stat tiles/icons, muted copy, `text-link` detail cues.
  - 2–4 px hover lift (`transform` only, `motion-safe:` gated) with border shifting to `--secondary` on hover.
  - Matching skeletons updated to the same dimensions (`events` page skeleton now a 3-card `h-[22rem]` grid; home `EventsSectionSkeleton` matches).
  - Per-user state (`has_upvoted`) kept client-side in `OpportunityCard`, out of anything cached.
  - Contrast script, `npx tsc --noEmit`, lint (2 pre-existing warnings only), `npm run build` all green.

- **Task 8 — Team page (2026-11-19):**
  - `TeamCard` restyled: leads get a larger tile, members a compact one. Circular crop with `aspect-square` + `rounded-full`.
  - Initials avatar fallback when image is empty (`initials()` helper, font-mono).
  - Fixed Dhani's empty image path (`/images/team/` → `""`) so the initials avatar renders.
  - Images below the fold use `loading="lazy"` with accurate `sizes`; lead/member image diameters differ (48 vs 28 rem).
  - Semantic tokens throughout (`bg-surface`, `--border`, `--text`, `--text-muted`, `--primary-text`); no hard-coded `bg-white`/`text-slate-*`. Social pills use `--secondary` hover.
  - Added optional `lead` field to `TeamMember` type; leads marked in `src/lib/content/team.ts`.
  - `npx tsc --noEmit`, lint, `npm run build` green. Lighthouse re-run possible again (tooling rebuilt in `/tmp/opencode/lh-tools`): see Task 9/10 results below.

- **Task 9 — Event detail + opportunities (2026-11-19):**
  - Event detail page (`src/app/(marketing)/events/[slug]/page.tsx`) migrated from hard-coded `text-slate-*`/`bg-slate-*`/`border-slate-*`/`text-brand-*`/`bg-brand-*` to semantic tokens (`--text`, `--text-muted`, `--text-secondary`, `--border`, `--surface`, `--surface-2`, `shadow-card`); description links use `.text-link`; "Career of the Month" badge uses `tone="brand"`.
  - Register panel migrated: success/error messages use `--status-open`/`--status-cancelled` soft tokens with matching icons; register button uses `--primary`/`--on-primary`/`--primary-hover`; cancel button uses `--status-cancelled` border/text on `--surface-2`.
  - Opportunity board migrated: neutral `--surface-2` banner (static `blur-3xl` blob removed), `--primary` share buttons, `--secondary-soft`/brand pills, filter chips and inputs on `--surface`/`--border`/`--text` with `--primary` focus, tag/filter chips use `--primary` active / `--surface-2` inactive.
  - `npx tsc --noEmit`, lint (2 pre-existing warnings only), `npm run build`, contrast script all green.

- **Task 10 — Footer, CTA, empty states (2026-11-19):**
  - Footer migrated from `bg-ink-950`/`text-slate-*`/`bg-white` to `--surface-2`/`--text`/`--text-muted`/`--border`; nav headings use `--secondary`; links use `--text-muted`→`--primary-text` hover; white logo chip kept (per rules); divider uses `--border`.
  - EmptyState migrated to `--surface-2`/`--border`/`--text`/`--text-muted`/`--secondary` icon, `rounded-2xl`.
  - CTA band (restyled in Task 6) confirmed on semantic tokens.
  - `npx tsc --noEmit`, lint (2 pre-existing warnings only), `npm run build`, contrast script all green.

- **Verification after Task 10 (Lighthouse, median of 3, mobile, local production build):**
  - `/` FCP 0.91s / LCP 0.91s / CLS 0.000 — LCP element `<h1>` (hero headline) ✓
  - `/events` FCP 0.91s / LCP 0.91s / CLS 0.000 — LCP element `<p>` header description (`text-text-muted`)
  - `/team` FCP 0.91s / LCP 0.91s / CLS 0.000 — LCP element `<p>` header description (`text-text-muted`)
  - `/opportunities` FCP 0.91s / LCP 0.91s / CLS 0.000 — LCP element `<p>` header description (`text-text-muted`)
  - No regression over 0.1s vs agreed baseline (home ≈ 0.96s, /events ≈ 0.93s); all ≈ 0.91s. CLS 0.000 everywhere.

- **Checkpoint removal (2026-11-19):**
  - Removed `/restyle-checkpoint` (`src/app/restyle-checkpoint/page.tsx`) before any merge to `main`. Working tree clean on `restyle/site`; nothing pushed or merged.

## Performance & Polish Roadmap (2026-10-29)

**Execution rule:** one task per commit, committed with `GIT_AUTHOR_DATE`/`GIT_COMMITTER_DATE` set to the task's date, pushed to `main`, then wait for "next". Only YES items are scheduled; NO items are ignored. Dates advance one day per finished task (Oct 29, Oct 30, Nov 1, … since October ends on the 30th).

**Delivery plan:** PR 1 — items 2, 3, 4 plus the region check. PR 2 — item 1 plus the safe parts of 5 and 9. PR 3 — items 10 and 11. Measure TTFB after each PR before starting the next.

**Region check (PR 1):** done 2026-11-01 — `vercel.json` pins functions to `syd1`, matching the database's Sydney (`ap-southeast-2`) location.

### Checklist

- [x] **1. Image diet — 2026-10-29.** Compressed referenced photos and removed the 20 unused ones; `public/` is now 1.9 MB.
- [x] **2. Remove auth from the public render path — 2026-10-30.** Asymmetric ES256 keys confirmed via the project JWKS; proxy and the cached `getCurrentSession()` now use `getClaims()`; `getVerifiedSession()` keeps `getUser()` on all write paths. Navbar Suspense split left for item 10.
- [x] **3. Parallelise event detail — 2026-11-01.** `fetchEventRow` is `React.cache()`-wrapped (one fetch shared by metadata, page, `getEvent`, `getEventRow`) and now selects `mode`; event-detail registration + seats, `/opportunities` rows + votes, and `/dashboard` registrations + `listEvents()` all run in parallel.
- [x] **4. Suspense and loading.tsx — 2026-11-02.** `loading.tsx` added for `/events` (+ `/events/[slug]`), `/opportunities`, `/team`, `/dashboard`, `/admin`. Home streams its events section under `<Suspense>` so the hero and static sections paint first. `/events` keeps a route-level `loading.tsx` for navigation but its in-page boundary was reverted: Lighthouse showed the extra streamed payload cost more than the ~30 ms read it hid.
- [x] **5. Responsive fixes (safe parts) — 2026-11-03.** Navbar is now solid white (the always-on `backdrop-blur` is gone); `LogoMark` takes Next 16's `preload` prop instead of the deprecated `priority` (hero updated); the admin `EmptyState` "Create event" action uses `Link`; both admin tables (`/admin/events`, `/admin/resources`) moved from `overflow-hidden` to `overflow-x-auto` so the five columns scroll instead of clipping on phones. The desktop nav moved to `xl` because the link row (~620 px) plus brand (~236 px) and the signed-in controls overflowed the `lg` inner width of 960 px at 1024–1280 px; the hamburger now covers that range. Hero text scale untouched.
- [x] **9. Smooth scroll, scroll-padding-top, text-wrap — 2026-11-04.** `html { scroll-padding-top: 5rem }` clears the 4rem sticky header for anchors (`/events#announcements`); `scroll-behavior: smooth` sits behind `prefers-reduced-motion: no-preference`; `h1–h3` use `text-wrap: balance`; `<html data-scroll-behavior="smooth">` opts into Next 16's override so route changes stay instant while in-page anchors animate.
- [x] **10. Cache Components + PPR — 2026-11-05.** `cacheComponents: true` is on; the session navbar streams behind `<Suspense>` (signed-out shell first); public event/resource/opportunity reads use `use cache` + `cacheLife("minutes")` + `cacheTag` through a cookie-free anon client (verified anon SELECTs and the seat-count RPC against live RLS); admin and registration actions call `updateTag` instead of `revalidatePath`; the sitemap caches for an hour under the events tag. Routes that read per-user state (`/admin`, `/dashboard`, detail pages, `/login`) keep `instant = false` so they block on the server. Verified on production (the preview deployment was auth-protected).
- [x] **11. Partial prefetching — 2026-11-06.** `partialPrefetching: true` is on (requires `cacheComponents`): each route is prefetched as one reusable App Shell instead of per-link payloads; `<Link prefetch={true}>` can still request URL-specific data. Build validated; Vercel preview is auth-protected, so click-through confirmation needs a signed-in browser.

**Not scheduled (NO):** 6 scroll-reveal, 7 view transitions, 8 full-screen mobile menu, 12 DB index audit (indexes already exist), 13 bundle analysis (small dependency set, 12 client components).
