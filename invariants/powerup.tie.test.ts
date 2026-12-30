import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { paymentHeadroom, quotaAfterClaim } from "./powerup.ts";

const tied = {
  caller: "alice",
  holder: "alice",
  payment: 40,
  max_payment: 40,
  remaining_quota: 3,
  pool_balance: 40,
};

describe("equal caps are a tie, and quota counts claims", () => {
  it("has no spare when payment, max, and pool are all 40", () => {
    const head = paymentHeadroom(tied);
    assert.equal(head.ok, true);
    if (!head.ok) return;
    assert.equal(head.spare, 0);
    assert.equal(head.tighter, "tie");
    assert.deepEqual(quotaAfterClaim(tied), { ok: true, remaining: 2 });
    assert.deepEqual(quotaAfterClaim({ ...tied, payment: 1 }), { ok: true, remaining: 2 });
  });
});
