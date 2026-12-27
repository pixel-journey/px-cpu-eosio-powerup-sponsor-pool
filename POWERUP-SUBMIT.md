# Submit powerup

> **Trust:** `educational-reference`. `invariants/powerupAction.ts` does not broadcast.

| Field | Rule in this lab |
| --- | --- |
| `days` | Integer **1…30** (teaching max — re-check chain) |
| `max_payment` | Positive `digits.8digits WAX` |
| `net_frac` / `cpu_frac` | Non-negative; at least one > 0; default **10^15** full weight |
| RAM | **Not** modified — [RAM.md](RAM.md) |
| `executed` | Always **false** on the builder |

## Host order (sponsor pool)

1. Read resources if needed — [RESOURCES.md](RESOURCES.md). If `likelyBlocker` is `ram`, buy RAM first; PowerUp will not help.
2. `canClaim` in `invariants/powerup.ts` — holder, payment, quota, pool.
3. User confirms the **powerup** action (payer, receiver, days, max_payment).
4. `buildPowerupAction` → `session.transact`.

`claimIsNotReservation` is **true**: two green `canClaim` results do not reserve the pool. Quota and balance only change if a signed transaction is irreversible.

```ts
import { canClaim } from "./invariants/powerup";
import { buildPowerupAction } from "./invariants/powerupAction";

const gate = canClaim({
  caller: "alice",
  holder: "alice",
  payment: 5,
  max_payment: 5,
  remaining_quota: 3,
  pool_balance: 40,
});
if (!gate.ok) throw new Error(gate.reason);

const built = buildPowerupAction({
  payer: "sponsorpool", // or alice if self-paying
  receiver: "alice",
  days: 1,
  maxPayment: "5.00000000 WAX",
});
if (!built.ok) throw new Error(built.reason);

await session.transact({ actions: [built.action] });
```

Fractions are passed as **decimal strings** of the 1e15-scaled integers so they never pass through unsafe JS number rounding. Re-check the live `eosio` ABI and powerup state tables on the network you use — fraction units and max days can differ by deployment.

## What this page will not claim

- Live PowerUp market price or exact CPU/NET received.
- That 30 days or 10^15 is a hard chain constant forever.
- A broadcast from this repository.

Related: [POWERUP-IS-NOT-RAM.md](POWERUP-IS-NOT-RAM.md) · [DELEGATEBW.md](DELEGATEBW.md) · [RAM.md](RAM.md)
