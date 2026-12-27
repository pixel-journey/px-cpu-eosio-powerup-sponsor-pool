import { describe, expect, it } from "vitest";
import {
  REFUND_DELAY_SEC,
  buildRefund,
  buildUndelegateBw,
  canRefund,
  refundHasNoAmountField,
  undelegateIsNotLiquid,
} from "./refund";

describe("refund window", () => {
  it("waits the teaching delay and refunds without an amount", () => {
    expect(REFUND_DELAY_SEC).toBe(259200);
    const start = 1_000_000;
    expect(canRefund(start, start + 259199)).toBe(false);
    expect(canRefund(start, start + 259200)).toBe(true);

    const und = buildUndelegateBw({
      from: "alice",
      receiver: "alice",
      unstakeNet: "1.00000000 WAX",
      unstakeCpu: "0.00000000 WAX",
    });
    expect(und.ok).toBe(true);

    const refund = buildRefund({ owner: "alice" });
    expect(refund.ok).toBe(true);
    if (refund.ok) expect(refund.action.data).toEqual({ owner: "alice" });

    expect(undelegateIsNotLiquid()).toBe(true);
    expect(refundHasNoAmountField()).toBe(true);
  });
});
