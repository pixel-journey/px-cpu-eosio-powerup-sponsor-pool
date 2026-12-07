import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canClaim, isClaimable, isQuotaExhausted } from "./powerup.ts";

describe("isClaimable", () => {
  it("matches canClaim for a valid holder claim", () => {
    const ok = {
      caller: "alice",
      holder: "alice",
      payment: 10,
      max_payment: 100,
      remaining_quota: 3,
      pool_balance: 50,
    };
    assert.equal(canClaim(ok).ok, true);
    assert.equal(isClaimable(ok), true);
    assert.equal(isQuotaExhausted(ok), false);

    const exhausted = { ...ok, remaining_quota: 0 };
    assert.equal(isClaimable(exhausted), false);
    assert.equal(isQuotaExhausted(exhausted), true);
  });
});
