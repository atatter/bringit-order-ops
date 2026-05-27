import { AdminShell } from "@/components/admin/shell";

/**
 * Baseline home placeholder. Issue 007 turns this into a redirect to
 * `/orders` once the orders list ships; for now it renders the empty
 * admin shell so the layout is verifiable end-to-end.
 */
export default function HomePage() {
  return (
    <AdminShell breadcrumbs={[{ label: "Home" }]}>
      <div className="text-muted-foreground flex flex-1 items-center justify-center text-sm">
        Welcome to OrderOps Admin.
      </div>
    </AdminShell>
  );
}
