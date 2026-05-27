# 006: Build shadcn admin shell and theme support

Type: AFK  
UI: Yes  
Status: Done

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Build the baseline admin shell using real shadcn/ui components and shadcn dashboard/sidebar blocks. The shell should make the app feel like an internal operations tool without adding placeholder navigation.

## Acceptance criteria

- [x] The shell starts from a shadcn dashboard/sidebar block or close shadcn equivalent.
- [x] The layout includes collapsible sidebar, app header, page title or breadcrumb area, and compact admin content area.
- [x] Sidebar includes only working navigation: `Orders`.
- [x] The shell may show the product name and fixed demo actor.
- [x] Light and dark mode are supported with `next-themes`.
- [x] A visible theme toggle is present.
- [x] Basic responsive behavior works: sidebar collapses or becomes a mobile drawer, dialogs fit mobile width, and content does not overlap.
- [x] Accessibility basics are present for shell controls and navigation.

## Blocked by

- [001: Scaffold OrderOps Admin app](001-scaffold-orderops-admin.md)
