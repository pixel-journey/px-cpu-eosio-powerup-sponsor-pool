/**
 * Educational eosio::newaccount shape.
 * Does not broadcast. Does not generate keys.
 *
 * Creating a name does not buy RAM and does not stake CPU or NET.
 * Those are separate actions, usually in the same transaction.
 * Owner and active must be public keys, never a private key or WIF.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const PUB = /^(EOS[1-9A-HJ-NP-Za-km-z]{50}|PUB_K1_[1-9A-HJ-NP-Za-km-z]{50})$/;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

export function looksLikePrivateKey(value: string): boolean {
  return value.startsWith("PVT_") || /^5[HJK][1-9A-HJ-NP-Za-km-z]{49}$/.test(value);
}

export function buildNewAccount(input: {
  creator: string;
  name: string;
  owner: string;
  active: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  if (!NAME.test(input.creator) || !NAME.test(input.name)) {
    return { ok: false, reason: "creator and name must be Antelope names" };
  }
  if (input.creator === input.name) {
    return { ok: false, reason: "creator and new name must differ" };
  }
  if (looksLikePrivateKey(input.owner) || looksLikePrivateKey(input.active)) {
    return { ok: false, reason: "owner and active must be public keys, not private keys" };
  }
  if (!PUB.test(input.owner) || !PUB.test(input.active)) {
    return { ok: false, reason: "owner and active must be EOS or PUB_K1_ public keys" };
  }
  return {
    ok: true,
    action: {
      account: "eosio",
      name: "newaccount",
      authorization: [{ actor: input.creator, permission: input.permission ?? "active" }],
      data: {
        creator: input.creator,
        name: input.name,
        owner: {
          threshold: 1,
          keys: [{ key: input.owner, weight: 1 }],
          accounts: [],
          waits: [],
        },
        active: {
          threshold: 1,
          keys: [{ key: input.active, weight: 1 }],
          accounts: [],
          waits: [],
        },
      },
    },
  };
}

/** newaccount alone cannot push later transactions. RAM + CPU/NET are separate. */
export function newAccountIsNotResources(): true {
  return true;
}
