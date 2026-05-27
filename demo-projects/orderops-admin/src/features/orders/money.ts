/**
 * Money parsing helpers.
 *
 * Money is stored as integer minor units (cents). The display layer
 * accepts a decimal string from form inputs and converts to integer
 * cents; floating-point arithmetic is not used at any stage.
 */

const DECIMAL_INPUT = /^\d+([.,]\d{1,2})?$/;

export class MoneyParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MoneyParseError";
  }
}

/**
 * Parse a user-entered amount (e.g. "1249", "1249.00", "1249,5") into
 * integer cents. Throws `MoneyParseError` for invalid input.
 */
export function parseAmountToCents(input: string | number): number {
  const raw = typeof input === "number" ? input.toString() : input.trim();
  if (typeof input === "number" && !Number.isFinite(input)) {
    throw new MoneyParseError("Amount must be a finite number.");
  }
  if (!DECIMAL_INPUT.test(raw)) {
    throw new MoneyParseError(
      "Amount must be a non-negative number with up to two decimal places.",
    );
  }
  const normalized = raw.replace(",", ".");
  const [whole, fraction = ""] = normalized.split(".");
  const padded = (fraction + "00").slice(0, 2);
  const cents = Number.parseInt(whole, 10) * 100 + Number.parseInt(padded, 10);
  if (!Number.isSafeInteger(cents)) {
    throw new MoneyParseError("Amount is too large.");
  }
  return cents;
}

/** Format integer cents back to a fixed-2-decimal string for display. */
export function formatCents(cents: number): string {
  if (!Number.isInteger(cents)) {
    throw new MoneyParseError("formatCents requires an integer.");
  }
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const whole = Math.trunc(abs / 100);
  const fraction = (abs % 100).toString().padStart(2, "0");
  return `${sign}${whole}.${fraction}`;
}

/** Format integer cents with currency symbol/code for UI display. */
export function formatMoney(cents: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(cents / 100);
  } catch {
    return `${currency} ${formatCents(cents)}`;
  }
}
