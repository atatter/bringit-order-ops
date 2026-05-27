"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Visible theme switcher in the admin shell header.
 *
 * Uses dropdown for explicit light/dark/system rather than a quick
 * toggle because the demo audience needs the choice to be visible.
 * Mounts client-side and renders a placeholder while next-themes
 * resolves, to avoid hydration mismatch.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // next-themes can't know the resolved theme until after hydration,
  // and we want the icon to reflect the active theme. `useSyncExternalStore`
  // gives us a stable "mounted on client" flag without triggering the
  // React 19 effect/setState lint rule.
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Switch color theme"
          />
        }
      >
        {!mounted ? (
          <Sun className="size-4" aria-hidden />
        ) : theme === "dark" ? (
          <Moon className="size-4" aria-hidden />
        ) : theme === "system" ? (
          <Monitor className="size-4" aria-hidden />
        ) : (
          <Sun className="size-4" aria-hidden />
        )}
        <span className="sr-only">
          Active theme: {mounted ? (theme ?? "system") : "system"}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="size-4" aria-hidden /> Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="size-4" aria-hidden /> Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Monitor className="size-4" aria-hidden /> System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
