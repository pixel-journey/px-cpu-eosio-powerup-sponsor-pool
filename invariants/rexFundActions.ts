/**
 * Educational eosio REX fund actions: depositrex / withdrawrex.
 * Does not broadcast. Does not read rexbal.
 *
 * depositrex moves liquid WAX into the REX fund balance (prerequisite path
 * on many deployments before buyrex). withdrawrex moves unloaned fund WAX out.
 * Distinct from buyrex/sellrex (which trade the REX asset itself).
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const WAX = /^[0-9]+\.[0-9]{8} WAX$/;

export function buildDepositRex(input: {
  owner: string;
  amount: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.owner)) {
    return { ok: false, reason: "owner must be an Antelope name" };
  }
  if (!WAX.test(input.amount) || input.amount.startsWith("0.00000000")) {
    return { ok: false, reason: "amount must be a positive 8-decimal WAX string" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "depositrex funds the REX balance; it is not buyrex.",
      "Host must confirm live ABI order: depositrex before buyrex when required.",
    ],
    action: {
      account: "eosio",
      name: "depositrex",
      authorization: [
        { actor: input.owner, permission: input.permission ?? "active" },
      ],
      data: {
        owner: input.owner,
        amount: input.amount,
      },
    },
  };
}

export function buildWithdrawRex(input: {
  owner: string;
  amount: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.owner)) {
    return { ok: false, reason: "owner must be an Antelope name" };
  }
  if (!WAX.test(input.amount) || input.amount.startsWith("0.00000000")) {
    return { ok: false, reason: "amount must be a positive 8-decimal WAX string" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "withdrawrex pulls unloaned fund WAX — not the same as sellrex proceeds.",
      "Not PowerUp and not undelegatebw refund.",
    ],
    action: {
      account: "eosio",
      name: "withdrawrex",
      authorization: [
        { actor: input.owner, permission: input.permission ?? "active" },
      ],
      data: {
        owner: input.owner,
        amount: input.amount,
      },
    },
  };
}

/** depositrex/withdrawrex move fund WAX; buyrex/sellrex move the REX asset. */
export function fundIsNotRexAsset(): true {
  return true;
}
