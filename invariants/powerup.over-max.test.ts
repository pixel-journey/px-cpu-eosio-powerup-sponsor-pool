import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canClaim, isClaimable, isOverMaxPayment } from "./powerup.ts";

describe("isOverMaxPayment", () => {
  it("is true when payment exceeds max_payment", () => {
    const c = {
      caller: "alice",
      holder: "alice",
      payment: 200,
      max_payment: 100,
      remaining_quota: 5,
      pool_balance: 1000,
    };
    assert.equal(isOverMaxPayment(c), true);
    assert.equal(isClaimable(c), false);
    assert.deepEqual(canClaim(c), { ok: false, reason: "exceeds max_payment" });
  });
});
