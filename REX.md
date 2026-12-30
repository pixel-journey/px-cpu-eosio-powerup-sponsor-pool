# REX (buyrex / sellrex)

> **Trust:** `educational-reference`. `invariants/rexActions.ts` does not broadcast.

| Mechanism | What it is |
| --- | --- |
| **REX** | Resource Exchange — rent/lend via fund; `buyrex` / `sellrex` |
| **PowerUp** | Short-term CPU/NET rental (`powerup`) |
| **delegatebw** | Stake CPU/NET to an account (refund delay on undelegate) |

```ts
const buy = buildBuyRex({ from: "alice", amount: "10.00000000 WAX" });
const sell = buildSellRex({ from: "alice", rexAmount: "1.0000 REX" });
```

**Host responsibilities**

- Read `rexbal` / fund tables before packing amounts
- Respect maturity and sell-queue rules on the live chain
- Do not treat REX proceeds as instant liquid WAX

Related: [POWERUP-IS-NOT-RAM.md](POWERUP-IS-NOT-RAM.md) · [DELEGATEBW.md](DELEGATEBW.md) · [REFUND.md](REFUND.md)

## What this page will not claim

- Live REX price or maturity timestamps without a host read.
- That buyrex is PowerUp or stake.
- A broadcast from this repository.
