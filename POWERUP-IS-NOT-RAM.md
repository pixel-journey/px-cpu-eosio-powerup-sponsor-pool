# What this lab does not rent

`canClaim` answers a question about numbers you already have. It does not rent CPU, buy RAM, or change who can sign.

## PowerUp, stake, and RAM

On WAX, `eosio::powerup` rents CPU and NET for a number of days. You pay from an account, you name the receiver, and `max_payment` is the most that action is allowed to charge if the price moves.

It does not buy RAM. RAM is a separate market. A new account, or the first NFT from a collection, can still fail after a PowerUp because the RAM was never purchased.

It does not change permissions. `updateauth` and `linkauth` are different actions. A sponsor that pays for CPU is not a permission the user granted you.

## The TypeScript and the C++ sketch are not the same rule

`npm test` runs `invariants/`. A successful `canClaim` does not decrement `remaining_quota` or `pool_balance`. Call it twice on the same object and both calls return ok.

`contracts/src/px_cpu_sponsor.cpp` is an uncompiled sketch. It increments `daily_claims`, and the check `daily_claims < 2` is that file's own cap. The tests do not lock that cap, and they do not compile the file. The comment in the sketch about an NFT gate is a comment. There is no template id and no AtomicAssets read.

The fractions and the `5.00000000 WAX` ceiling in that sketch are constants in the sketch. They are not a live PowerUp price. Do not paste them into a transaction.

## The client file

`client/wharfkit-demo.ts` throws. It does not import `@wharfkit/session`. It used to call `transact` against an account named `replaceaccount`. That call is gone so the file cannot be copied into a dapp by mistake.

If a host later sends `powerup`, the user signs that action, the action name is the constant `powerup` on `eosio`, and the quota decrement happens in the same transaction as the rental. Two green `canClaim` results do not reserve the pool.
