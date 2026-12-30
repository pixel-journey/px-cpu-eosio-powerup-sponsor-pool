import { describe, expect, it } from "vitest";
import {
  buildMvFromSavings,
  buildMvToSavings,
  savingsIsNotSellrex,
} from "./rexSavingsActions";

describe("rexSavingsActions", () => {
  it("builds savings moves and refuses non-positive REX", () => {
    const to = buildMvToSavings({
      owner: "alice",
      rex: "2.0000 REX",
    });
    expect(to.ok).toBe(true);
    if (to.ok) {
      expect(to.action.name).toBe("mvtosavings");
      expect(to.executed).toBe(false);
    }

    const from = buildMvFromSavings({
      owner: "alice",
      rex: "1.0000 REX",
    });
    expect(from.ok).toBe(true);
    if (from.ok) expect(from.action.name).toBe("mvfrsavings");

    expect(
      buildMvToSavings({ owner: "alice", rex: "0.0000 REX" }).ok
    ).toBe(false);

    expect(savingsIsNotSellrex()).toBe(true);
  });
});
