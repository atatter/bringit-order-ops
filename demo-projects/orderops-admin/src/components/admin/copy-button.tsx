"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface CopyButtonProps {
  value: string;
  ariaLabel: string;
  className?: string;
}

/**
 * Tiny "copy to clipboard" affordance for display-only values. The
 * baseline UI uses this for payment URLs, which are intentionally not
 * clickable navigation.
 */
export function CopyButton({ value, ariaLabel, className }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard may be unavailable (e.g. insecure context); silently
      // fail rather than throw at the user.
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={className}
      aria-label={ariaLabel}
      onClick={handleCopy}
    >
      {copied ? (
        <Check className="size-3.5" aria-hidden />
      ) : (
        <Copy className="size-3.5" aria-hidden />
      )}
    </Button>
  );
}
