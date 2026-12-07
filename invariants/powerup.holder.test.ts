import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isClaimable, isHolderMatch } from "./powerup.ts";

describe("isHolderMatch", () => {
  it("is true only when caller equals holder", () => {
    const match = {
      caller: "alice",
      holder: "alice",
      payment: 10,
      max_payment: 100,
      remaining_quota: 5,
      pool_balance: 50,
    };
    assert.equal(isHolderMatch(match), true);
    assert.equal(isClaimable(match), true);
    assert.equal(isHolderMatch({ ...match, caller: "bob" }), false);
  });
});
