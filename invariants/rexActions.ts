/**
 * Educational eosio REX action shapes (buyrex / sellrex).
 * Does not broadcast. Does not read rexbal / rexfund tables.
 *
 * REX is not PowerUp and not delegatebw. Liquidity and mature balances
 * are chain-side; this lab only shapes the outer actions.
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

export function buildBuyRex(input: {
  from: string;
  /** WAX quantity to move into REX */
  amount: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.from)) {
    return { ok: false, reason: "from must be an Antelope name" };
  }
  if (!WAX.test(input.amount) || input.amount.startsWith("0.00000000")) {
    return { ok: false, reason: "amount must be a positive 8-decimal WAX string" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "buyrex is not PowerUp and not delegatebw.",
      "Host must ensure liquid WAX and any prior depositrex requirements on the live chain.",
      "REX maturity / sell windows are chain rules — not computed here.",
    ],
    action: {
      account: "eosio",
      name: "buyrex",
      authorization: [
        { actor: input.from, permission: input.permission ?? "active" },
      ],
      data: {
        from: input.from,
        amount: input.amount,
      },
    },
  };
}

export function buildSellRex(input: {
  from: string;
  /** REX asset quantity string from host table read, e.g. "1.0000 REX" */
  rexAmount: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.from)) {
    return { ok: false, reason: "from must be an Antelope name" };
  }
  if (!/^[0-9]+\.[0-9]+ REX$/.test(input.rexAmount)) {
    return {
      ok: false,
      reason: "rex amount must look like '1.0000 REX' from a host read",
    };
  }
  if (input.rexAmount.startsWith("0.")) {
    // allow non-zero fractional; reject all-zero integer part with zeros only
    const n = Number(input.rexAmount.split(" ")[0]);
    if (!Number.isFinite(n) || n <= 0) {
      return { ok: false, reason: "rex amount must be positive" };
    }
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "sellrex does not instantly equal liquid WAX — respect maturity / queue rules on chain.",
      "Not the same as undelegatebw refund (3-day) or PowerUp expiry.",
    ],
    action: {
      account: "eosio",
      name: "sellrex",
      authorization: [
        { actor: input.from, permission: input.permission ?? "active" },
      ],
      data: {
        from: input.from,
        rex: input.rexAmount,
      },
    },
  };
}

/** REX ≠ PowerUp ≠ staked CPU/NET. */
export function rexIsNotPowerup(): true {
  return true;
}
