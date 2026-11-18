# SDC Restyle — Standing Rules (read before every restyle task)

Branch: `restyle/site` (forked from `main` on 2026-11-17). Task 1 = tokens + checkpoint only.
These rules come from the user's brief and override anything in older docs. Refer to this file
before writing code and list any deviation in the task report.

## Hard rules

1. **No new runtime dependencies.** No GSAP, Lenis, Framer Motion, Lottie, three.js, or video
   backgrounds. (Dev-only tooling that does not ship to the browser is fine.)
2. **Animate only `transform` and `opacity`.** No `backdrop-filter`, no large `blur()`, no
   animating layout properties or `box-shadow`.
3. **Never animate or fade in the LCP element** (hero text and logo or photo). Reveal effects go
   below the fold only.
4. **Every animation disabled under `prefers-reduced-motion`.**
5. **Every change works in light and dark mode.** No hard-coded `bg-white` or `text-slate-*` where
   a token exists.
6. **Reserve space for images** (`aspect-ratio` or width and height) so CLS stays under 0.1.
7. **Components stay server components unless they need real interactivity.** Decorative
   components must not read cookies, headers, or time outside a Suspense boundary (cached shell).
8. **Do not touch session or auth code, cache tags, or `proxy.ts`.**
9. **After each task:** run Lighthouse mobile on `/`, `/events`, `/team`, `/opportunities` and
   compare with the last numbers (home FCP/LCP ≈ 0.96 s, `/events` ≈ 0.93 s). Report any
   regression over 0.1 s and fix it before finishing.
10. **After each task:** run `tsc`, ESLint and `npm run build`, then update `STATE_updated.md`.

## Design direction

- Professional foundation with a fresh, youthful edge: a well-run student tech organisation, not
  a bank and not a startup landing page. Calm navy and blue base, one bright cool accent used
  sparingly, generous whitespace, confident large type, friendly short copy. Real photos of real
  students over stock imagery. Subtle polish, never flashy; crisp, quick motion; nothing
  decorative at the cost of speed.
- Clean and confident, large type, short friendly copy. No glassmorphism, neon or heavy gradients.
- Colour logic: **both brand colours appear in both themes**. Light: red primary, blue secondary.
  Dark: blue primary, red secondary.
- Page backgrounds neutral in both themes. Remove the pink tint from the light hero and the navy
  gradient from the dark hero (hero task, not tokens task). Colour appears only on elements:
  buttons, links, badges, icon tiles, accents and small dividers.
- Logo colours (sampled from `public/images/sdc-logo.svg`): bright red `#f5122b`, deep red
  `#cf2323`, navy `#021e37`, blue `#0f4a7e`. The logo sits on a white disc in both themes — keep
  the white logo-chip.

## Token structure (Task 1)

- Raw palettes are theme-independent (`--color-sdc-red-*`, `--color-sdc-blue-*` in `@theme`).
- Roles swap via semantic tokens (`--bg`, `--surface`, `--primary`, `--secondary`, …) in
  `:root` / `.dark`, exposed through `@theme inline`.
- Status colours (open, closing soon, concluded, cancelled) get their own tokens, separate from
  the brand pair. Brand red must never be the only signal for an error: pair it with an icon and
  text.
- Use semantic tokens in all new and restyled components. Leave old `.dark .bg-white` overrides
  in place until each component is migrated, then delete them.
- Contrast: `scripts/check-contrast.mjs` checks every text/background pair in both themes —
  body text ≥ 4.5:1, large text ≥ 3:1. Adjust starting values where a pair fails. The old light
  primary `#ec1c2f` with white text is ~4.4:1, so use `#d71a2b`.
- Type: keep Geist. Fluid `clamp()` scale; display/h1 weight 700–800, tracking ≈ -0.03em, line
  height ≈ 1.05. Eyebrow labels use Geist Mono, small, uppercase, wide tracking, small coloured
  dot before them. Drop Geist Mono if nothing else uses it. Body 16–18 px, 60–70ch measure.
- Shape: `rounded-2xl` cards, `rounded-full` pills and buttons, 1px hairline borders, one soft
  low-opacity shadow token.

## Checkpoint

Show palette swatches plus a button, badge and card in **both themes**, then wait for approval
before restyling anything else.
