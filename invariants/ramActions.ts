/**
 * Unsigned eosio RAM market actions a wallet can submit.
 * PowerUp does not buy RAM — see powerupDoesNotBuyRam in resources.ts.
 * Does not broadcast. Does not quote live RAM price.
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

/** Teaching bounds — not chain hard limits. Re-check if you raise them. */
export const MAX_BUY_RAM_BYTES = 10_000_000;
export const MAX_SELL_RAM_BYTES = 10_000_000;

function isPositiveWax(q: string): boolean {
  if (!WAX_QTY.test(q)) return false;
  const [whole, frac] = q.replace(" WAX", "").split(".");
  return !(whole === "0" && frac === "00000000");
}

export function buildBuyRam(input: {
  payer: string;
  receiver: string;
  quant: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  if (!NAME.test(input.payer) || !NAME.test(input.receiver)) {
    return { ok: false, reason: "payer and receiver must be Antelope names" };
  }
  if (!isPositiveWax(input.quant)) {
    return { ok: false, reason: "quant must be positive digits.8digits WAX" };
  }
  return {
    ok: true,
    executed: false,
    action: {
      account: "eosio",
      name: "buyram",
      authorization: [{ actor: input.payer, permission: input.permission ?? "active" }],
      data: {
        payer: input.payer,
        receiver: input.receiver,
        quant: input.quant,
      },
    },
  };
}

export function buildBuyRamBytes(input: {
  payer: string;
  receiver: string;
  bytes: number;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  if (!NAME.test(input.payer) || !NAME.test(input.receiver)) {
    return { ok: false, reason: "payer and receiver must be Antelope names" };
  }
  if (!Number.isInteger(input.bytes) || input.bytes < 1 || input.bytes > MAX_BUY_RAM_BYTES) {
    return { ok: false, reason: `bytes must be an integer from 1 to ${MAX_BUY_RAM_BYTES}` };
  }
  return {
    ok: true,
    executed: false,
    action: {
      account: "eosio",
      name: "buyrambytes",
      authorization: [{ actor: input.payer, permission: input.permission ?? "active" }],
      data: {
        payer: input.payer,
        receiver: input.receiver,
        bytes: input.bytes,
      },
    },
  };
}

export function buildSellRam(input: {
  account: string;
  bytes: number;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  if (!NAME.test(input.account)) {
    return { ok: false, reason: "account must be an Antelope name" };
  }
  if (!Number.isInteger(input.bytes) || input.bytes < 1 || input.bytes > MAX_SELL_RAM_BYTES) {
    return { ok: false, reason: `bytes must be an integer from 1 to ${MAX_SELL_RAM_BYTES}` };
  }
  return {
    ok: true,
    executed: false,
    action: {
      account: "eosio",
      name: "sellram",
      authorization: [{ actor: input.account, permission: input.permission ?? "active" }],
      data: {
        account: input.account,
        bytes: input.bytes,
      },
    },
  };
}

/** Prefer buyrambytes when the host knows an exact quota need (e.g. newaccount). */
export function preferBytesWhenQuotaKnown(): true {
  return true;
}

/** Selling more than free headroom (quota - usage) will fail on chain — host must read get_account. */
export function sellNeedsHeadroomCheck(): true {
  return true;
}
