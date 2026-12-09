import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isClaimable,
  isQuotaExhausted,
  isQuotaLeft,
  type ClaimCheck,
} from "./powerup.ts";

const base: ClaimCheck = {
  caller: "alice",
  holder: "alice",
  payment: 10,
  max_payment: 50,
  remaining_quota: 2,
  pool_balance: 100,
};

describe("isQuotaLeft", () => {
  it("is the complement of isQuotaExhausted", () => {
    assert.equal(isQuotaLeft(base), true);
    assert.equal(isQuotaExhausted(base), false);
    assert.equal(isClaimable(base), true);
    const empty = { ...base, remaining_quota: 0 };
    assert.equal(isQuotaLeft(empty), false);
    assert.equal(isQuotaExhausted(empty), true);
    assert.equal(isClaimable(empty), false);
  });
});
