/**
 * Deterministic-prefix readable ID generation used by the application
 * services. Seed records use stable IDs such as `ord_1001`; app-created
 * records use the same readable prefix style with a base36 suffix.
 */

const BASE36 = "0123456789abcdefghijklmnopqrstuvwxyz";

function randomSuffix(length = 6): string {
  let out = "";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  for (const b of bytes) out += BASE36[b % BASE36.length];
  return out;
}

export function newOrderId(): string {
  return `ord_${randomSuffix(6)}`;
}

export function newAuditEventId(): string {
  return `evt_${randomSuffix(8)}`;
}

export function newPaymentSessionId(): string {
  return `ps_${randomSuffix(8)}`;
}
