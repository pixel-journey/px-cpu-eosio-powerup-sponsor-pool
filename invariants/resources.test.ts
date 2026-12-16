import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  availableBps,
  buildGetAccount,
  isCpuExhausted,
  isCpuLow,
  isNetExhausted,
  isRamFull,
  likelyBlocker,
  powerupDoesNotBuyRam,
  ramHeadroom,
  validateSnapshot,
  type ResourceSnapshot,
} from "./resources.ts";

const healthy: ResourceSnapshot = {
  cpu_limit: { used: 1000, available: 9000, max: 10_000 },
  net_limit: { used: 100, available: 900, max: 1000 },
  ram_quota: 10_000,
  ram_usage: 4000,
};

describe("resource snapshot", () => {
  it("separates CPU, NET, and RAM", () => {
    assert.equal(validateSnapshot(healthy).ok, true);
    assert.equal(availableBps(healthy.cpu_limit), 9000);
    assert.equal(isCpuExhausted(healthy), false);
    assert.equal(isCpuLow(healthy), false);
    assert.equal(isNetExhausted(healthy), false);
    assert.equal(isRamFull(healthy), false);
    assert.equal(ramHeadroom(healthy), 6000);
    assert.equal(likelyBlocker(healthy).ok && likelyBlocker(healthy).ok && (likelyBlocker(healthy) as { ok: true; blocker: string }).blocker, "none");

    const outOfCpu: ResourceSnapshot = {
      ...healthy,
      cpu_limit: { used: 10_000, available: 0, max: 10_000 },
    };
    assert.equal(isCpuExhausted(outOfCpu), true);
    assert.equal(isCpuLow(outOfCpu), true);
    assert.equal((likelyBlocker(outOfCpu) as { ok: true; blocker: string }).blocker, "cpu");

    const fullRam: ResourceSnapshot = {
      ...healthy,
      ram_usage: 10_000,
    };
    assert.equal(isRamFull(fullRam), true);
    assert.equal(ramHeadroom(fullRam), 0);
    // RAM is checked before CPU so a full quota is not mistaken for a PowerUp need.
    assert.equal((likelyBlocker(fullRam) as { ok: true; blocker: string }).blocker, "ram");

    assert.equal(powerupDoesNotBuyRam(), true);
    assert.equal(validateSnapshot({ ...healthy, cpu_limit: { used: 1, available: 1, max: 3 } }).ok, false);

    const req = buildGetAccount("https://wax.greymass.com", "eosio");
    assert.equal(req.ok, true);
    if (req.ok) {
      assert.equal(req.executed, false);
      assert.equal(req.url, "https://wax.greymass.com/v1/chain/get_account");
      assert.deepEqual(req.body, { account_name: "eosio" });
    }
  });
});
