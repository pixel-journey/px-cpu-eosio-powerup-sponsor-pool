import { describe, expect, it } from "vitest";
import {
  buildBuyRex,
  buildSellRex,
  rexIsNotPowerup,
} from "./rexActions";

describe("rexActions", () => {
  it("builds buyrex and sellrex; refuses zero WAX", () => {
    const buy = buildBuyRex({
      from: "alice",
      amount: "10.00000000 WAX",
    });
    expect(buy.ok).toBe(true);
    if (buy.ok) {
      expect(buy.action.name).toBe("buyrex");
      expect(buy.executed).toBe(false);
    }

    expect(
      buildBuyRex({ from: "alice", amount: "0.00000000 WAX" }).ok
    ).toBe(false);

    const sell = buildSellRex({
      from: "alice",
      rexAmount: "1.0000 REX",
    });
    expect(sell.ok).toBe(true);
    if (sell.ok) expect(sell.action.name).toBe("sellrex");

    expect(rexIsNotPowerup()).toBe(true);
  });
});
