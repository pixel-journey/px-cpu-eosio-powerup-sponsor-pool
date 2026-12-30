/**
 * Educational eosio REX resource rental: rentcpu / rentnet.
 * Does not broadcast. Does not compute REX loan amounts.
 *
 * rentcpu / rentnet spend REX fund balance to rent CPU or NET for a receiver.
 * Distinct from PowerUp (powerup), from delegatebw stake, and from buyrex.
 * Loan terms (duration, payment) are chain-side; host must read tables.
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

export function buildRentCpu(input: {
  from: string;
  receiver: string;
  /** Loan payment in WAX from REX fund */
  loanPayment: string;
  /** Host-provided loan fund amount */
  loanFund: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.from) || !NAME.test(input.receiver)) {
    return { ok: false, reason: "from and receiver must be Antelope names" };
  }
  if (!WAX.test(input.loanPayment) || input.loanPayment.startsWith("0.00000000")) {
    return { ok: false, reason: "loan_payment must be a positive 8-decimal WAX string" };
  }
  if (!WAX.test(input.loanFund)) {
    return { ok: false, reason: "loan_fund must be an 8-decimal WAX string" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "rentcpu rents CPU via REX — not PowerUp, not delegatebw.",
      "Host must read REX loan tables for valid payment/fund pairs.",
      "This lab does not compute how much CPU the payment buys.",
    ],
    action: {
      account: "eosio",
      name: "rentcpu",
      authorization: [
        { actor: input.from, permission: input.permission ?? "active" },
      ],
      data: {
        from: input.from,
        receiver: input.receiver,
        loan_payment: input.loanPayment,
        loan_fund: input.loanFund,
      },
    },
  };
}

export function buildRentNet(input: {
  from: string;
  receiver: string;
  loanPayment: string;
  loanFund: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.from) || !NAME.test(input.receiver)) {
    return { ok: false, reason: "from and receiver must be Antelope names" };
  }
  if (!WAX.test(input.loanPayment) || input.loanPayment.startsWith("0.00000000")) {
    return { ok: false, reason: "loan_payment must be a positive 8-decimal WAX string" };
  }
  if (!WAX.test(input.loanFund)) {
    return { ok: false, reason: "loan_fund must be an 8-decimal WAX string" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "rentnet rents NET via REX — not PowerUp, not delegatebw.",
      "Host must read REX loan tables for valid payment/fund pairs.",
    ],
    action: {
      account: "eosio",
      name: "rentnet",
      authorization: [
        { actor: input.from, permission: input.permission ?? "active" },
      ],
      data: {
        from: input.from,
        receiver: input.receiver,
        loan_payment: input.loanPayment,
        loan_fund: input.loanFund,
      },
    },
  };
}

/** REX rent is not PowerUp and not stake. */
export function rexRentIsNotPowerup(): true {
  return true;
}
