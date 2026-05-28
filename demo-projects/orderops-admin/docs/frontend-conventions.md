# Frontend conventions

## Components

- Prefer shadcn primitives from `src/components/ui/` (Button, Dialog,
  Sidebar, Table, Select, …). If shadcn does not provide something,
  compose project components from those primitives in
  `src/components/admin/`.
- shadcn v4 / Base UI primitives accept `render={<Element />}` where
  the old API used `asChild`. Match the file you're editing.
- Do not invent a parallel component library. If a new variant is
  needed, extend the existing primitive via class names rather than
  forking the component.

## Page shell

Every page renders inside `<AdminShell>` from
`src/components/admin/shell.tsx`. The shell handles:

- Collapsible sidebar with the `Orders` nav and the fixed demo actor
  in the footer.
- Sticky header with sidebar trigger, breadcrumb area, optional page
  actions, and the theme toggle.

Pass page-specific breadcrumbs and header actions as props. Don't
re-render the sidebar/header inside the page body.

## Theming

- Use the `class` strategy via `next-themes`, configured in
  `ThemeProvider` (`defaultTheme="system"`, `enableSystem`).
- The theme toggle dropdown is the canonical control for switching
  between Light, Dark, and System.
- Tailwind tokens in `globals.css` define both light and dark palettes;
  do not hardcode colours outside the token system unless the token
  set does not cover the case.

## Status surfaces

- All order/payment/payment statuses render through `StatusBadge` so
  the colour tint and a glyph travel together. Don't render a coloured
  pill anywhere without going through this component — colour-only
  status indicators fail accessibility basics.
- Status metadata lives in `src/features/orders/status-meta.ts` and
  `src/features/audit/event-meta.ts`. Add new entries there, not
  inline.

## Forms

- Baseline forms are uncontrolled. Use `defaultValue` + `name`, and
  read the values out of `FormData` in the Server Action.
- Validation errors come back as `{ ok: false, fieldErrors, formError
  }`. The dialog reads `fieldErrors` and renders inline messages with
  `role="alert"`.
- Show a `Loader2` spinner alongside the submit button while
  `useTransition` is pending; disable the form while pending.
- Use Sonner toasts for success notifications only
  (`toast.success("Order created")`). Errors stay near the field or
  in the dialog.

## Tables

- Wrap tables in `<div className="overflow-x-auto rounded-md border">`
  so narrow screens scroll horizontally.
- Use `text-right font-mono tabular-nums` for monetary cells.
- Use `<time dateTime={iso}>{formatted}</time>` for timestamps so the
  semantic value is preserved.

## URL-driven state

The orders list keeps its filters in `?query=…&status=…`. The page
is a Server Component that reads the awaited `searchParams` and
filters on the server. Client-side filter controls only navigate the
URL; they never own filter state.
