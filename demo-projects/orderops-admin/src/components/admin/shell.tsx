import * as React from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { ThemeToggle } from "@/components/admin/theme-toggle";

/**
 * Breadcrumb entry. The last entry is rendered as the current page.
 */
export interface BreadcrumbEntry {
  label: string;
  href?: string;
}

export interface AdminShellProps {
  children: React.ReactNode;
  /**
   * Page-specific breadcrumbs rendered to the right of the sidebar
   * trigger. Pages that don't need breadcrumbs can omit this.
   */
  breadcrumbs?: BreadcrumbEntry[];
  /**
   * Optional actions rendered on the right edge of the header (e.g. a
   * primary CTA). The theme toggle is always rendered alongside.
   */
  headerActions?: React.ReactNode;
}

export function AdminShell({
  children,
  breadcrumbs,
  headerActions,
}: AdminShellProps) {
  return (
    <SidebarProvider>
      <AppSidebar />
      {/* `min-w-0` is required because flex items default to
          `min-width: auto`, which lets intrinsic content widths (the
          orders table in particular) push the inset past the viewport.
          Without it, the page scrolls horizontally and the fixed
          sidebar overlays the inset content, hiding buttons and rows. */}
      <SidebarInset className="min-w-0">
        <header className="bg-background sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b px-3 sm:px-4">
          <SidebarTrigger className="-ml-1" />
          {breadcrumbs && breadcrumbs.length > 0 && (
            <>
              <Separator
                orientation="vertical"
                className="mr-1 data-[orientation=vertical]:h-4"
              />
              <Breadcrumb>
                <BreadcrumbList>
                  {breadcrumbs.map((entry, index) => {
                    const isLast = index === breadcrumbs.length - 1;
                    return (
                      <React.Fragment key={`${entry.label}-${index}`}>
                        <BreadcrumbItem
                          className={index === 0 ? "hidden sm:block" : ""}
                        >
                          {isLast || !entry.href ? (
                            <BreadcrumbPage>{entry.label}</BreadcrumbPage>
                          ) : (
                            <BreadcrumbLink href={entry.href}>
                              {entry.label}
                            </BreadcrumbLink>
                          )}
                        </BreadcrumbItem>
                        {!isLast && (
                          <BreadcrumbSeparator
                            className={index === 0 ? "hidden sm:block" : ""}
                          />
                        )}
                      </React.Fragment>
                    );
                  })}
                </BreadcrumbList>
              </Breadcrumb>
            </>
          )}
          <div className="ml-auto flex items-center gap-1">
            {headerActions}
            <ThemeToggle />
          </div>
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
