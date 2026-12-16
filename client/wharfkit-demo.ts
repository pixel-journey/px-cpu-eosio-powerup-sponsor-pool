/**
 * Not executed by npm test.
 * This lab does not send eosio::powerup and does not depend on @wharfkit/session.
 */
export function claimCpu(): never {
  throw new Error(
    "px-cpu-eosio-powerup-sponsor-pool does not broadcast. canClaim is a predicate. A host may build eosio::powerup only after the user signs it.",
  );
}
