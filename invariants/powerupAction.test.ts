import { describe, expect, it } from "vitest";
import {
  buildPowerupAction,
  claimIsNotReservation,
  FULL_WEIGHT_FRAC,
  powerupDoesNotTouchRam,
} from "./powerupAction";

describe("powerup action", () => {
  it("builds eosio::powerup and refuses bad days / payment", () => {
    const ok = buildPowerupAction({
      payer: "sponsor",
      receiver: "alice",
      days: 1,
      maxPayment: "5.00000000 WAX",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.action.name).toBe("powerup");
      expect(ok.action.data.days).toBe(1);
      expect(ok.action.data.net_frac).toBe(FULL_WEIGHT_FRAC.toString());
      expect(ok.action.data.cpu_frac).toBe(FULL_WEIGHT_FRAC.toString());
      expect(ok.action.data.max_payment).toBe("5.00000000 WAX");
    }

    expect(
      buildPowerupAction({
        payer: "sponsor",
        receiver: "alice",
        days: 0,
        maxPayment: "5.00000000 WAX",
      }).ok
    ).toBe(false);

    expect(
      buildPowerupAction({
        payer: "sponsor",
        receiver: "alice",
        days: 1,
        maxPayment: "0.00000000 WAX",
      }).ok
    ).toBe(false);

    expect(
      buildPowerupAction({
        payer: "sponsor",
        receiver: "alice",
        days: 1,
        maxPayment: "5.00000000 WAX",
        netFrac: 0n,
        cpuFrac: 0n,
      }).ok
    ).toBe(false);

    expect(powerupDoesNotTouchRam()).toBe(true);
    expect(claimIsNotReservation()).toBe(true);
  });
});
