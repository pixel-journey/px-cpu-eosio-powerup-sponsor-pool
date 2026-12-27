/**
 * Unsigned eosio::powerup a wallet can submit.
 * Rents CPU and NET for a number of days. Does not buy RAM.
 * Does not call canClaim — the host should gate with the sponsor checks first.
 * Does not broadcast.
 *
 * Field names match the usual system ABI: payer, receiver, days,
 * net_frac, cpu_frac, max_payment. Fractions are 1e15-scaled shares of the
 * rentable resource weight (teaching default = full share of each).
 * Re-check the live ABI and powerup state tables before shipping fractions.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const WAX_QTY = /^(\d+)\.(\d{8}) WAX$/;

/** 10^15 — common full-weight fraction in PowerUp docs. Re-check on-chain. */
export const FULL_WEIGHT_FRAC = 1_000_000_000_000_000n;

/** Teaching max days — not necessarily the chain hard limit. */
export const MAX_POWERUP_DAYS = 30;

function isPositiveWax(q: string): boolean {
  if (!WAX_QTY.test(q)) return false;
  const [whole, frac] = q.replace(" WAX", "").split(".");
  return !(whole === "0" && frac === "00000000");
}

export function buildPowerupAction(input: {
  payer: string;
  receiver: string;
  /** Whole days to rent. */
  days: number;
  /** Max WAX the action may spend if the market moves. */
  maxPayment: string;
  /** Optional 1e15-scaled NET fraction; default full weight. */
  netFrac?: bigint;
  /** Optional 1e15-scaled CPU fraction; default full weight. */
  cpuFrac?: bigint;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  if (!NAME.test(input.payer) || !NAME.test(input.receiver)) {
    return { ok: false, reason: "payer and receiver must be Antelope names" };
  }
  if (!Number.isInteger(input.days) || input.days < 1 || input.days > MAX_POWERUP_DAYS) {
    return { ok: false, reason: `days must be an integer from 1 to ${MAX_POWERUP_DAYS}` };
  }
  if (!isPositiveWax(input.maxPayment)) {
    return { ok: false, reason: "max_payment must be positive digits.8digits WAX" };
  }
  const netFrac = input.netFrac ?? FULL_WEIGHT_FRAC;
  const cpuFrac = input.cpuFrac ?? FULL_WEIGHT_FRAC;
  if (netFrac < 0n || cpuFrac < 0n) {
    return { ok: false, reason: "net_frac and cpu_frac must be non-negative" };
  }
  if (netFrac === 0n && cpuFrac === 0n) {
    return { ok: false, reason: "at least one of net_frac or cpu_frac must be positive" };
  }

  return {
    ok: true,
    executed: false,
    action: {
      account: "eosio",
      name: "powerup",
      authorization: [{ actor: input.payer, permission: input.permission ?? "active" }],
      data: {
        payer: input.payer,
        receiver: input.receiver,
        days: input.days,
        net_frac: netFrac.toString(),
        cpu_frac: cpuFrac.toString(),
        max_payment: input.maxPayment,
      },
    },
  };
}

/** PowerUp does not change ram_quota. */
export function powerupDoesNotTouchRam(): true {
  return true;
}

/**
 * Suggested host order when a sponsor pool pays:
 * canClaim → user confirms → buildPowerupAction → session.transact.
 * Two green canClaim results do not reserve the pool.
 */
export function claimIsNotReservation(): true {
  return true;
}
