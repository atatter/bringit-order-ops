import { describe, expect, test } from "bun:test";
import { createDatabase } from "@/db/client";
import { runMigrations } from "@/db/migrator";
import { seedDatabase } from "@/db/seed";
import {
  createPaymentsHubClient,
  liftSession,
  projectSession,
} from "@/integrations/paymentshub";
import type { PaymentsHubSession } from "@/integrations/paymentshub";

function setup() {
  const db = createDatabase(":memory:");
  runMigrations(db);
  seedDatabase(db);
  return { db, client: createPaymentsHubClient(db) };
}

describe("paymentshub client", () => {
  test("lists provider-shaped sessions for an order, sorted by createdAt", () => {
    const { client } = setup();
    const sessions = client.listSessionsForOrder("ord_1008");
    expect(sessions.length).toBe(3);
    const created = sessions.map((s) => s.createdAt);
    const sorted = [...created].sort();
    expect(created).toEqual(sorted);
    for (const s of sessions) {
      expect(["open", "complete", "expired", "cancelled"]).toContain(s.status);
      expect(["unpaid", "paid", "failed"]).toContain(s.paymentStatus);
    }
  });

  test("returns empty array for an order with no sessions", () => {
    const { client } = setup();
    expect(client.listSessionsForOrder("ord_1009")).toEqual([]);
  });

  test("looks up a session by provider session id", () => {
    const { client } = setup();
    const s = client.getSessionByProviderId("phs_sess_1004a");
    expect(s).toBeDefined();
    expect(s?.paymentStatus).toBe("paid");
    expect(s?.status).toBe("complete");
  });
});

describe("paymentshub projection round-trip", () => {
  test("project → lift preserves provider-shaped values", () => {
    const original: PaymentsHubSession = {
      sessionId: "phs_test_a",
      paymentLinkId: "phs_link_test_a",
      orderReference: "ord_test",
      amountMinor: 7500,
      currency: "EUR",
      status: "open",
      paymentStatus: "unpaid",
      paymentUrl: "https://pay.paymentshub.local/session/test_a",
      lastSentAt: null,
      expiresAt: "2026-06-01T00:00:00.000Z",
      createdAt: "2026-05-01T00:00:00.000Z",
      updatedAt: "2026-05-01T00:00:00.000Z",
    };
    const projected = projectSession(original, "ord_test", "ps_test_a");
    const lifted = liftSession({
      ...projected,
      // PaymentSession fields that aren't carried by NewPaymentSession defaults
      provider: projected.provider ?? "paymentshub",
      providerPaymentLinkId: projected.providerPaymentLinkId ?? null,
      lastSentAt: projected.lastSentAt ?? null,
      expiresAt: projected.expiresAt ?? null,
    } as never);
    expect(lifted.sessionId).toBe(original.sessionId);
    expect(lifted.status).toBe(original.status);
    expect(lifted.paymentStatus).toBe(original.paymentStatus);
    expect(lifted.amountMinor).toBe(original.amountMinor);
    expect(lifted.paymentUrl).toBe(original.paymentUrl);
  });
});

describe("paymentshub boundary", () => {
  test("no write methods are exposed by the client", () => {
    const { client } = setup();
    const writeMethods = ["create", "update", "delete", "send", "expire"];
    for (const m of writeMethods) {
      expect((client as unknown as Record<string, unknown>)[m]).toBeUndefined();
    }
  });
});
