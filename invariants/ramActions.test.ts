import { describe, expect, it } from "vitest";
import {
  buildBuyRam,
  buildBuyRamBytes,
  buildSellRam,
  preferBytesWhenQuotaKnown,
  sellNeedsHeadroomCheck,
} from "./ramActions";

describe("ram actions", () => {
  it("builds buyram / buyrambytes / sellram and refuses bad quant", () => {
    const buy = buildBuyRam({
      payer: "alice",
      receiver: "bob",
      quant: "1.00000000 WAX",
    });
    expect(buy.ok).toBe(true);
    if (buy.ok) {
      expect(buy.executed).toBe(false);
      expect(buy.action.name).toBe("buyram");
      expect(buy.action.data.quant).toBe("1.00000000 WAX");
    }

    expect(
      buildBuyRam({ payer: "alice", receiver: "bob", quant: "0.00000000 WAX" }).ok
    ).toBe(false);
    expect(
      buildBuyRam({ payer: "alice", receiver: "bob", quant: "1.0 WAX" }).ok
    ).toBe(false);

    const bytes = buildBuyRamBytes({ payer: "alice", receiver: "newacct", bytes: 4096 });
    expect(bytes.ok).toBe(true);
    if (bytes.ok) {
      expect(bytes.action.name).toBe("buyrambytes");
      expect(bytes.action.data.bytes).toBe(4096);
    }
    expect(buildBuyRamBytes({ payer: "alice", receiver: "newacct", bytes: 0 }).ok).toBe(false);
    expect(buildBuyRamBytes({ payer: "alice", receiver: "newacct", bytes: 10_000_001 }).ok).toBe(
      false
    );

    const sell = buildSellRam({ account: "alice", bytes: 1024 });
    expect(sell.ok).toBe(true);
    if (sell.ok) expect(sell.action.name).toBe("sellram");
    expect(buildSellRam({ account: "alice", bytes: 0 }).ok).toBe(false);

    expect(preferBytesWhenQuotaKnown()).toBe(true);
    expect(sellNeedsHeadroomCheck()).toBe(true);
  });
});
