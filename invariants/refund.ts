/**
 * Educational undelegatebw → refund window.
 * Does not broadcast. Does not read chain globals.
 *
 * REFUND_DELAY_SEC is the historical WAX/EOS 3-day teaching default.
 * Re-check `eosio` global refund_delay before you ship a gate.
 */

export const REFUND_DELAY_SEC = 259_200;

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const QTY = /^[0-9]+\.[0-9]{8} WAX$/;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

export function buildUndelegateBw(input: {
  from: string;
  receiver: string;
  unstakeNet: string;
  unstakeCpu: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  if (!NAME.test(input.from) || !NAME.test(input.receiver)) {
    return { ok: false, reason: "from and receiver must be Antelope names" };
  }
  if (!QTY.test(input.unstakeNet) || !QTY.test(input.unstakeCpu)) {
    return { ok: false, reason: "unstake quantities must be digits.8digits WAX" };
  }
  if (input.unstakeNet === "0.00000000 WAX" && input.unstakeCpu === "0.00000000 WAX") {
    return { ok: false, reason: "both unstake amounts cannot be zero" };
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
        unstake_net_quantity: input.unstakeNet,
        unstake_cpu_quantity: input.unstakeCpu,
      },
    },
  };
}

export function buildRefund(input: {
  owner: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  if (!NAME.test(input.owner)) return { ok: false, reason: "owner must be an Antelope name" };
  return {
    ok: true,
    action: {
      account: "eosio",
      name: "refund",
      authorization: [{ actor: input.owner, permission: input.permission ?? "active" }],
      data: { owner: input.owner },
    },
  };
}

/** Seconds remaining before refund may succeed. Negative means matured. */
export function refundWaitSec(requestTimeSec: number, nowSec: number, delaySec = REFUND_DELAY_SEC): number {
  return requestTimeSec + delaySec - nowSec;
}

export function canRefund(requestTimeSec: number, nowSec: number, delaySec = REFUND_DELAY_SEC): boolean {
  if (!Number.isInteger(requestTimeSec) || !Number.isInteger(nowSec)) return false;
  return refundWaitSec(requestTimeSec, nowSec, delaySec) <= 0;
}

/** undelegatebw does not credit liquid balance. */
export function undelegateIsNotLiquid(): true {
  return true;
}

/** refund action has no client amount field. */
export function refundHasNoAmountField(): true {
  return true;
}
