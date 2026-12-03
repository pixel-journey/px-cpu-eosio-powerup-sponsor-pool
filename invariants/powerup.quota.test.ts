import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canClaim, paymentHeadroom, quotaAfterClaim } from "./powerup.ts";

const base = {
  caller: "alice",
  holder: "alice",
  payment: 10,
  max_payment: 50,
  remaining_quota: 3,
  pool_balance: 100,
};

describe("quotaAfterClaim", () => {
  it("drops from 3 to 2 when claim is allowed", () => {
    assert.equal(canClaim(base).ok, true);
    assert.deepEqual(quotaAfterClaim(base), { ok: true, remaining: 2 });
    const head = paymentHeadroom(base);
    assert.equal(head.ok, true);
    if (head.ok) assert.equal(head.spare, 40);
  });
});
