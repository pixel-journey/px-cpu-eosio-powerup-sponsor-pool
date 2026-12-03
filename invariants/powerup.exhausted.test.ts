import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canClaim, isQuotaExhausted, quotaAfterClaim } from "./powerup.ts";

describe("isQuotaExhausted", () => {
  it("is false with quota left and true when zero", () => {
    const live = {
      caller: "alice",
      holder: "alice",
      payment: 10,
      max_payment: 100,
      remaining_quota: 3,
      pool_balance: 50,
    };
    assert.equal(isQuotaExhausted(live), false);
    assert.equal(canClaim(live).ok, true);
    assert.equal(quotaAfterClaim(live).ok && quotaAfterClaim(live).ok, true);
    const empty = { ...live, remaining_quota: 0 };
    assert.equal(isQuotaExhausted(empty), true);
    assert.equal(canClaim(empty).ok, false);
  });
});
