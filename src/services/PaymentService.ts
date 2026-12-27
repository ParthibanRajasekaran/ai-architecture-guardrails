import { cache } from '../infrastructure/cache';

// Illustrative only: this shows layering, not a payments design.
// A real idempotency check needs a shared durable store with a unique
// constraint on (tenant_id, idempotency_key) so the check and write are
// atomic, a request fingerprint so a reused key with a different request is
// rejected, and an expiry with a documented retention period.
export class PaymentService {
  charge(idempotencyKey: string): string {
    const hit = cache.get(idempotencyKey);
    if (hit) return hit;
    const result = `charged:${idempotencyKey}`;
    cache.set(idempotencyKey, result);
    return result;
  }
}
