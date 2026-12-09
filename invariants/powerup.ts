export type ClaimCheck = {
  caller: string;
  holder: string;
  payment: number;
  max_payment: number;
  remaining_quota: number;
  pool_balance: number;
};

export function canClaim(c: ClaimCheck): { ok: true } | { ok: false; reason: string } {
  if (c.caller !== c.holder) return { ok: false, reason: "not the holder" };
  if (!Number.isInteger(c.payment) || c.payment <= 0) return { ok: false, reason: "non-positive payment" };
  if (c.payment > c.max_payment) return { ok: false, reason: "exceeds max_payment" };
  if (c.remaining_quota <= 0) return { ok: false, reason: "quota exhausted" };
  if (c.payment > c.pool_balance) return { ok: false, reason: "insufficient pool" };
  return { ok: true };
}

/** True when remaining_quota is already at or below zero. */
export function isQuotaExhausted(c: ClaimCheck): boolean {
  return c.remaining_quota <= 0;
}

/** True when remaining_quota is strictly positive. Does not call PowerUp. */
export function isQuotaLeft(c: ClaimCheck): boolean {
  return c.remaining_quota > 0;
}

/** True when payment is larger than pool_balance. Does not call PowerUp. */
export function isPoolShort(c: ClaimCheck): boolean {
  return c.payment > c.pool_balance;
}

/** True when payment fits inside pool_balance. Does not call PowerUp. */
export function isPoolSufficient(c: ClaimCheck): boolean {
  return c.payment <= c.pool_balance;
}

/** True when canClaim would succeed (holder, payment, quota, pool). */
export function isClaimable(c: ClaimCheck): boolean {
  return canClaim(c).ok;
}

/** True when caller is the same account as holder. */
export function isHolderMatch(c: ClaimCheck): boolean {
  return c.caller === c.holder;
}

/** True when payment is larger than max_payment. Does not call PowerUp. */
export function isOverMaxPayment(c: ClaimCheck): boolean {
  return c.payment > c.max_payment;
}

/**
 * Spare under the tighter of max_payment and pool_balance, after a claim that already passes.
 * Does not rent CPU. Does not change the check object.
 */
export function paymentHeadroom(
  c: ClaimCheck
):
  | { ok: false; reason: string }
  | { ok: true; spare: number; tighter: "max_payment" | "pool_balance" | "tie" } {
  const gate = canClaim(c);
  if (!gate.ok) return gate;
  const spare = Math.min(c.max_payment, c.pool_balance) - c.payment;
  const tighter =
    c.max_payment < c.pool_balance
      ? "max_payment"
      : c.pool_balance < c.max_payment
        ? "pool_balance"
        : "tie";
  return { ok: true, spare, tighter };
}

/**
 * Quota left after one successful claim unit.
 * Does not mutate the check; does not call PowerUp.
 */
export function quotaAfterClaim(
  c: ClaimCheck
): { ok: false; reason: string } | { ok: true; remaining: number } {
  const gate = canClaim(c);
  if (!gate.ok) return gate;
  return { ok: true, remaining: c.remaining_quota - 1 };
}
