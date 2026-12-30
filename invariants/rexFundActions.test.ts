import { describe, expect, it } from "vitest";
import {
  buildDepositRex,
  buildWithdrawRex,
  fundIsNotRexAsset,
} from "./rexFundActions";

describe("rexFundActions", () => {
  it("builds deposit and withdraw; refuses zero", () => {
    const d = buildDepositRex({
      owner: "alice",
      amount: "5.00000000 WAX",
    });
    expect(d.ok).toBe(true);
    if (d.ok) {
      expect(d.action.name).toBe("depositrex");
      expect(d.executed).toBe(false);
    }

    const w = buildWithdrawRex({
      owner: "alice",
      amount: "1.00000000 WAX",
    });
    expect(w.ok).toBe(true);
    if (w.ok) expect(w.action.name).toBe("withdrawrex");

    expect(
      buildDepositRex({ owner: "alice", amount: "0.00000000 WAX" }).ok
    ).toBe(false);

    expect(fundIsNotRexAsset()).toBe(true);
  });
});
