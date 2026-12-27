/**
 * The three actions a creator actually submits to open a usable account.
 * Does not sign, does not import WharfKit, and does not broadcast.
 *
 * Order matches common WAX account creation:
 *   1. eosio::newaccount
 *   2. eosio::buyrambytes   (RAM quota for the new name)
 *   3. eosio::delegatebw    (CPU/NET the new name can spend; stake stays with creator)
 *
 * Pass the returned `actions` to your own session.transact. See CREATE-ACCOUNT.md.
 */

import { buildDelegateBw, type ChainAction } from "./delegatebw";
import { buildNewAccount } from "./newaccount";

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export type CreateAccountInput = {
  creator: string;
  name: string;
  owner: string;
  active: string;
  /** Bytes of RAM the creator buys for the new account. */
  ramBytes: number;
  stakeNet: string;
  stakeCpu: string;
  permission?: string;
};

function buyRamBytes(input: CreateAccountInput): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  if (!NAME.test(input.creator) || !NAME.test(input.name)) {
    return { ok: false, reason: "creator and name must be Antelope names" };
  }
  if (!Number.isInteger(input.ramBytes) || input.ramBytes < 1 || input.ramBytes > 10_000_000) {
    return { ok: false, reason: "ramBytes must be an integer from 1 to 10000000" };
  }
  return {
    ok: true,
    action: {
      account: "eosio",
      name: "buyrambytes",
      authorization: [{ actor: input.creator, permission: input.permission ?? "active" }],
      data: {
        payer: input.creator,
        receiver: input.name,
        bytes: input.ramBytes,
      },
    },
  };
}

export function buildCreateAccountActions(
  input: CreateAccountInput
): { ok: false; reason: string } | { ok: true; actions: ChainAction[]; executed: false } {
  const created = buildNewAccount({
    creator: input.creator,
    name: input.name,
    owner: input.owner,
    active: input.active,
    permission: input.permission,
  });
  if (!created.ok) return created;

  const ram = buyRamBytes(input);
  if (!ram.ok) return ram;

  const stake = buildDelegateBw({
    from: input.creator,
    receiver: input.name,
    stakeNetQuantity: input.stakeNet,
    stakeCpuQuantity: input.stakeCpu,
    transfer: false,
    permission: input.permission,
  });
  if (!stake.ok) return stake;

  return { ok: true, actions: [created.action, ram.action, stake.action], executed: false };
}
