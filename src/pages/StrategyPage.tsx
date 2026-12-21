export function StrategyPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-5 text-xs text-[#0f172a]">
      <div className="hero-navy-teal overflow-hidden rounded-2xl border border-teal-900/40 p-7 text-white shadow-lg">
        <div className="relative">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5eead4]">
            <span className="inline-block h-0.5 w-5 bg-[#5eead4]" />
            Verified Strategy Rulebook
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
            SENSEX momentum <span className="text-[#5eead4]">option buying</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs text-slate-300">
            Every rule below is enforced verbatim by the backend-autonomous strategy engine using exact decimal arithmetic and actual BFO option premiums.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-slate-200">
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1">● Option buying only</span>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1">● One trade a day</span>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1">● Excludes brokerage &amp; taxes</span>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1">SENSEX weekly only</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="surface-card p-5">
          <h3 className="text-sm font-bold text-[#0f172a]">1. Opening Reference &amp; Triggers</h3>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-slate-600">
            <li>Synthetic SENSEX = CE Premium − PE Premium + Strike (synchronized same-strike, same-expiry quotes).</li>
            <li>DAY_OPEN = validated Synthetic SENSEX at 09:15 IST.</li>
            <li>CE_TRIGGER = DAY_OPEN × 1.005 (full precision).</li>
            <li>PE_TRIGGER = DAY_OPEN × 0.995 (full precision).</li>
          </ul>
        </div>

        <div className="surface-card p-5">
          <h3 className="text-sm font-bold text-[#0f172a]">2. Signal Detection (09:20–12:00 IST)</h3>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-slate-600">
            <li>Only completed 1-minute synthetic candles qualify (never unfinished candles, highs, or lows).</li>
            <li>First candle close &ge; CE_TRIGGER &rarr; CE BUY signal.</li>
            <li>First candle close &le; PE_TRIGGER &rarr; PE BUY signal.</li>
            <li>Maximum 1 trade per trading day; day locks permanently after first signal.</li>
            <li>No signal by 12:00 IST &rarr; NO_TRADE_TODAY.</li>
          </ul>
        </div>

        <div className="surface-card p-5">
          <h3 className="text-sm font-bold text-[#0f172a]">3. Contract &amp; Actual Option Risk</h3>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-slate-600">
            <li>ATM Strike = nearest 100-point strike to validated SENSEX signal level.</li>
            <li>Nearest eligible weekly BFO SENSEX expiry verified from Zebu instrument master.</li>
            <li>Initial SL = Actual weighted-avg filled option premium × 0.50 (50% stop-loss).</li>
            <li>Breakeven Trigger = Actual filled premium × 1.30 (+30% rise).</li>
            <li>Once breakeven activates, SL moves upward to entry price and never moves backward.</li>
          </ul>
        </div>

        <div className="surface-card p-5">
          <h3 className="text-sm font-bold text-[#0f172a]">4. Profit Running &amp; 15:15 IST Exit</h3>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-slate-600">
            <li>No fixed profit target — winners run uncapped.</li>
            <li>All remaining open positions automatically exit at 15:15 IST (server clock, independent of browser).</li>
            <li>Broker OrderBook, TradeBook, and PositionBook are reconciled on startup and every 30s.</li>
            <li>Unresolved mismatches freeze new entries immediately.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
