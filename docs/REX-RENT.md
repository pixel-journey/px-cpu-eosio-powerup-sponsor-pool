# REX resource rental (rentcpu / rentnet)

> **Trust:** `educational-reference`. `invariants/rexRentActions.ts` does not broadcast.

| Mechanism | CPU / NET path |
| --- | --- |
| **REX rent** | `rentcpu` / `rentnet` — spend REX fund to rent resources |
| **PowerUp** | `powerup` — short-term rental with max_payment |
| **delegatebw** | Stake CPU/NET; undelegate has a refund delay |

```ts
const cpu = buildRentCpu({
  from: "alice",
  receiver: "bob",
  loanPayment: "1.00000000 WAX",
  loanFund: "0.00000000 WAX",
});
```

Loan payment/fund pairs and resulting resource amounts come from chain tables. This lab only shapes the outer action.

Related: [REX.md](../REX.md) · [POWERUP-IS-NOT-RAM.md](../POWERUP-IS-NOT-RAM.md) · [DELEGATEBW.md](../DELEGATEBW.md)

## What this page will not claim

- How much CPU or NET a given payment buys.
- That rentcpu is PowerUp.
- A broadcast from this repository.
