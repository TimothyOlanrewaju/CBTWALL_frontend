# CLAUDE.md — CBTWall Frontend

CBTWall is a computer-based testing (CBT) platform for institutional examinations. These rules govern all UI work. The full design rationale is in `docs/ui-ux-design-guide.md`; read it only when a task needs more than what is here. The CBTWall frontend uses React as the frontend technology and Bootstrap for styling.

## Project structure

- Pages compose components; they don't define reusable UI themselves.
- If something is used by two or more pages, it belongs in `src/components/`. If only one page uses it, keep it beside that page until a second page needs it.

## Sources of truth (in priority order)

1. Software Requirements Specification (SRS)
2. Backend API contract
3. Approved mockups — `docs/assets/mockups/` (wireframes: `docs/assets/wireframes/`, diagrams: `docs/assets/diagrams/`)
4. This file

If they conflict, follow the higher-priority source and flag the conflict. Mockups are references, not pixel specs: implement them as responsive, working layouts.

## Hard rules (never break these)

- **Never invent business rules, statuses, permissions or data.** Statuses, navigation items, permissions and dashboard figures must come from the backend/SRS. If something is not defined there, stop and ask; do not fill gaps with assumptions.
- **Never show fabricated or placeholder statistics** in dashboards or cards. If the endpoint doesn't exist yet, render an empty or "not available" state.
- **Exam timer is server-authoritative.** Derive remaining time from backend-supplied timestamps (e.g. server end time and server "now"). Never rely only on the browser clock or a client-only countdown.
- **Never use colour as the only signal.** Every status, answered/unanswered state, and error must also have text, an icon or a shape.
- **Never show stack traces or raw backend error messages.** Map errors to user-readable messages; log details to the console in development only.
- **Never add a new dominant colour** outside the palette below without approval.
- **No duplicate components.** Before creating a component, search the component directory for an existing one and extend it.

## Design tokens

Use these as CSS variables (or the equivalent theme config). Never hard-code hex values in components.

```css
:root {
  /* Brand */
  --color-navy:        #14243A; /* sidebar, major headings, dark sections */
  --color-primary:     #2457D6; /* primary buttons, active nav, links */
  --color-accent:      #38BDF8; /* highlights, info accents (decorative only) */
  --color-bg:          #F4F7FB; /* app background */
  --color-surface:     #FFFFFF; /* cards, forms, panels */
  --color-text:        #263445; /* body text */
  --color-text-muted:  #64748B; /* secondary text */

  /* Semantic */
  --color-success:     #198754;
  --color-warning:     #F0AD4E;
  --color-danger:      #DC3545;

  /* Shape & layout */
  --radius-card:   12px;
  --radius-control: 8px;  /* buttons, inputs */
  --radius-modal:  14px;
  --sidebar-width: 260px;
  --sidebar-collapsed: 76px;
  --topbar-height: 72px;
  --card-padding:  20px;  /* up to 24px on large screens */

  --font-sans: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
}
```

### Contrast constraints (WCAG AA, checked against the palette)

- `--color-warning` (amber, 1.9:1 on white) and `--color-accent` (sky, 2.1:1) **must not be used as text or icon colour on light backgrounds.** Use them as fills with `--color-text` on top (6.5:1 and 5.9:1).
- `--color-success`, `--color-danger` and `--color-text-muted` pass on white (≈4.5:1) but **fail on `--color-bg`** (≈4.2–4.4:1). Use them for text only on white surfaces, or at ≥18.66px bold / 24px.
- `--color-primary` is safe for text and links on both white and `--color-bg`.
- White text on `--color-navy` and `--color-primary` is fine.

### Typography (Inter)

| Element | Weight |
|---|---|
| Page heading | 700–800 |
| Section heading | 600–700 |
| Card heading, buttons | 600 |
| Nav items | 500–600 |
| Body | 400 |
| Supporting text | 400–500 |

Minimum body size 14px (16px on the exam screen). Don't shrink text to make content fit; reflow it.

## Layouts

Each page uses exactly one of these. Don't mix them.

| Layout | Used for | Key rules |
|---|---|---|
| **Public** | Homepage, info pages | Public navbar, CTAs, footer. The existing homepage is the reference. |
| **Admin** | Authorised staff | Navy sidebar (collapsible, drawer on mobile), topbar, `--color-bg` content area, white cards, page title + contextual actions, breadcrumbs where useful. |
| **Candidate** | Candidate pages outside an active exam | Simple nav, profile area, exam info and instructions. No admin sidebar. |
| **Exam** | Active examination only | Separate layout. No sidebar, no general nav, no decorative elements. See below. |

### Admin navigation groups

Overview (Dashboard) · Examination Management (Examinations, Question Bank, Candidates) · Examination Operations (Attempts, Monitoring) · Reports (Results, Reports) · Administration (Settings, Profile, Logout).

This is the default grouping. The items actually shown must follow the backend access-control model. Support active highlighting, collapsed mode, mobile nav, and icon + label for every item.

## Exam screen (highest-priority UI)

Must display: exam title/ID, candidate identity, remaining time, "Question X of N", question content, response controls, Previous/Next, question navigation grid, answered/unanswered indicators, save/sync status, and the Submit action.

- **Timer:** always visible (sticky on mobile). Server-authoritative (see hard rules). Add a visual and text warning as time runs low, and announce it to screen readers with `aria-live="polite"`.
- **Navigation grid:** distinguish current, answered, unanswered and flagged-for-review (only if the backend supports flagging) with colour **plus** a second cue: border, fill vs outline, or an icon.
- **Save status:** show a persistent indicator (Saving… / Saved / Not saved – retrying / Offline). Follow the backend contract for persistence and recovery; don't invent local-storage fallback behaviour unless it's specified.
- **Network loss:** show a non-blocking banner while offline and when it reconnects.
- **Submit:** confirmation dialog showing the unanswered count → disable the button and show progress while the request runs → idempotent (no double submit) → show only the backend-confirmed outcome.
- **Responsive:** must work fully on tablets and phones. On small screens the question grid becomes a drawer or bottom sheet; the timer and save status stay visible.

## Status badges

Use the shared `StatusBadge` component (colour + text label, always).

| Status | Colour |
|---|---|
| Draft | neutral grey |
| Published | primary |
| Active, Completed | success |
| Pending, Suspended | warning (dark text on amber fill) |
| Failed | danger |
| Cancelled | neutral (or danger if the SRS treats it as an error) |

Only render statuses that the backend actually returns.

## Data, forms and feedback

**Every data-driven view handles four states:** loading, empty, error, success. A screen isn't done without all four.

**Tables:** search, pagination, filtering, sorting where useful, status badges, row actions. Keep columns few; move secondary fields to a detail view. On small screens switch to stacked cards; don't let the table overflow the viewport.

**Forms:** visible labels (not placeholder-only), required-field markers, inline field-level errors, keep values after a failed submit, disable submit while pending, and clear success/failure feedback via toast.

**Modals** are for short, focused tasks only. Complex workflows get their own page or a multi-step form. Every destructive action goes through `ConfirmDialog`.

## Accessibility checklist

Keyboard-operable controls · visible focus ring (use `--color-primary`, 2px offset) · `<label>` on every input · descriptive button text (not "Click here") · `aria-label` on icon-only buttons · AA contrast (see constraints above) · errors announced to screen readers.

## Shared components

Live in `src/components/`. Reuse or extend before creating anything new:

`PageHeader`, `Breadcrumbs`, `StatCard`, `DataTable`, `SearchInput`, `FilterPanel`, `StatusBadge`, `ConfirmDialog`, `Modal`, `LoadingSpinner`, `EmptyState`, `ErrorState`, `Pagination`, `FormField`, `Toast`.



