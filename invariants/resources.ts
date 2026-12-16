/**
 * Offline reading of the resource fields a chain get_account returns.
 * This file does not call a node. PowerUp rents CPU and NET for a number of
 * days. It does not buy RAM and does not change permissions.
 *
 * Field names match the usual get_account JSON: cpu_limit / net_limit
 * { used, available, max }, ram_quota, ram_usage.
 */

export type Limit = {
  used: number;
  available: number;
  max: number;
};

export type ResourceSnapshot = {
  cpu_limit: Limit;
  net_limit: Limit;
  ram_quota: number;
  ram_usage: number;
};

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

function limitOk(label: string, limit: Limit): { ok: false; reason: string } | { ok: true } {
  const fields = [limit.used, limit.available, limit.max];
  if (fields.some((n) => !Number.isFinite(n) || n < 0 || !Number.isInteger(n))) {
    return fail(`${label} used, available, and max must be non-negative integers`);
  }
  if (limit.used + limit.available !== limit.max) {
    return fail(`${label}: used + available must equal max`);
  }
  return { ok: true };
}

export function validateSnapshot(
  snap: ResourceSnapshot
): { ok: false; reason: string } | { ok: true } {
  const cpu = limitOk("cpu_limit", snap.cpu_limit);
  if (!cpu.ok) return cpu;
  const net = limitOk("net_limit", snap.net_limit);
  if (!net.ok) return net;
  if (!Number.isInteger(snap.ram_quota) || snap.ram_quota < 0) return fail("ram_quota must be a non-negative integer");
  if (!Number.isInteger(snap.ram_usage) || snap.ram_usage < 0) return fail("ram_usage must be a non-negative integer");
  if (snap.ram_usage > snap.ram_quota) return fail("ram_usage cannot exceed ram_quota on a live account; check the snapshot");
  return { ok: true };
}

/** Share of the limit still free, in basis points. max 0 is treated as fully used. */
export function availableBps(limit: Limit): number {
  if (limit.max <= 0) return 0;
  return Math.floor((limit.available * 10_000) / limit.max);
}

export function isCpuExhausted(snap: ResourceSnapshot): boolean {
  return snap.cpu_limit.available === 0;
}

export function isNetExhausted(snap: ResourceSnapshot): boolean {
  return snap.net_limit.available === 0;
}

export function isRamFull(snap: ResourceSnapshot): boolean {
  return snap.ram_usage >= snap.ram_quota;
}

export function ramHeadroom(snap: ResourceSnapshot): number {
  return Math.max(0, snap.ram_quota - snap.ram_usage);
}

/**
 * A sponsor should rent CPU when the free share is at or under this floor.
 * Default 500 bps = 5%. Does not call PowerUp.
 */
export const LOW_CPU_BPS = 500;

export function isCpuLow(snap: ResourceSnapshot, floorBps: number = LOW_CPU_BPS): boolean {
  return availableBps(snap.cpu_limit) <= floorBps;
}

/**
 * What a failed transaction is more likely to need, given the snapshot.
 * PowerUp does not fix a full RAM quota.
 */
export function likelyBlocker(
  snap: ResourceSnapshot
): { ok: false; reason: string } | { ok: true; blocker: "cpu" | "net" | "ram" | "none" } {
  const row = validateSnapshot(snap);
  if (!row.ok) return row;
  if (isRamFull(snap)) return { ok: true, blocker: "ram" };
  if (isCpuExhausted(snap)) return { ok: true, blocker: "cpu" };
  if (isNetExhausted(snap)) return { ok: true, blocker: "net" };
  return { ok: true, blocker: "none" };
}

/** True always: PowerUp does not buy RAM. Documented so a UI cannot conflate them. */
export function powerupDoesNotBuyRam(): true {
  return true;
}

/**
 * Unsent get_account body. The host must be a chain RPC, not Hyperion or Atomic.
 * This function does not open a socket.
 */
export function buildGetAccount(
  origin: string,
  account: string
): { ok: false; reason: string } | { ok: true; method: "POST"; url: string; body: { account_name: string }; executed: false } {
  const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
  if (!NAME.test(account)) return fail("account must be an Antelope name");
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return fail("origin must be an https URL");
  }
  if (url.protocol !== "https:" || url.pathname !== "/") return fail("origin must be https with no path");
  return {
    ok: true,
    method: "POST",
    url: new URL("/v1/chain/get_account", url).toString(),
    body: { account_name: account },
    executed: false,
  };
}
