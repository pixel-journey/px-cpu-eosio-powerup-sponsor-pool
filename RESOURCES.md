# Reading CPU, NET, and RAM from get_account

> **Trust:** `educational-reference`. `invariants/resources.ts` does not call a node. `buildGetAccount` sets `executed: false`.

A transaction can fail because the account is out of **CPU**, out of **NET**, or out of **RAM**. Those three are not the same market. A sponsor that pays `eosio::powerup` rents CPU and NET for a number of days. It does not buy RAM. It does not change permissions.

## The request

Only a **chain** RPC answers this. Hyperion and Atomic hosts are the wrong family.

```http
POST https://wax.greymass.com/v1/chain/get_account
{"account_name":"eosio"}
```

The body field is `account_name`. The response fields this lab reads are:

| Field | Meaning |
| --- | --- |
| `cpu_limit.used` / `available` / `max` | Microseconds of CPU for this window. `used + available` must equal `max`. |
| `net_limit.used` / `available` / `max` | Bytes of NET for this window. Same identity. |
| `ram_quota` | Bytes of RAM the account may hold. |
| `ram_usage` | Bytes currently used. |

Stake weights (`cpu_weight`, `net_weight`) explain how the limits were earned. This lab scores the limits you already have, not how to re-stake.

## What the pure functions lock

| Function | Result |
| --- | --- |
| `availableBps` | Free share of a limit in basis points. `max` 0 is fully used. |
| `isCpuExhausted` / `isNetExhausted` | `available === 0`. |
| `isCpuLow` | Free share at or under **500** bps (5%) by default. A UI may rent before the limit hits zero. |
| `isRamFull` | `ram_usage >= ram_quota`. |
| `ramHeadroom` | `ram_quota - ram_usage`, never negative. |
| `likelyBlocker` | Prefer **ram**, then **cpu**, then **net**, then **none**. A full RAM quota is not a PowerUp need. |
| `powerupDoesNotBuyRam` | Always `true`. |

A snapshot where `used + available !== max` is refused. So is `ram_usage > ram_quota` (a live account does not report that).

## How this sits next to the sponsor gate

`canClaim` answers whether the **pool** may pay for a PowerUp for a holder. It does not read `get_account`. A product that sponsors CPU should:

1. Read the account (chain RPC, with failover from the endpoint lab).
2. If `likelyBlocker` is `ram`, stop and buy or free RAM. PowerUp will not help.
3. If CPU is low or exhausted, run the sponsor checks (`holder`, `payment`, `quota`, `pool`).
4. Only then build an `eosio::powerup` the user signs. This repo does not build that action.

Byte estimates for a new table row live in [wax-ram-cleanup-garbage-collection-assistant](https://github.com/pixel-journey/wax-ram-cleanup-garbage-collection-assistant). RAM payer moves on AtomicAssets live in [wax-atomicassets-v2-action-previews](https://github.com/pixel-journey/wax-atomicassets-v2-action-previews).

## Security

- Do not poll `get_account` on a timer across every player. Cache briefly. Prefer the user's own wallet session to refresh after a failed push.
- A 429 waits. A 404 switches chain origin. Do not fall through to a history host.
- No private key belongs in this query.
- `max_payment` on a real `powerup` is a price ceiling if the rent moves. It is not the sponsor pool balance in `canClaim`.

## Sources

| Page | Why |
| --- | --- |
| [WAX Chain API](https://docs.wax.io/apis/chain-api.htm) | `get_account` |
| [System contracts / resources](https://docs.wax.io/build/core-concepts/accounts-and-permissions) | Account model |
| [POWERUP-IS-NOT-RAM.md](POWERUP-IS-NOT-RAM.md) | This lab's own boundary |
| [wax-public-endpoint-failover](https://github.com/pixel-journey/wax-public-endpoint-failover) | Which host, backoff |

## What this page will not claim

- A live PowerUp price or a recommended rent duration.
- That `wax.greymass.com` is up now.
- That a green `canClaim` reserved pool balance.
- That staking or unstaking is modeled here.
