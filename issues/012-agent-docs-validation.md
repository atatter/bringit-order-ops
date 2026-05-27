# 012: Add agent docs, project docs, and validation evidence

Type: AFK  
UI: No  
Status: Todo

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Add the baseline documentation and final validation pass that make the project agent-compatible without leaking the later demo task into durable project docs.

## Acceptance criteria

- [ ] Root `README.md` explains project purpose, setup, dev/test/build commands, and points to `docs/README.md`.
- [ ] `AGENTS.md` is the main project-level agent orientation file.
- [ ] `CLAUDE.md` points back to `AGENTS.md` and does not conflict.
- [ ] `docs/README.md` routes readers to scoped docs.
- [ ] Docs exist for architecture, module conventions, frontend conventions, validation, orders, payment sessions, audit, and PaymentsHub.
- [ ] PaymentsHub docs document only baseline behavior: role, session-state concepts, fake local boundary, and seeded read-only session data.
- [ ] No `docs/decisions/`, `docs/workflows/`, feature-level READMEs, local project skills, Cursor rules, or durable demo feature brief are added.
- [ ] Baseline docs, root README, AGENTS.md, and CLAUDE.md do not mention the later demo task.
- [ ] `docs/validation.md` lists only commands that actually exist and work.
- [ ] Validation evidence is captured for `bun install`, `bun run lint`, `bun run typecheck`, `bun test`, and `bun run build`.

## Blocked by

- [001: Scaffold OrderOps Admin app](001-scaffold-orderops-admin.md)
- [002: Add SQLite and Drizzle persistence](002-add-sqlite-drizzle-persistence.md)
- [003: Seed deterministic demo order data](003-seed-demo-order-data.md)
- [004: Implement order domain, CRUD services, and audit](004-implement-order-domain-and-audit.md)
- [005: Add read-only PaymentsHub boundary](005-add-read-only-paymentshub-boundary.md)
- [006: Build shadcn admin shell and theme support](006-ui-admin-shell-theme.md)
- [007: Build orders list UI with server search/filter](007-ui-orders-list.md)
- [008: Build order create/edit/delete dialogs](008-ui-order-crud-dialogs.md)
- [009: Build order detail read model UI](009-ui-order-detail-read-model.md)
- [010: Build read-only payment sessions table](010-ui-payment-sessions-table.md)
- [011: Build order audit timeline UI](011-ui-audit-timeline.md)
