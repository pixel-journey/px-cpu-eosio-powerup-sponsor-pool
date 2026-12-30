# REX savings (mvtosavings / mvfrsavings)

> **Trust:** `educational-reference`. `invariants/rexSavingsActions.ts` does not broadcast.

| Action | Effect |
| --- | --- |
| `mvtosavings` | REX → savings bucket |
| `mvfrsavings` | savings bucket → liquid REX balance |
| `sellrex` | Sell REX asset (queue / maturity) |

Savings moves change **when** REX may be sold; they do not sell it.

```ts
const to = buildMvToSavings({ owner: "alice", rex: "2.0000 REX" });
const from = buildMvFromSavings({ owner: "alice", rex: "1.0000 REX" });
```

Full fund/asset path: [REX.md](../REX.md).

## What this page will not claim

- Exact savings maturity seconds without a live chain read.
- That moving to savings is a sell.
- A broadcast from this repository.
