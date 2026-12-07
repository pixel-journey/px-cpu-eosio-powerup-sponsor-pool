import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isClaimable, isPoolShort } from "./powerup.ts";

const base = {
  caller: "alice",
  holder: "alice",
  payment: 10,
  max_payment: 20,
  remaining_quota: 2,
  pool_balance: 100,
};

describe("isPoolShort", () => {
  it("is false when the pool covers payment and true when it does not", () => {
    assert.equal(isPoolShort(base), false);
    assert.equal(isClaimable(base), true);
    assert.equal(isPoolShort({ ...base, pool_balance: 9 }), true);
    assert.equal(isClaimable({ ...base, pool_balance: 9 }), false);
  });
});
