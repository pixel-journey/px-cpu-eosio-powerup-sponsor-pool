/**
 * Educational eosio REX savings moves: mvtosavings / mvfrsavings.
 * Does not broadcast. Does not read maturity clocks.
 *
 * Savings buckets change when REX can be sold; exact delays are chain-side.
 * Host must read rexbal before choosing amounts.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const REX = /^[0-9]+\.[0-9]+ REX$/;

function positiveRex(amount: string): boolean {
  if (!REX.test(amount)) return false;
  const n = Number(amount.split(" ")[0]);
  return Number.isFinite(n) && n > 0;
}

export function buildMvToSavings(input: {
  owner: string;
  rex: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.owner)) {
    return { ok: false, reason: "owner must be an Antelope name" };
  }
  if (!positiveRex(input.rex)) {
    return { ok: false, reason: "rex must be a positive 'N.NNNN REX' string" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "mvtosavings moves REX into the savings bucket (sell timing changes on-chain).",
      "Not buyrex, not depositrex, not PowerUp.",
    ],
    action: {
      account: "eosio",
      name: "mvtosavings",
      authorization: [
        { actor: input.owner, permission: input.permission ?? "active" },
      ],
      data: {
        owner: input.owner,
        rex: input.rex,
      },
    },
  };
}

export function buildMvFromSavings(input: {
  owner: string;
  rex: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.owner)) {
    return { ok: false, reason: "owner must be an Antelope name" };
  }
  if (!positiveRex(input.rex)) {
    return { ok: false, reason: "rex must be a positive 'N.NNNN REX' string" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "mvfrsavings moves REX out of savings; maturity rules still apply on chain.",
      "Host must re-read rexbal after irreversible inclusion.",
    ],
    action: {
      account: "eosio",
      name: "mvfrsavings",
      authorization: [
        { actor: input.owner, permission: input.permission ?? "active" },
      ],
      data: {
        owner: input.owner,
        rex: input.rex,
      },
    },
  };
}

/** Savings moves are not sells. */
export function savingsIsNotSellrex(): true {
  return true;
}
