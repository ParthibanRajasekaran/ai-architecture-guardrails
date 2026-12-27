// Illustrative stand-in. This map exists so the sample has an infrastructure
// dependency for the layer rules to police. It is per-process, never evicted
// and not scoped to a caller, so it is not a safe idempotency store.
// See PaymentService for what a production version needs.
export const cache = new Map<string, string>();
