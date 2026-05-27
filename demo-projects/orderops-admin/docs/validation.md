# Validation

These are the only commands considered authoritative for "is this
change done?" Run them from `demo-projects/orderops-admin/`.

| Command             | What it covers                                              |
|---------------------|-------------------------------------------------------------|
| `bun install`       | Installs deps; required after pulling changes               |
| `bun run lint`      | ESLint with `eslint-config-next/core-web-vitals`            |
| `bun run typecheck` | `tsc --noEmit`; catches type errors the build also catches  |
| `bun test`          | Bun's built-in test runner against in-memory SQLite         |
| `bun run build`     | Production build (Turbopack) under Bun                      |

`bun run db:reset` is required when the local development database
needs to mirror the seeded baseline state, but it is not part of the
validation loop because tests use an in-memory database.

## Definition of done

A change is done when, in addition to the four commands above being
green:

- New behaviour has a behaviour-oriented test.
- New baseline UI surfaces have an empty/error state.
- New domain rules are reflected in the relevant `docs/domains/` file.
- New module boundaries or validation commands are reflected in
  `docs/architecture.md` or this document.

## Captured evidence

`docs/validation-evidence.md` records a representative run of the four
commands against the current baseline. Regenerate it when a change
materially affects the output (e.g. test count changes, new dependency
warnings, new route shape).
