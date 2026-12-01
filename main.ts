// Patient trend rider for the 24h cbBTC race (bars-replay/v1).
//
// Idea: one-minute bars are mostly noise and a full round trip costs
// roughly 26-40 bps in fees, slippage and pool impact, so this bot
// trades rarely and only rides a move that has already proved itself.
// It buys the whole stake when the last 30 minutes jumped at least
// 80 bps while price sits above its 48-bar exponential average, then
// it holds: it sells only when the 4-hour return turns negative
// (after at least 240 bars held, so a fresh entry is never shaken
// out by a window that straddles an old peak) or when price falls
// 250 bps from the peak since entry. At most two round trips, at
// least 120 bars between them, and no new entry in the last 120 bars
// of the window, where a trade has no time to earn its costs back.
//
// Everything is deterministic: no clock, no randomness, no network,
// no files. History is plain closes; the entry and exit rules use
// only bars already closed.
//
//   Dev window (this kit, 1440 bars, $58,778 -> $60,463, +2.87%):
//   kit grade-local (--driver process) gives net PnL +$35.50, 2 trades,
//   win rate 1.0, max drawdown 1.04%, deterministic (L1 regrade
//   reproduced byte for byte), guardrails met. The kit grade-local
//   run is the authority, not this comment.

import { runBars, type BarsState, type OrderInput } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
const ENTRY_R30_BPS = 80;
const EMA_SLOW = 48;
const TRAIL_STOP_BPS = 250;
const EXIT_R240_BPS = -25;
const MIN_HOLD_LONG_EXIT = 240;
const COOLDOWN_BARS = 120;
const MAX_ROUND_TRIPS = 2;
const NO_ENTRY_AFTER_BAR = 1320;
const MAX_SLIPPAGE_BPS = 2000;

const closes: number[] = [];
let emaSlow = 0;
let entryBar = -1;
let peakSinceEntry = 0;
let lastSellBar = -1000000;
let roundTrips = 0;

function closeNow(state: BarsState): number | null {
  const c = state.close(SYMBOL);
  return c === null ? null : Number(c) / 100000;
}

await runBars({
  onBatch(state, batch) {
    const close = closeNow(state);
    if (close === null) return [];
    closes.push(close);
    emaSlow = closes.length === 1 ? close : emaSlow + (2 / (EMA_SLOW + 1)) * (close - emaSlow);
    const held = state.positions.get(SYMBOL);
    const n = closes.length;
    const seq = batch.seq;

    if (held !== undefined && held.qty > 0n) {
      if (close > peakSinceEntry) peakSinceEntry = close;
      const trailBps = ((peakSinceEntry - close) / peakSinceEntry) * 10000;
      const barsHeld = seq - entryBar;
      const r240Bps = n > 240 ? ((close / closes[n - 241]) - 1) * 10000 : 0;
      if (trailBps >= TRAIL_STOP_BPS || (barsHeld >= MIN_HOLD_LONG_EXIT && r240Bps < EXIT_R240_BPS)) {
        lastSellBar = seq;
        roundTrips += 1;
        entryBar = -1;
        return [{ side: 'sell', symbol: SYMBOL, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
      }
      return [];
    }

    if (seq >= NO_ENTRY_AFTER_BAR) return [];
    if (seq - lastSellBar < COOLDOWN_BARS) return [];
    if (roundTrips >= MAX_ROUND_TRIPS) return [];
    if (n <= 60 || closes.length < 2) return [];
    const r30Bps = ((close / closes[n - 31]) - 1) * 10000;
    if (r30Bps > ENTRY_R30_BPS && close > emaSlow) {
      const spend = (state.cash * 999n) / 1000n;
      if (spend <= 0n) return [];
      entryBar = seq;
      peakSinceEntry = close;
      const order: OrderInput = { side: 'buy', symbol: SYMBOL, notional_quote_units: spend, max_slippage_bps: MAX_SLIPPAGE_BPS };
      return [order];
    }
    return [];
  },
});
