/**
 * Educational eosio::delegatebw / undelegatebw shapes.
 * PowerUp is temporary rental. Stake is longer-lived bandwidth weight.
 * This file does not call PowerUp, does not broadcast, and does not price NET/CPU.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const WAX_QTY = /^(\d+)\.(\d{8}) WAX$/;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

export function isWaxQuantity(q: string): boolean {
  return WAX_QTY.test(q);
}

export function waxUnits(q: string): bigint | null {
  const m = WAX_QTY.exec(q);
  if (!m) return null;
  return BigInt(m[1]!) * 100_000_000n + BigInt(m[2]!);
}

/**
 * transfer = true moves stake weight ownership toward receiver.
 * transfer = false keeps the stake owned by from (receiver only uses bandwidth).
 */
export function buildDelegateBw(input: {
  from: string;
  receiver: string;
  stakeNetQuantity: string;
  stakeCpuQuantity: string;
  transfer: boolean;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  if (!NAME.test(input.from) || !NAME.test(input.receiver)) {
    return { ok: false, reason: "from and receiver must be Antelope names" };
  }
  if (!isWaxQuantity(input.stakeNetQuantity) || !isWaxQuantity(input.stakeCpuQuantity)) {
    return { ok: false, reason: "stake quantities must be 8-decimal WAX strings" };
  }
  const net = waxUnits(input.stakeNetQuantity)!;
  const cpu = waxUnits(input.stakeCpuQuantity)!;
  if (net + cpu < 1n) {
    return { ok: false, reason: "at least one of NET or CPU stake must be positive" };
  }
  return {
    ok: true,
    action: {
      account: "eosio",
      name: "delegatebw",
      authorization: [{ actor: input.from, permission: input.permission ?? "active" }],
      data: {
        from: input.from,
        receiver: input.receiver,
        stake_net_quantity: input.stakeNetQuantity,
        stake_cpu_quantity: input.stakeCpuQuantity,
        transfer: input.transfer,
      },
    },
  };
}

export function buildUndelegateBw(input: {
  from: string;
  receiver: string;
  unstakeNetQuantity: string;
  unstakeCpuQuantity: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  if (!NAME.test(input.from) || !NAME.test(input.receiver)) {
    return { ok: false, reason: "from and receiver must be Antelope names" };
  }
  if (!isWaxQuantity(input.unstakeNetQuantity) || !isWaxQuantity(input.unstakeCpuQuantity)) {
    return { ok: false, reason: "unstake quantities must be 8-decimal WAX strings" };
  }
  const net = waxUnits(input.unstakeNetQuantity)!;
  const cpu = waxUnits(input.unstakeCpuQuantity)!;
  if (net + cpu < 1n) {
    return { ok: false, reason: "at least one of NET or CPU unstake must be positive" };
  }
  return {
    ok: true,
    action: {
      account: "eosio",
      name: "undelegatebw",
      authorization: [{ actor: input.from, permission: input.permission ?? "active" }],
      data: {
        from: input.from,
        receiver: input.receiver,
        unstake_net_quantity: input.unstakeNetQuantity,
        unstake_cpu_quantity: input.unstakeCpuQuantity,
      },
    },
  };
}

/** PowerUp does not replace stake; stake does not replace PowerUp rental. */
export function powerupIsNotDelegatebw(): true {
  return true;
}

/** Undelegate refunds are delayed on Antelope; do not treat undelegate as instant liquid. */
export function undelegateIsNotInstantLiquid(): true {
  return true;
}
