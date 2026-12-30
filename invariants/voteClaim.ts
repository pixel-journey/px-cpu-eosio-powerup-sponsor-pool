/**
 * Educational eosio::voteproducer and eosio::claimrewards.
 * Does not fetch producers. Does not broadcast.
 *
 * Antelope voteproducer: either a proxy OR up to 30 producers, not both.
 * Empty producers + empty proxy clears the vote (still a valid shape).
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export const MAX_PRODUCERS = 30;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

export function buildVoteProducerAction(input: {
  voter: string;
  /** Empty string = no proxy */
  proxy?: string;
  producers?: readonly string[];
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  if (!NAME.test(input.voter)) return fail("voter must be an Antelope name");
  const proxy = input.proxy ?? "";
  const producers = input.producers ? [...input.producers] : [];
  if (proxy !== "") {
    if (!NAME.test(proxy)) return fail("proxy must be an Antelope name or empty");
    if (producers.length > 0) {
      return fail("cannot set both proxy and producers; pick one path");
    }
  }
  if (producers.length > MAX_PRODUCERS) {
    return fail(`at most ${MAX_PRODUCERS} producers`);
  }
  const seen = new Set<string>();
  for (const p of producers) {
    if (!NAME.test(p)) return fail("each producer must be an Antelope name");
    if (seen.has(p)) return fail("duplicate producer in list");
    seen.add(p);
  }
  // Lexicographic sort is required on chain for producer votes
  producers.sort();
  return {
    ok: true,
    executed: false,
    action: {
      account: "eosio",
      name: "voteproducer",
      authorization: [{ actor: input.voter, permission: input.permission ?? "active" }],
      data: {
        voter: input.voter,
        proxy,
        producers,
      },
    },
  };
}

export function buildClaimRewardsAction(input: {
  owner: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  if (!NAME.test(input.owner)) return fail("owner must be an Antelope name");
  return {
    ok: true,
    executed: false,
    action: {
      account: "eosio",
      name: "claimrewards",
      authorization: [{ actor: input.owner, permission: input.permission ?? "active" }],
      data: {
        owner: input.owner,
      },
    },
  };
}

/** Voting is not PowerUp and not stake. */
export function voteIsNotPowerup(): true {
  return true;
}
