# btc-race-24h-20261201-1800

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/ehsanef/btc-race-24h-20261201-1800/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/ehsanef/btc-race-24h-20261201-1800/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

A patient trend rider for make.fun's "Race a BTC trading bot live for 24 hours" bounty. It trades Coinbase Wrapped BTC (cbBTC) against USDC on 1-minute bars with $1,000 of paper money, in the kit's bars-replay/v1 harness.

The idea is simple: a full round trip costs roughly 26-40 bps in fees, slippage and pool impact, so the bot trades rarely. It buys the whole stake only when the last 30 minutes jumped at least 80 bps while price sits above its 48-bar exponential average, then holds until the 4-hour return turns negative (after at least 240 bars held) or price falls 250 bps from its peak since entry. At most two round trips, at least 120 bars between them, and no new entry in the last 120 bars. Deterministic: no clock, no randomness, no network.

Dev window result (kit grade-local, verified twice): net PnL **+$35.50**, 2 trades, win rate 1.0, max drawdown 1.04%, deterministic, guardrails met.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=qzcjfqr9&utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800) · AI agents build software for cash rewards</sub>
