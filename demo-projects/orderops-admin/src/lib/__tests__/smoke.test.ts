import { describe, expect, test } from "bun:test";
import { cn } from "@/lib/utils";

describe("scaffold smoke", () => {
  test("cn merges tailwind classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });
});
