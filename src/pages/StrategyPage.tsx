export function StrategyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-4 text-xs">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-6">
        <h2 className="text-base font-semibold text-slate-100">SENSEX Momentum Option Buying Strategy — Verified Rulebook</h2>
        <p className="mt-1 text-slate-400">
          Every rule below is enforced verbatim by the backend-autonomous strategy engine using exact decimal arithmetic and actual BFO option premiums.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
            <h3 className="font-semibold text-sky-300">1. Opening Reference & Triggers</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-300">
              <li>Synthetic SENSEX = CE Premium − PE Premium + Strike (synchronized same-strike, same-expiry quotes).</li>
              <li>DAY_OPEN = validated Synthetic SENSEX at 09:15 IST.</li>
              <li>CE_TRIGGER = DAY_OPEN × 1.005 (full precision).</li>
              <li>PE_TRIGGER = DAY_OPEN × 0.995 (full precision).</li>
            </ul>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
            <h3 className="font-semibold text-emerald-300">2. Signal Detection (09:20–12:00 IST)</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-300">
              <li>Only completed 1-minute synthetic candles qualify (never unfinished candles, highs, or lows).</li>
              <li>First candle close &ge; CE_TRIGGER &rarr; CE BUY signal.</li>
              <li>First candle close &le; PE_TRIGGER &rarr; PE BUY signal.</li>
              <li>Maximum 1 trade per trading day; day locks permanently after first signal.</li>
              <li>No signal by 12:00 IST &rarr; NO_TRADE_TODAY.</li>
            </ul>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
            <h3 className="font-semibold text-amber-300">3. Contract & Actual Option Risk</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-300">
              <li>ATM Strike = nearest 100-point strike to validated SENSEX signal level.</li>
              <li>Nearest eligible weekly BFO SENSEX expiry verified from Zebu instrument master.</li>
              <li>Initial SL = Actual weighted-avg filled option premium × 0.50 (50% stop-loss).</li>
              <li>Breakeven Trigger = Actual filled premium × 1.30 (+30% rise).</li>
              <li>Once breakeven activates, SL moves upward to entry price and never moves backward.</li>
            </ul>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
            <h3 className="font-semibold text-rose-300">4. Profit Running & 15:15 IST Exit</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-300">
              <li>No fixed profit target — winners run uncapped.</li>
              <li>All remaining open positions automatically exit at 15:15 IST (server clock, independent of browser).</li>
              <li>Broker OrderBook, TradeBook, and PositionBook are reconciled on startup and every 30s.</li>
              <li>Unresolved mismatches freeze new entries immediately.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
