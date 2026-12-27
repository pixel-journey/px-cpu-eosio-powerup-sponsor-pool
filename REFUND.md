# Refund after undelegatebw

> **Trust:** `educational-reference`. `invariants/refund.ts` does not broadcast.

| Step | What happens |
| --- | --- |
| `undelegatebw` | Starts a refund request. Liquid balance does **not** increase. |
| Wait | Teaching delay **259200** seconds (3 days). Re-check chain `refund_delay`. |
| `refund` | Owner-only action. **No** client amount field. Pays matured request from state. |

`canRefund` is false one second before the delay and true at the boundary.

Pairs with [DELEGATEBW.md](DELEGATEBW.md). PowerUp rental is a different mechanism and does not use this refund table.

## What this page will not claim

- Today's live `refund_delay` on WAX mainnet.
- That a second undelegate merges or replaces the request the same way on every chain version.
- A broadcast.
