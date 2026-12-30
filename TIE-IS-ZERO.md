# Equal caps leave a spare of 0. Quota does not count the payment.

When `payment`, `max_payment`, and `pool_balance` are all `40`, the claim is allowed and the spare is `0`. Neither cap is tighter. The result is `tie`.

The quota afterwards is `2`, down from `3`. A payment of `1` against the same quota also leaves `2`. The quota counts claims. It does not subtract `40` or `1` from a token balance.

This file does not call PowerUp.
