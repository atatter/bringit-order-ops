import { describe, expect, test } from "bun:test";
import {
  MoneyParseError,
  formatCents,
  formatMoney,
  parseAmountToCents,
} from "@/features/orders/money";

describe("parseAmountToCents", () => {
  test("parses integers", () => {
    expect(parseAmountToCents("0")).toBe(0);
    expect(parseAmountToCents("1")).toBe(100);
    expect(parseAmountToCents("1249")).toBe(124900);
  });

  test("parses decimals with dot and comma", () => {
    expect(parseAmountToCents("12.34")).toBe(1234);
    expect(parseAmountToCents("12,34")).toBe(1234);
  });

  test("pads single-digit fractions", () => {
    expect(parseAmountToCents("12.5")).toBe(1250);
  });

  test("rejects more than two decimals", () => {
    expect(() => parseAmountToCents("12.345")).toThrow(MoneyParseError);
  });

  test("rejects negatives, NaN, and rubbish", () => {
    expect(() => parseAmountToCents("-1")).toThrow(MoneyParseError);
    expect(() => parseAmountToCents("abc")).toThrow(MoneyParseError);
    expect(() => parseAmountToCents(Number.NaN)).toThrow(MoneyParseError);
  });

  test("accepts numeric input", () => {
    expect(parseAmountToCents(0)).toBe(0);
    expect(parseAmountToCents(7.5)).toBe(750);
  });
});

describe("formatCents", () => {
  test("renders fixed two-decimal output", () => {
    expect(formatCents(0)).toBe("0.00");
    expect(formatCents(5)).toBe("0.05");
    expect(formatCents(1234)).toBe("12.34");
    expect(formatCents(-1234)).toBe("-12.34");
  });
});

describe("formatMoney", () => {
  test("renders a known currency", () => {
    expect(formatMoney(1234, "USD")).toContain("12.34");
  });
});
