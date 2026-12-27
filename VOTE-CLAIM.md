# voteproducer and claimrewards

> **Trust:** `educational-reference`. `invariants/voteClaim.ts` does not broadcast.

| Action | Role |
| --- | --- |
| `eosio::voteproducer` | Voter sets **proxy** *or* up to **30** producers (sorted) |
| `eosio::claimrewards` | Block producer account claims rewards |

| Rule | Result |
| --- | --- |
| Proxy and producers both non-empty | **Refused** |
| More than 30 producers | **Refused** |
| Duplicate producer | **Refused** |
| Producer list | Sorted lexicographically before pack |
| `executed` | Always **false** here |

Voting is **not** PowerUp, **not** `delegatebw`, and **not** a token transfer. Stake weight still comes from the account’s staked WAX on chain — this builder does not read balances.

## Host submit

```ts
import { buildVoteProducerAction, buildClaimRewardsAction } from "./invariants/voteClaim";

const vote = buildVoteProducerAction({
  voter: "alice",
  producers: ["bp.one", "bp.two"],
});
if (!vote.ok) throw new Error(vote.reason);
// await session.transact({ actions: [vote.action] });

const claim = buildClaimRewardsAction({ owner: "bp.one" });
```

Re-check producer list and BP health from public endpoints / BP dashboards; this lab does not call them.

Official system contracts: [eosio.contracts](https://github.com/EOSIO/eosio.contracts) (Antelope / WAX deployments may differ slightly — re-check docs.wax.io).

## What this page will not claim

- Live vote weight or APR.
- That a named account is an active producer.
- A broadcast from this repository.
