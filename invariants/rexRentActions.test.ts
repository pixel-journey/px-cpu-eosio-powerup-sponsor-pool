import { describe, expect, it } from "vitest";
import {
  buildRentCpu,
  buildRentNet,
  rexRentIsNotPowerup,
} from "./rexRentActions";

describe("rexRentActions", () => {
  it("builds rentcpu and rentnet; refuses zero payment", () => {
    const cpu = buildRentCpu({
      from: "alice",
      receiver: "bob",
      loanPayment: "1.00000000 WAX",
      loanFund: "0.00000000 WAX",
    });
    expect(cpu.ok).toBe(true);
    if (cpu.ok) {
      expect(cpu.action.name).toBe("rentcpu");
      expect(cpu.executed).toBe(false);
    }

    const net = buildRentNet({
      from: "alice",
      receiver: "bob",
      loanPayment: "1.00000000 WAX",
      loanFund: "0.00000000 WAX",
    });
    expect(net.ok).toBe(true);
    if (net.ok) expect(net.action.name).toBe("rentnet");

    expect(
      buildRentCpu({
        from: "alice",
        receiver: "bob",
        loanPayment: "0.00000000 WAX",
        loanFund: "0.00000000 WAX",
      }).ok
    ).toBe(false);

    expect(rexRentIsNotPowerup()).toBe(true);
  });
});
