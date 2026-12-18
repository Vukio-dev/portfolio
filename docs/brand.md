# Brand Design System (`vukio.dev`)

Normative visual, verbal, motion, and architectural specification for Darío Martínez Kostyuk's engineering **Portfolio** (`https://vukio.dev`), verified against the living specimen at `/brand` and aligned with [`GLOSSARY.md`](../GLOSSARY.md), [ADR 0001](./adr/0001-delegate-channels-to-linktree.md), [ADR 0002](./adr/0002-decouple-brand-ui-from-domain.md), [ADR 0003](./adr/0003-git-tracked-csv-content-source.md), and [ADR 0004](./adr/0004-split-structural-and-localized-csv-tables.md).

---

## 1. Verbal Hierarchy, Language Split & Brand Mark

- **Primary identity**: Lead with **Darío Martínez Kostyuk** as the primary professional name, backed by **Vukio** (`vukio.dev`) as the technical alias and short signature.
- **Language boundary**:
  - **Public Portfolio visitor UI (`es` and `en`)**: Statically prerendered at `/es` and `/en` (with HTTP root `/` locale negotiation via `NEXT_LOCALE` and `Accept-Language`, defaulting internationally to `/en`). Visitor-facing copy, section hashes (`#proyectos` ↔ `#projects`, `#actividades` ↔ `#activities`, `#trayectoria` ↔ `#trajectory`, `#certificaciones` ↔ `#certifications`), progressive disclosure controls, accessible `aria-label` strings, homelab architecture SVG annotations, and document/Open Graph metadata (`<html lang="es">` / `es_ES` vs `<html lang="en">` / `en_US`) localize per route from 1:1 parity-validated per-locale CSV tables ([ADR 0004](./adr/0004-split-structural-and-localized-csv-tables.md)) and a zero-dependency typed UI dictionary, while technical `ProjectStatus` badges (`Self-hosted`, `Open-source`, `On Production`, `WIP`, `Archived`) and **Technology** proper names remain in English across locales.
  - **Living design specimen (`/brand`, `es` only)**: `/brand` remains exclusively in Spanish (`<html lang="es">`) without a locale switcher in `Navbar`, composed through domain-agnostic UI primitives ([ADR 0002](./adr/0002-decouple-brand-ui-from-domain.md)).
  - **Code & Ubiquitous Language (`en`)**: All TypeScript types, identifiers, CSS custom properties, and domain terms (`Portfolio`, `Vukio`, `Project`, `ProjectStatus`, `Activity`, `Trajectory`, `Milestone`, `MilestoneCategory`, `Certification`, `CertificationCategory`, `Technology`) use the English vocabulary defined in `GLOSSARY.md`.
- **Interim brand mark & replacement seam**:
  - The Linktree V-tree symbol belongs exclusively to `linktree.vukio.dev` and must never appear in `vukio.dev`.
  - `components/ui/brand-mark.tsx` is the single seam for the interim typographic wordmark (`BrandMark`: `vukio` in bold `Red Hat Display` + `.dev` in semibold `Red Hat Mono` accent green) and browser monogram (`BrandMonogram` and `renderBrandIconSvg()`, consumed by `app/icon.tsx`). Replacing the interim `v_` mark with a future custom developer SVG requires editing only `components/ui/brand-mark.tsx`.

---

## 2. Dual-Mode Perceptual `oklch()` Color System (`hue ≈ 157°`)

Derived perceptually from the foundational greens of `linktree.vukio.dev` (`oklch(0.344 0.066 157.2)` deep forest and `oklch(0.556 0.109 157.1)` medium emerald) and defined in `app/globals.css`.

### Monochrome Botanical Ramp

| Step | CSS Custom Property | Value |
| --- | --- | --- |
| `50` | `--brand-50` | `oklch(0.98 0.01 157)` |
| `100` | `--brand-100` | `oklch(0.95 0.022 157)` |
| `200` | `--brand-200` | `oklch(0.9 0.042 157)` |
| `300` | `--brand-300` | `oklch(0.82 0.078 157.1)` |
| `400` | `--brand-400` | `oklch(0.72 0.12 157.1)` |
| `500` | `--brand-500` | `oklch(0.556 0.109 157.1)` |
| `600` | `--brand-600` | `oklch(0.45 0.092 157.1)` |
| `700` | `--brand-700` | `oklch(0.344 0.066 157.2)` |
| `800` | `--brand-800` | `oklch(0.26 0.052 157)` |
| `900` | `--brand-900` | `oklch(0.2 0.032 157)` |
| `950` | `--brand-950` | `oklch(0.145 0.016 157)` |

### Semantic Dual-Mode Surfaces, Foregrounds & Accents

| Token | Light Mode (`:root`) | Dark Mode (`prefers-color-scheme: dark` / `[data-theme="dark"]`) | Role |
| --- | --- | --- | --- |
| `--bg-canvas` | `oklch(1 0 0)` | `oklch(0.145 0.016 157)` | Page canvas (luminous white / obsidian-pine) |
| `--bg-surface-1` | `oklch(0.982 0.008 157)` | `oklch(0.185 0.02 157)` | Base card and section container elevation |
| `--bg-surface-2` | `oklch(0.958 0.016 157)` | `oklch(0.225 0.024 157)` | Nested blocks, secondary controls, pill surfaces |
| `--bg-surface-3` | `oklch(0.928 0.026 157)` | `oklch(0.265 0.028 157)` | Highest progressive elevation step |
| `--bg-glass` | `oklch(1 0 0 / 0.72)` | `oklch(0.165 0.018 157 / 0.76)` | Frosted translucent `Navbar` backdrop |
| `--fg-primary` | `oklch(0.26 0.052 157)` | `oklch(0.955 0.01 157)` | Primary headings and high-contrast copy |
| `--fg-secondary` | `oklch(0.39 0.046 157)` | `oklch(0.82 0.02 157)` | Technical body prose and descriptions |
| `--fg-muted` | `oklch(0.48 0.038 157)` | `oklch(0.7 0.024 157)` | Timestamps, secondary metadata, captions |
| `--accent` | `oklch(0.45 0.092 157.1)` | `oklch(0.72 0.12 157.1)` | `.dev` suffix, eyebrow indices, accent text |
| `--accent-strong` | `oklch(0.344 0.066 157.2)` | `oklch(0.72 0.12 157.1)` | Resting fill of `primary-radial` CTA |
| `--accent-radial` | `oklch(0.495 0.112 157.1)` | `oklch(0.8 0.125 157.1)` | Expanding circular center-fill on primary CTA (≥ 4.5:1 AA against `--on-accent`) |
| `--accent-soft` | `oklch(0.556 0.109 157.1 / 0.11)` | `oklch(0.72 0.12 157.1 / 0.14)` | Translucent accent tint for pills and hovers |
| `--on-accent` | `oklch(0.985 0.006 157)` | `oklch(0.155 0.028 157)` | Accessible foreground over `--accent-strong` and `--accent-radial` |

### Color & Elevation Rules

- **Dark-mode elevation without shadows**: Communicate hierarchy in dark mode strictly via progressively lighter surfaces (`L = 0.145 -> 0.185 -> 0.225 -> 0.265`), never drop shadows.
- **Alpha-channel borders**: Every border token (`--border-subtle`, `--border-default`, `--border-strong`, `--ring-focus`) uses `oklch(... / alpha)` rather than opaque hex or solid colors so edges blend cleanly across nested surfaces and glass.
- **OKLCH gradient interpolation**: Always interpolate gradients explicitly `in oklch` (e.g., `linear-gradient(135deg in oklch, ...)` or Tailwind's `/oklch` modifier) to prevent muddy grey midpoints.
- **Monochrome + semantic statuses only**: Interactive controls and `Technologies` remain monochrome within `hue ≈ 157°` (`Badge` tones `mono` and `emerald`). Only operational tones introduce semantic status tokens:
  - `live` (`--status-live-*`): mapped from `self-hosted`, `open-source`, `production`
  - `wip` (`--status-wip-*`): mapped from `wip`
  - `archived` (`--status-archived-*`): mapped from `archived`
  Third-party brand-colored social buttons are forbidden.
- **Theme persistence**: `app/layout.tsx` sets `document.documentElement.dataset.theme` before first paint when `localStorage["theme"]` holds `"light"` or `"dark"`, falling back to OS `prefers-color-scheme`. `@custom-variant dark` in `app/globals.css` keeps both root dark tokens (`@variant dark`) and Tailwind `dark:*` utilities synchronized without duplicating token declarations.

---

## 3. Typography & Icon Stroke Calibration

- **Font families** (loaded via `next/font/google` in `app/layout.tsx`):
  - `Red Hat Display` (`--font-sans`): Display titles, section headings, navigation links, buttons, and technical prose.
  - `Red Hat Mono` (`--font-mono`): `.dev` wordmark suffix, `Technologies`, unified `Project` / `Activity` / `Milestone` period ranges, `Certification` `issuedDate` and `issuer` metadata, operational status slugs, and numbered section eyebrows.
- **Fluid `clamp()` scale**:
  - `--text-display`: `clamp(2.25rem, 1.65rem + 2.6vw, 3.75rem)` (`line-height: 1.08`)
  - `--text-h1`: `clamp(1.875rem, 1.45rem + 1.8vw, 2.875rem)` (`line-height: 1.14`)
  - `--text-h2`: `clamp(1.45rem, 1.2rem + 1.05vw, 2.05rem)` (`line-height: 1.2`)
  - `--text-h3`: `clamp(1.15rem, 1.05rem + 0.45vw, 1.375rem)` (`line-height: 1.25`)
  - `--text-body-lg`: `clamp(1.05rem, 0.98rem + 0.28vw, 1.2rem)` (`line-height: 1.6`)
  - `--text-body`: `clamp(0.96875rem, 0.94rem + 0.14vw, 1.0625rem)` (`line-height: 1.65`)
  - `--text-meta`: `clamp(0.78rem, 0.75rem + 0.12vw, 0.85rem)` (`line-height: 1.5`)
- **Optical SVG stroke calibration**: Match every icon's `stroke-width` to the adjacent text weight:
  - Regular (`400`) copy and hero ambient linework: `1.5`
  - Semibold (`600`) buttons, links, and `ThemeToggle` icons: `1.75`–`2` (`1.85` standard)
  - Bold (`700`) headings, `BrandMonogram`, and `renderBrandIconSvg()` strokes: `2.25`

---

## 4. Concentric Geometry, Layout & Media Rules

- **Nested corner math (`r_inner = r_outer - padding`)**:
  - `Surface` (`components/ui/surface.tsx`) computes `--surface-inner-radius: max(0px, radius - padding)` from its `radius` (default `28px`) and `padding` (default `20px`).
  - Nested blocks use `SurfaceInset` (`.surface-inner`), automatically inheriting concentric inner corners (`28px - 20px = 8px`, `28px - 16px = 12px`, `32px - 16px = 16px`, `32px - 8px = 24px`, `16px - 12px = 4px`).
  - Standalone interactive controls (`Button`, `Badge`, `ThemeToggle`, desktop `Navbar`) use full pills (`rounded-full` / `9999px`).
- **Dynamic viewport height**: Full-height layouts and shells use `100dvh` (`min-h-dvh` / `h-dvh`), never `100vh`.
- **Alternating `Activity` cards & botanical reserve frame**:
  - `Activities` render as a vertical stack of concentric `Surface` cards (`radius = 28`, `padding = 16` -> `r_inner = 12px` via `SurfaceInset`).
  - On `md` viewports and wider, each visible card lays out as a two-column split (~45% `16:10` media frame, ~55% copy and metadata) alternating strictly by visible card index (`0, 2, ...` place media on the left and copy on the right; `1, 3, ...` place copy on the left and media on the right). On narrower viewports, media always stacks above copy.
  - When `imageSrc` + `imageAlt` are provided, render a responsive `16:10` photograph inside `SurfaceInset` with an alpha border; when `imageSrc` is omitted, render a `16:10` botanical reserve frame inside `SurfaceInset` featuring `BrandMonogram` (`v_`), the formatted date, and the `role` · `organization` caption so the alternating visual cadence never collapses.
- **Reverse chronology & `featured` archive disclosure**:
  - `Projects`, `Activities`, and `Trajectory` `Milestones` use unified Spanish-format `startDate` (`YYYY`, `MM-YYYY`, `DD-MM-YYYY`) and optional `endDate` (omitted for single-point dates, `"ongoing"` rendered as `"{startDate} — presente"`, or a closing date `>= startDate`), ordered from active/most-recent to oldest (`"ongoing"` entries first by `startDate` ascending, followed by remaining entries by `endDate ?? startDate` descending with ties by `startDate` ascending).
  - `Certifications` require a concrete Spanish-format `issuedDate` (`YYYY`, `MM-YYYY`, or `DD-MM-YYYY`; `"ongoing"` is disallowed) and are ordered strictly in reverse-chronological order by `issuedDate` descending.
  - Production sections display `featured: true` items by default and expose an inline secondary disclosure button (`type="button"`, `aria-expanded`, `"Ver todo ({total})"` toggling to `"Mostrar destacados"`) when `featured: false` entries exist, recomputing visible `Activity` indices so left/right alternation stays continuous and adapting the `Certifications` grid column count dynamically.
- **Typographic `Certification` cards & adaptive grid**:
  - `Certifications` render on concentric typographic `Surface` cards (`radius = 28`, `padding = 20`) without thumbnail images: localized Spanish category `Badge` (`Idioma`, `Curso`, `Certificación técnica`), tabular monospaced `issuedDate`, `h3` title, monospaced `issuer`, line-break-preserving `summary`, and optional `Hito: {milestone.title}` attribution.
  - A subtly bordered footer renders only when `technologyIds`, `documentSrc`, or `credentialUrl` is present, displaying `Technology` badges and accessible secondary `Button` links (`Ver certificado (PDF)` and/or `Verificar credencial`, `target="_blank"`, `rel="noopener noreferrer"`).
  - The `#certificaciones-list` container uses a single full-width column (`grid-cols-1`) when one `Certification` is visible and switches to a two-column responsive grid (`md:grid-cols-2`) when two or more `Certifications` are visible.
- **Screenshot-free `Project` cards & optional diagrams**:
  - `Project` surfaces must look complete through typography, operational `Badge`, `Milestone` origin context, `Technologies`, and direct `Button` resource links without requiring screenshots.
  - When an optional light-background architecture diagram or product visual is embedded inside `SurfaceInset`, pair `fill-white dark:fill-surface-2` (and dual-mode SVG fills/strokes) with `mix-blend-multiply dark:mix-blend-normal` so white diagram backgrounds disappear into light mist surfaces while rendering cleanly on obsidian-pine surfaces in dark mode.
- **Horizontal carousels**: Fade overflow marquee edges using `.carousel-fade` (`mask: linear-gradient(90deg, transparent, black 15% 85%, transparent)`) paired with `.carousel-track` continuous horizontal motion (pausing on hover/focus and disabling under `prefers-reduced-motion: reduce`).
- **Hero portrait framing**: Frame Darío Martínez Kostyuk's square Linktree portrait (`public/dario-asl.jpg`) inside concentric `Surface` + `SurfaceInset` geometry (`32px - 8px = 24px`) with alpha-channel botanical borders.

---

## 5. Motion, Accessibility & Linktree CTA Contract

- **Interactive curve & press feedback**: Use `--ease-brand: cubic-bezier(0.23, 1, 0.32, 1)` with `active:scale-[0.97]` on interactive controls, neutralized via `motion-reduce:transition-none motion-reduce:active:scale-100`.
- **Blurred icon swaps**: `ThemeToggle` drives sun and moon icon visibility via CSS rules (`.theme-toggle-sun`, `.theme-toggle-moon` keyed off `@variant dark`) so dark-mode loads never flash a sun icon before hydration, fading the outgoing icon to `opacity: 0` with `filter: blur(4px)` while the incoming icon sharpens to `blur(0px)`.
- **Two-layer botanical motion (`AmbientBackdrop` + `HeroAtmosphere`)**:
  - **App-wide backdrop (`components/ui/ambient-backdrop.tsx`)**: Mounted once in `app/layout.tsx` (`fixed inset-0 z-0`) using `components/ui/micro-slats.tsx` (`ogl` WebGL2 rounded pill slats, `roundness = 0.85`, `preset = "swell"`, interactive fluid ripples and click splashes) over `backgroundColor="transparent"`, switching live via `useResolvedTheme()` between botanical light-mode `oklch(0.74 0.088 157.1 / 0.36)` -> `oklch(0.45 0.098 157.1 / 0.58)` crests and dark-mode `oklch(0.4 0.082 157.2 / 0.48)` -> `oklch(0.8 0.115 157.1 / 0.72)` mint crests, attenuated across the central reading column via a horizontal `mask: linear-gradient(90deg in oklch, ...)` (`100%` at viewport edges -> `12%` at `50%`).
  - **Hero card falling cubes (`components/ui/hero-atmosphere.tsx`)**: Adapts `linktree.vukio.dev`'s signature falling squares (`.hero-cube`, `--hero-cube-fill`, `--hero-cube-border` in `oklch(... / alpha)`), rotating and softening into rounded forms strictly inside the opening identity card (`<header>`).
  - Both layers unmount and disable completely under `prefers-reduced-motion: reduce`.
- **Exclusive radial CTA, responsive `Navbar` breakpoint & channel delegation ([ADR 0001](./adr/0001-delegate-channels-to-linktree.md))**:
  - The sticky frosted `Navbar` displays the four localized section anchors (`Proyectos` / `Projects`, `Actividades` / `Activities`, `Trayectoria` / `Trajectory`, `Certificaciones` / `Certifications`) inline at `lg` (`>= 1024px`) and switches to its collapsible menu toggle and dropdown panel below `lg` (`< 1024px`) so links never collide with the brand mark, optional `ES` / `EN` switcher slot on public **Portfolio** routes, or primary CTA on tablet viewports.
  - The expanding circular center-fill hover (`Button` `variant="primary-radial"`) is reserved exclusively for the primary `Navbar` CTA (`Redes y contacto` on `/es` and `/brand`; `Socials & contact` on `/en`) linking to `https://linktree.vukio.dev`.
  - Personal social profiles and contact links (LinkedIn, personal GitHub profile, X, Bluesky, `mailto:`) are excluded from `Portfolio` and UI components.
  - Resource and verification URLs belonging to `Vukio` (`cvUrl`), an `Activity` (`url`), a specific `Project` (`repositoryUrl`, `documentationUrl`, `deploymentUrl`), or a `Certification` (`credentialUrl`) link directly to that target and are rejected by `createPortfolio` if routed through `linktree.vukio.dev` or `linktr.ee`; optional hosted `Certification` PDFs (`documentSrc`) must be clean root-relative `/certifications/*.pdf` paths without whitespace or traversal segments.
- **Keyboard & landmark semantics**: Every interactive control exposes a high-contrast `:focus-visible` outline (`--ring-focus`), explicit `type="button"` on non-submit buttons, `aria-pressed` on `ThemeToggle`, and named landmarks (`<nav>`, `<main>`, `<header>`, `<section aria-labelledby>`).

---

## 6. Three-Tier Module Architecture & Forbidden Patterns ([ADR 0002](./adr/0002-decouple-brand-ui-from-domain.md))

Enforced statically via `no-restricted-imports` in `eslint.config.mjs`:

1. **`domain/portfolio.ts` (Pure Domain)**: Framework-free, filesystem-free, styling-free TypeScript exposing immutable domain types (`TechnologyId`, `MilestoneId`, `ActivityId`, `ProjectId`, `CertificationId`, `CertificationCategory`, `IsoYearMonth`, `PeriodEnd`, `PortfolioCsvInput`), `formatPeriod()`, `createPortfolio()`, and the zero-dependency RFC 4180 CSV constructor `createPortfolioFromCsv()`. Validates `Vukio` identity and curriculum metadata (`fullName`, `alias`, `domain`, `headline`, `bio`, `location`, `cvUrl`, `portraitSrc`, `portraitAlt`), `Technology` catalog uniqueness, reverse-chronological `Trajectory` `Milestones` (`academic`, `community`, `experience`), `Activities` (required `role`, `organization`, `summary`, optional paired `imageSrc` + `imageAlt`, optional direct `url`, optional `milestoneId`, and zero or more `Technologies`), `Projects` (required `summary`, at least one `Technology`, optional `diagram.alt`/`caption`, optional `milestoneId`, and direct HTTP(S) resource links), and `Certifications` (`language`, `course`, `technical`, concrete `issuedDate`, optional `/certifications/*.pdf` `documentSrc`, optional direct `credentialUrl`, optional `milestoneId`, and optional unique `Technologies`), plus boolean `featured` curation flags.
2. **`components/ui/*` (Domain-Agnostic Brand Primitives)**: `BrandMark`, `Navbar`, `ThemeToggle`, `Surface`, `Button`, `Badge` (`mono`, `emerald`, `live`, `wip`, `archived`), `SectionHeader`, `MicroSlats`, `AmbientBackdrop`, and `HeroAtmosphere` accept generic props and CSS tokens with zero imports from `@/domain`.
3. **`app/*` (Composition & Routing)**: Wires fonts, theme initialization, metadata, `app/icon.tsx`, the synchronous build-time CSV loader (`app/portfolio-data.ts` reading all six `data/*.csv` tables including `data/certifications.csv`), shared domain-aware presentation (`app/_components/*`), `/brand` (`app/brand/page.tsx`, `app/brand/specimen-catalog.ts`, `app/brand/cluster-topology-diagram.tsx`, `app/brand/portfolio-fixture.ts`), and production `/` (`app/page.tsx`).

### Forbidden Patterns

- Skill percentage bars (`<progress>`, `role="progressbar"`, `85%`), star ratings, or numeric self-scores on `Technology`, `Activity`, `Project`, or `Certification` items.
- Duplicating personal social links or `mailto:` addresses anywhere outside `https://linktree.vukio.dev`.
- Importing `fs`, `path`, React, Next.js, CSS, or UI modules inside `domain/`, or importing `domain/` inside `components/ui/`.
- Using `hsl()` palettes, solid opaque border colors, `100vh` full-height containers, or dark-mode drop shadows.
