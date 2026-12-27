import { describe, expect, it } from "vitest";
import { buildCreateAccountActions } from "./createAccountTx";

const PUB = "EOS" + "1".repeat(50);

describe("create account bundle", () => {
  it("returns newaccount, buyrambytes, then delegatebw, unsent", () => {
    const ok = buildCreateAccountActions({
      creator: "alice",
      name: "bob",
      owner: PUB,
      active: PUB,
      ramBytes: 4096,
      stakeNet: "1.00000000 WAX",
      stakeCpu: "1.00000000 WAX",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.actions.map((a) => a.name)).toEqual(["newaccount", "buyrambytes", "delegatebw"]);
      expect(ok.actions[2]?.data.transfer).toBe(false);
      expect(ok.actions[1]?.data.bytes).toBe(4096);
    }
    expect(
      buildCreateAccountActions({
        creator: "alice",
        name: "bob",
        owner: PUB,
        active: PUB,
        ramBytes: 0,
        stakeNet: "1.00000000 WAX",
        stakeCpu: "0.00000000 WAX",
      }).ok
    ).toBe(false);
  });
});
