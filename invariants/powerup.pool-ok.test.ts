import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isPoolShort, isPoolSufficient, type ClaimCheck } from "./powerup.ts";

describe("isPoolSufficient", () => {
  it("is the inverse of isPoolShort for payment vs pool", () => {
    const ok: ClaimCheck = {
      caller: "alice",
      holder: "alice",
      payment: 10,
      max_payment: 100,
      remaining_quota: 5,
      pool_balance: 10,
    };
    assert.equal(isPoolSufficient(ok), true);
    assert.equal(isPoolShort(ok), false);
    const short = { ...ok, payment: 11 };
    assert.equal(isPoolSufficient(short), false);
    assert.equal(isPoolShort(short), true);
  });
});
