# A claim gate that does not rent CPU

> **Domain:** CPU PowerUp sponsor pool gate  
> **Sources:** [SOURCES.md](SOURCES.md)  
> **Vault:** `px-contract-examples-vault` (private index; not this public course)

When payment, max, and pool are all `40`, the spare is `0` and the tighter cap is a tie. A payment of `1` and a payment of `40` both leave quota `2`. [TIE-IS-ZERO.md](TIE-IS-ZERO.md).

**Goal:** Teach the sponsor checks before a pool would pay `powerup`: caller is the holder, payment is a positive integer ≤ `max_payment`, quota remains, and the pool covers it. Also teach how to read **CPU / NET / RAM** from a `get_account` snapshot so a full RAM quota is not mistaken for a PowerUp need. Stake via **delegatebw** is a different tool — [DELEGATEBW.md](DELEGATEBW.md). RAM market actions — [RAM.md](RAM.md). Wallet submit for the rent itself — [POWERUP-SUBMIT.md](POWERUP-SUBMIT.md). Producer voting / claim — [VOTE-CLAIM.md](VOTE-CLAIM.md).

**Code under test:** `npm test` (unit + sequential composition). **Does not** call PowerUp or broadcast.

## Learning materials

| Doc | Role |
| --- | --- |
| [EDUCATION.md](EDUCATION.md) | Full course |
| [RESOURCES.md](RESOURCES.md) | `get_account` limits; RAM is not PowerUp |
| [POWERUP-SUBMIT.md](POWERUP-SUBMIT.md) | Unsigned `eosio::powerup` after `canClaim` |
| [RAM.md](RAM.md) | Unsigned `buyram` / `buyrambytes` / `sellram` |
| [DELEGATEBW.md](DELEGATEBW.md) | Stake vs PowerUp; transfer flag |
| [CREATE-ACCOUNT.md](CREATE-ACCOUNT.md) | newaccount + buyrambytes + delegatebw |
| [VOTE-CLAIM.md](VOTE-CLAIM.md) | voteproducer + claimrewards |
| [WORKED-EXAMPLES.md](WORKED-EXAMPLES.md) | Five gates + desk |
| [POWERUP-IS-NOT-RAM.md](POWERUP-IS-NOT-RAM.md) | PowerUp versus RAM, and why the C++ sketch is not the test |
| [TIPS.md](TIPS.md) | Pure predicate |
| [SECURITY.md](SECURITY.md) | Abuse surface |
| [SOURCES.md](SOURCES.md) | Official |

## What is true (executed)

| Rule | Result |
| --- | --- |
| Valid holder + payment + quota + pool | ok |
| Wrong caller / bounds / quota / pool | refused |
| Payment 80, max 70, pool 40 | `exceeds max_payment`, not the pool |
| Payment 50.5 | refused |
| canClaim | pure |
| Sequential desk | drains then refuses |
| Full RAM before empty CPU | `likelyBlocker` is `ram` |
| `powerupDoesNotBuyRam` | always true |
| `powerupIsNotDelegatebw` | always true |
| `get_account` builder | unsent |
| RAM quant / bytes hygiene | refused zero quant and out-of-range bytes |
| powerup days / max_payment hygiene | refused zero days and zero payment |
| `claimIsNotReservation` | always true |
| voteproducer | proxy XOR producers; max 30; sorted |

```bash
npm test
```

MIT — Pixel Journey
