# newaccount is not resources

> **Trust:** `educational-reference`. `invariants/newaccount.ts` does not broadcast or generate keys.

| Field | Rule |
| --- | --- |
| `creator` / `name` | Distinct Antelope names |
| `owner` / `active` | Public keys only: `EOS…` or `PUB_K1_…` |
| Private key / WIF | **Refused** |
| RAM | **Not** on this action. Use `buyram` or `buyrambytes`. |
| CPU / NET | **Not** on this action. Use `delegatebw` or PowerUp. |

A usable account is usually three actions in one transaction: `newaccount`, then RAM, then bandwidth. The ready-to-submit list is [CREATE-ACCOUNT.md](CREATE-ACCOUNT.md) (`buildCreateAccountActions`). Signing that bundle still needs fresh TAPOS ([wax-offline-transaction-queue](https://github.com/pixel-journey/wax-offline-transaction-queue)).

RAM quantity vs bytes: [wax-ram-cleanup-garbage-collection-assistant](https://github.com/pixel-journey/wax-ram-cleanup-garbage-collection-assistant). Stake vs refund: [DELEGATEBW.md](DELEGATEBW.md), [REFUND.md](REFUND.md).

## What this page will not claim

- That a 12-character name is free. Premium (shorter) names are a chain price, not computed here.
- A live key or account availability check.
- A broadcast.
