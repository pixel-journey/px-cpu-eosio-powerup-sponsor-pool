import { describe, expect, it } from "vitest";
import { buildNewAccount, looksLikePrivateKey, newAccountIsNotResources } from "./newaccount";

const PUB = "EOS" + "1".repeat(50);

describe("newaccount", () => {
  it("refuses a private key and does not include resources", () => {
    expect(looksLikePrivateKey("PVT_K1_secret")).toBe(true);
    expect(
      buildNewAccount({
        creator: "alice",
        name: "bob",
        owner: "PVT_K1_secret",
        active: PUB,
      }).ok
    ).toBe(false);

    const ok = buildNewAccount({
      creator: "alice",
      name: "bob",
      owner: PUB,
      active: PUB,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.action.name).toBe("newaccount");
      expect("bytes" in ok.action.data).toBe(false);
      expect("stake_net_quantity" in ok.action.data).toBe(false);
    }
    expect(newAccountIsNotResources()).toBe(true);
  });
});
