import { LiveSensexSnapshot, StrategySnapshot, ZebuStatus } from '../types/trading';

interface DashboardCardsProps {
  sensex: LiveSensexSnapshot | null;
  strategy: StrategySnapshot | null;
  zebu: ZebuStatus | null;
}

function Card({ label, value, sub, tone = 'default' }: { label: string; value: string; sub?: string; tone?: 'default' | 'green' | 'red' | 'amber' | 'blue' }) {
  const toneClass =
    tone === 'green'
      ? 'text-emerald-400'
      : tone === 'red'
        ? 'text-rose-400'
        : tone === 'amber'
          ? 'text-amber-300'
          : tone === 'blue'
            ? 'text-sky-300'
            : 'text-slate-100';

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 shadow-sm">
      <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{label}</div>
      <div className={`mt-1.5 truncate text-lg font-semibold tabular-nums ${toneClass}`}>{value}</div>
      {sub && <div className="mt-1 truncate text-[11px] text-slate-400">{sub}</div>}
    </div>
  );
}

export function DashboardCards({ sensex, strategy, zebu }: DashboardCardsProps) {
  const pos = strategy?.activePosition;
  const changeNum = sensex?.change ? Number(sensex.change) : null;
  const unrealizedNum = pos?.unrealizedPnl ? Number(pos.unrealizedPnl) : null;
  const realizedNum = strategy?.realizedDailyPnl ? Number(strategy.realizedDailyPnl) : 0;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
      <Card
        label="Live SENSEX"
        value={sensex?.ltp ? Number(sensex.ltp).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
        sub={
          sensex?.change && sensex?.changePct
            ? `${changeNum && changeNum >= 0 ? '+' : ''}${sensex.change} (${sensex.changePct}%)`
            : 'Awaiting live feed'
        }
        tone={changeNum === null ? 'default' : changeNum >= 0 ? 'green' : 'red'}
      />
      <Card
        label="09:15 Opening Ref"
        value={strategy?.dayOpenSynthetic ? Number(strategy.dayOpenSynthetic).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
        sub={strategy?.parityStrike ? `Synthetic Strike ${strategy.parityStrike}` : 'Synthetic parity @ 09:15'}
      />
      <Card
        label="CE Trigger (+0.5%)"
        value={strategy?.ceTrigger ? Number(strategy.ceTrigger).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
        sub="Close >= CE Trigger"
        tone="green"
      />
      <Card
        label="PE Trigger (-0.5%)"
        value={strategy?.peTrigger ? Number(strategy.peTrigger).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
        sub="Close <= PE Trigger"
        tone="red"
      />
      <Card
        label="Strategy Status"
        value={strategy?.status.replace(/_/g, ' ') ?? 'LOADING'}
        sub={strategy?.dailyLocked ? 'Daily limit locked' : 'Window 09:20–12:00 IST'}
        tone={strategy?.status === 'EMERGENCY_STOP' || strategy?.status === 'RECONCILIATION_REQUIRED' ? 'red' : 'blue'}
      />
      <Card
        label="Zebu Connection"
        value={zebu?.connectionStatus.replace(/_/g, ' ') ?? 'DISCONNECTED'}
        sub={zebu?.availableMargin ? `Margin ₹${Number(zebu.availableMargin).toLocaleString('en-IN')}` : 'Verify account'}
        tone={zebu?.connectionStatus === 'CONNECTED' ? 'green' : 'red'}
      />
      <Card
        label="Market Feed"
        value={sensex?.marketConnected ? (sensex.feedStale ? 'STALE' : 'LIVE') : 'OFFLINE'}
        sub={sensex?.lastUpdatedAt ? `Tick ${new Date(sensex.lastUpdatedAt).toLocaleTimeString()}` : 'No ticks'}
        tone={sensex?.marketConnected && !sensex.feedStale ? 'green' : 'amber'}
      />

      <Card
        label="Current Position"
        value={pos ? pos.tradingSymbol : 'FLAT'}
        sub={pos ? `${pos.optionType} | Qty ${pos.openQuantity} (${pos.lots}L)` : 'No open contract'}
        tone={pos ? 'blue' : 'default'}
      />
      <Card
        label="Option Entry"
        value={pos ? `₹${pos.averageEntryPrice}` : '—'}
        sub={pos?.isSimulated ? 'Paper simulated fill' : pos ? 'Verified broker fill' : 'Actual fill premium'}
      />
      <Card
        label="Option LTP"
        value={pos?.currentOptionLtp ? `₹${pos.currentOptionLtp}` : '—'}
        sub={pos ? 'Live BFO option feed' : '—'}
      />
      <Card
        label="Initial SL (-50%)"
        value={pos ? `₹${pos.initialStopLoss}` : '—'}
        sub={pos ? `Active SL: ₹${pos.activeStopLoss}` : '50% of entry premium'}
        tone={pos ? 'red' : 'default'}
      />
      <Card
        label="Breakeven (+30%)"
        value={pos ? (pos.breakevenActivated ? 'ACTIVE' : `Trigger ₹${pos.breakevenTriggerPrice}`) : '—'}
        sub={pos?.breakevenActivated ? `SL locked @ ₹${pos.activeStopLoss}` : 'Moves SL to entry'}
        tone={pos?.breakevenActivated ? 'green' : 'amber'}
      />
      <Card
        label="Unrealized P&L"
        value={pos?.unrealizedPnl ? `₹${pos.unrealizedPnl}` : '₹0.00'}
        sub={pos ? 'Live option MTM' : 'No open position'}
        tone={unrealizedNum === null ? 'default' : unrealizedNum >= 0 ? 'green' : 'red'}
      />
      <Card
        label="Realized Daily P&L"
        value={`₹${strategy?.realizedDailyPnl ?? '0.00'}`}
        sub="Net after est. charges"
        tone={realizedNum > 0 ? 'green' : realizedNum < 0 ? 'red' : 'default'}
      />
    </div>
  );
}
