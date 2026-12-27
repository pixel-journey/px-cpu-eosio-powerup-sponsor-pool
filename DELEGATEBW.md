# delegatebw vs PowerUp

> **Trust:** `educational-reference`. `invariants/delegatebw.ts` does not broadcast.

| Mechanism | What it is |
| --- | --- |
| **PowerUp** | Short-lived CPU/NET rental paid in WAX; sponsor pool gates live in this repo |
| **delegatebw** | Stake WAX for bandwidth weight; can transfer ownership of that stake |
| **undelegatebw** | Start unstake; funds are **not** instantly liquid |
| **refund** | After the refund delay, owner claims matured WAX. No client amount. Course: [REFUND.md](REFUND.md). |

## Locked rules

| Rule | Result |
| --- | --- |
| Quantities | Exact `digits.8digits WAX` |
| Both NET and CPU zero | Refused |
| `transfer: false` | Receiver uses bandwidth; stake still owned by `from` |
| `transfer: true` | Stake weight ownership moves toward receiver |
| PowerUp ≡ delegatebw | **False** |
| Undelegate = liquid | **False** |
| Teaching refund delay | **259200** s; re-check chain global |

Account creation is `newaccount` plus separate RAM and bandwidth actions ([NEWACCOUNT.md](NEWACCOUNT.md), [wax-ram-cleanup-garbage-collection-assistant](https://github.com/pixel-journey/wax-ram-cleanup-garbage-collection-assistant)). Quantity precision rules: [px-invariant-kit](https://github.com/pixel-journey/px-invariant-kit).

## What this page will not claim

- Live stake weights or refund timers on a specific WAX network day.
- A PowerUp market price.
- A broadcast.
