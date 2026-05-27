# OrderOps Admin Baseline Issues

Source PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

These local issues break the OrderOps Admin baseline into independently grabbable implementation slices. UI work is marked explicitly and split away from non-UI platform/domain work where practical.

## Status

| Issue | Title | Type | UI | Status | Blocked by |
|---|---|---|---|---|---|
| [001](001-scaffold-orderops-admin.md) | Scaffold OrderOps Admin app | AFK | No | Done | None |
| [002](002-add-sqlite-drizzle-persistence.md) | Add SQLite and Drizzle persistence | AFK | No | Done | 001 |
| [003](003-seed-demo-order-data.md) | Seed deterministic demo order data | AFK | No | Done | 002 |
| [004](004-implement-order-domain-and-audit.md) | Implement order domain, CRUD services, and audit | AFK | No | Done | 002, 003 |
| [005](005-add-read-only-paymentshub-boundary.md) | Add read-only PaymentsHub boundary | AFK | No | Done | 002, 003 |
| [006](006-ui-admin-shell-theme.md) | Build shadcn admin shell and theme support | AFK | Yes | Done | 001 |
| [007](007-ui-orders-list.md) | Build orders list UI with server search/filter | AFK | Yes | Done | 004, 006 |
| [008](008-ui-order-crud-dialogs.md) | Build order create/edit/delete dialogs | AFK | Yes | Done | 004, 006, 007 |
| [009](009-ui-order-detail-read-model.md) | Build order detail read model UI | AFK | Yes | Todo | 004, 005, 006 |
| [010](010-ui-payment-sessions-table.md) | Build read-only payment sessions table | AFK | Yes | Todo | 005, 009 |
| [011](011-ui-audit-timeline.md) | Build order audit timeline UI | AFK | Yes | Todo | 004, 009 |
| [012](012-agent-docs-validation.md) | Add agent docs, project docs, and validation evidence | AFK | No | Todo | 001-011 |

## State Legend

- `Todo`: not started.
- `In Progress`: currently being implemented.
- `Blocked`: waiting on another issue or decision.
- `Done`: acceptance criteria completed and validation evidence captured.

## Notes

- Baseline docs and app code must not mention the later demo task. The later task belongs only in task-specific context supplied after the baseline exists.
- Payment sessions are seed-only and read-only in the baseline UI.
- UI issues should use real shadcn/ui components and shadcn blocks where applicable.
