import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildDelegateBw,
  buildUndelegateBw,
  powerupIsNotDelegatebw,
  undelegateIsNotInstantLiquid,
} from "./delegatebw.ts";

describe("delegatebw", () => {
  it("builds stake shapes and refuses bad quantities", () => {
    const ok = buildDelegateBw({
      from: "alice",
      receiver: "bob",
      stakeNetQuantity: "1.00000000 WAX",
      stakeCpuQuantity: "2.00000000 WAX",
      transfer: false,
    });
    assert.equal(ok.ok, true);
    if (ok.ok) {
      assert.equal(ok.action.name, "delegatebw");
      assert.equal(ok.action.data.transfer, false);
    }

    assert.equal(
      buildDelegateBw({
        from: "alice",
        receiver: "bob",
        stakeNetQuantity: "1.0 WAX",
        stakeCpuQuantity: "0.00000000 WAX",
        transfer: false,
      }).ok,
      false
    );

    assert.equal(
      buildDelegateBw({
        from: "alice",
        receiver: "bob",
        stakeNetQuantity: "0.00000000 WAX",
        stakeCpuQuantity: "0.00000000 WAX",
        transfer: true,
      }).ok,
      false
    );

    const un = buildUndelegateBw({
      from: "alice",
      receiver: "alice",
      unstakeNetQuantity: "0.50000000 WAX",
      unstakeCpuQuantity: "0.00000000 WAX",
    });
    assert.equal(un.ok, true);
    assert.equal(powerupIsNotDelegatebw(), true);
    assert.equal(undelegateIsNotInstantLiquid(), true);
  });
});
