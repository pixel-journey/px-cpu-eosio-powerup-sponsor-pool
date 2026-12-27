# Buy and sell RAM

> **Trust:** `educational-reference`. `invariants/ramActions.ts` does not broadcast.

PowerUp rents **CPU/NET**. RAM is a **separate market**. When `likelyBlocker` is `ram`, renting CPU will not fix the failure — [RESOURCES.md](RESOURCES.md) · [POWERUP-IS-NOT-RAM.md](POWERUP-IS-NOT-RAM.md).

| Action | When to use | Key fields |
| --- | --- | --- |
| **`buyrambytes`** | Host knows exact byte need (new account, schema, first NFT) | `payer`, `receiver`, `bytes` (1…10_000_000 teaching max) |
| **`buyram`** | Host spends a WAX amount; chain decides bytes at market price | `payer`, `receiver`, `quant` = positive `digits.8digits WAX` |
| **`sellram`** | Free unused quota for WAX | `account`, `bytes` — must be ≤ free headroom (`quota - usage`) |

New-account path already embeds `buyrambytes` — [CREATE-ACCOUNT.md](CREATE-ACCOUNT.md).

## Host submit

```ts
import { buildBuyRamBytes, buildBuyRam, buildSellRam } from "./invariants/ramActions";
import { ramHeadroom, isRamFull } from "./invariants/resources";

// Prefer bytes when the quota need is known:
const bytes = buildBuyRamBytes({
  payer: "alice",
  receiver: "alice", // or a new name you just created
  bytes: 4096,
});
if (!bytes.ok) throw new Error(bytes.reason);
await session.transact({ actions: [bytes.action] });

// Or spend a WAX budget:
const spend = buildBuyRam({
  payer: "alice",
  receiver: "alice",
  quant: "0.50000000 WAX",
});

// Sell only free headroom from a fresh get_account snapshot:
// if (isRamFull(snap)) { /* buy first */ }
// const free = ramHeadroom(snap);
const sell = buildSellRam({ account: "alice", bytes: 1024 });
```

## Locked teaching rules

| Rule | Result |
| --- | --- |
| `quant` zero or wrong precision | **Refused** |
| `bytes` < 1 or > 10_000_000 | **Refused** (teaching bound) |
| `preferBytesWhenQuotaKnown` | **true** |
| `sellNeedsHeadroomCheck` | **true** — this lab does not call `get_account` for you |
| `executed` | Always **false** on the builder |

## What this page will not claim

- Live RAM market price or exact bytes received from `buyram`.
- That 10_000_000 is a chain hard limit.
- A broadcast from this repository.

Official resource model: [WAX docs](https://docs.wax.io/) · system contract `eosio` ABI on the chain you use.
