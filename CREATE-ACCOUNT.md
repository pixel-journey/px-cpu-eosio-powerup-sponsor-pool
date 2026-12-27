# Submit the account-creation transaction

> **Trust:** `educational-reference`. `invariants/createAccountTx.ts` builds the action list. It does **not** hold a key and does **not** call a node.

`buildCreateAccountActions` returns the payload a wallet can sign:

1. `eosio::newaccount` — name + public owner/active keys
2. `eosio::buyrambytes` — RAM quota paid by the creator
3. `eosio::delegatebw` — CPU and NET for the new name, `transfer: false` so the creator still owns the stake

`executed` is always **false** here.

## What the host app does

Install `@wharfkit/session` in the **host**, not in this package. After the user confirms:

```ts
import { buildCreateAccountActions } from "./invariants/createAccountTx";

const built = buildCreateAccountActions({
  creator: "yourcreator",
  name: "newname11111",
  owner: ownerPublicKey,
  active: activePublicKey,
  ramBytes: 4096,
  stakeNet: "1.00000000 WAX",
  stakeCpu: "1.00000000 WAX",
});
if (!built.ok) throw new Error(built.reason);

// session comes from the user's wallet. Do not pass a private key.
const result = await session.transact({ actions: built.actions });
```

Refresh `get_info` before you pack (TAPOS). `accepted` is not irreversible. See [wax-offline-transaction-queue](https://github.com/pixel-journey/wax-offline-transaction-queue).

Pick a chain endpoint the user can change: [wax-public-endpoint-failover](https://github.com/pixel-journey/wax-public-endpoint-failover).

## What this page will not claim

- That 4096 bytes or 1 WAX of stake is enough on today's WAX price.
- That a shorter name is the same price as a 12-character name.
- That this repository broadcast anything.
