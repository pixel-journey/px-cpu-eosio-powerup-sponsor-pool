# REX (fund + asset)

> **Trust:** `educational-reference`. `invariants/rexActions.ts` and `rexFundActions.ts` do not broadcast.

| Action | Layer |
| --- | --- |
| `depositrex` | Move liquid WAX **into** the REX fund balance |
| `buyrex` | Buy the **REX asset** from the fund |
| `sellrex` | Sell the **REX asset** back (maturity/queue apply) |
| `withdrawrex` | Move unloaned fund WAX **out** to liquid |

| Mechanism | What it is |
| --- | --- |
| **REX** | Resource Exchange — fund + REX asset |
| **PowerUp** | Short-term CPU/NET rental (`powerup`) |
| **delegatebw** | Stake CPU/NET (refund delay on undelegate) |

```ts
const fund = buildDepositRex({ owner: "alice", amount: "10.00000000 WAX" });
const buy = buildBuyRex({ from: "alice", amount: "10.00000000 WAX" });
const sell = buildSellRex({ from: "alice", rexAmount: "1.0000 REX" });
const out = buildWithdrawRex({ owner: "alice", amount: "1.00000000 WAX" });
```

**Host responsibilities**

- Read `rexbal` / fund tables before packing amounts
- Confirm live ABI order (depositrex before buyrex when required)
- Respect maturity and sell-queue rules
- Do not treat sellrex as instant liquid WAX

Related: [POWERUP-IS-NOT-RAM.md](POWERUP-IS-NOT-RAM.md) · [DELEGATEBW.md](DELEGATEBW.md) · [REFUND.md](REFUND.md)

## What this page will not claim

- Live REX price or maturity timestamps without a host read.
- That buyrex is PowerUp or stake.
- A broadcast from this repository.
