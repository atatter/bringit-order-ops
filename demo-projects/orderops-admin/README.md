# OrderOps Admin

OrderOps Admin is a small but realistic internal admin tool for orders
and payment-link operations. Customer-facing payment work happens in an
external provider; OrderOps owns orders, local payment
projections, operational workflow, and audit trail.

This project is a generated, non-client, non-sensitive demo used to
exercise agent-driven workflows on a realistic codebase.

This branch includes a small demo change for validating the pull request
workflow.

## Stack

- Next.js 16 App Router + TypeScript
- Bun as package manager and runtime
- Tailwind CSS v4 + shadcn/ui (with Base UI primitives)
- SQLite via `bun:sqlite` and Drizzle ORM
- `next-themes` for light/dark mode
- `sonner` for transient notifications

## Setup

```bash
bun install
bun run db:reset    # creates ./data/orderops.db and inserts seed data
```

For the live payments demo, start the local PaymentsHub sandbox from
`../paymentshub-mock`:

```bash
bun run dev
```

OrderOps defaults to `PAYMENTSHUB_BASE_URL=http://localhost:4010`.
OrderOps and PaymentsHub both default to the fixed demo token
`demo-payments-token`. Set `PAYMENTSHUB_API_TOKEN` in `.env.local` or
the process environment only when overriding that token.

## Common commands

| Command              | Purpose                                                     |
|----------------------|-------------------------------------------------------------|
| `bun run dev`        | Run the dev server (Turbopack) at <http://localhost:3000/>  |
| `bun run build`      | Production build                                            |
| `bun run start`      | Run the production server                                   |
| `bun run lint`       | ESLint (flat config, `eslint-config-next/core-web-vitals`)  |
| `bun run typecheck`  | `tsc --noEmit`                                              |
| `bun test`           | Bun's built-in test runner                                  |
| `bun run db:generate`| Generate a Drizzle migration from `src/db/schema.ts`        |
| `bun run db:migrate` | Apply pending migrations to the local database              |
| `bun run db:seed`    | Insert the deterministic baseline seed                      |
| `bun run db:reset`   | Drop the local database, re-migrate, and re-seed            |

The local SQLite file lives at `./data/orderops.db` and is gitignored.

## Where to look next

- [`docs/README.md`](docs/README.md) — project documentation index
- [`AGENTS.md`](AGENTS.md) — agent orientation
- [`CLAUDE.md`](CLAUDE.md) — bridge for Claude Code

`docs/validation.md` lists the validation commands that must pass
before any change is considered complete.
