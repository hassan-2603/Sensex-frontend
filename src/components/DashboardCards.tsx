import { LiveSensexSnapshot, StrategySnapshot, ZebuStatus } from '../types/trading';

interface DashboardCardsProps {
  sensex: LiveSensexSnapshot | null;
  strategy: StrategySnapshot | null;
  zebu: ZebuStatus | null;
}

function Card({
  label,
  value,
  sub,
  tone = 'default',
  featured = false,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: 'default' | 'green' | 'red';
  featured?: boolean;
}) {
  if (featured) {
    const featTone =
      tone === 'green' ? 'text-[#5eead4]' : tone === 'red' ? 'text-rose-300' : 'text-white';
    return (
      <div className="hero-navy-teal rounded-2xl border border-teal-900/40 p-3.5 text-white shadow-[0_6px_20px_-6px_rgba(9,29,52,0.4)]">
        <div className="relative text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-300/80">{label}</div>
        <div className={`relative mt-1.5 truncate text-lg font-extrabold tracking-tight tabular-nums ${featTone}`}>{value}</div>
        {sub && <div className="relative mt-1 truncate text-[11px] font-medium text-slate-300">{sub}</div>}
      </div>
    );
  }

  const toneClass =
    tone === 'green'
      ? 'text-emerald-600'
      : tone === 'red'
        ? 'text-red-600'
        : 'text-[#0f172a]';

  return (
    <div className="surface-card p-3.5 transition hover:border-slate-300">
      <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">{label}</div>
      <div className={`mt-1.5 truncate text-lg font-extrabold tracking-tight tabular-nums ${toneClass}`}>{value}</div>
      {sub && <div className="mt-1 truncate text-[11px] font-medium text-slate-500">{sub}</div>}
    </div>
  );
}

export function DashboardCards({ sensex, strategy, zebu }: DashboardCardsProps) {
  const positions =
    strategy?.activePositions && strategy.activePositions.length > 0
      ? strategy.activePositions
      : strategy?.activePosition
        ? [strategy.activePosition]
        : [];
  const pos = positions[0] ?? null;
  const totalOpenQty = positions.reduce((sum, p) => sum + p.openQuantity, 0);
  const totalOpenLots = positions.reduce((sum, p) => sum + p.lots, 0);
  const changeNum = sensex?.change ? Number(sensex.change) : null;
  const unrealizedNum =
    positions.length > 0
      ? positions.reduce((sum, p) => sum + Number(p.unrealizedPnl ?? 0), 0)
      : null;
  const realizedNum = strategy?.realizedDailyPnl ? Number(strategy.realizedDailyPnl) : 0;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
      <Card
        label="Live SENSEX"
        featured
        value={sensex?.ltp ? Number(sensex.ltp).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
        sub={
          sensex?.change && sensex?.changePct
            ? `${changeNum && changeNum >= 0 ? '+' : ''}${sensex.change} (${sensex.changePct}%)`
            : 'Loading BSE SENSEX'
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
        tone={strategy?.status === 'EMERGENCY_STOP' || strategy?.status === 'RECONCILIATION_REQUIRED' ? 'red' : 'default'}
      />
      <Card
        label="Zebu Connection"
        value={zebu?.connectionStatus.replace(/_/g, ' ') ?? 'DISCONNECTED'}
        sub={zebu?.availableMargin ? `Margin ₹${Number(zebu.availableMargin).toLocaleString('en-IN')}` : 'Verify account'}
        tone={zebu?.connectionStatus === 'CONNECTED' ? 'green' : 'red'}
      />
      <Card
        label="Market Feed"
        value={sensex?.marketConnected ? (sensex.feedStale ? 'STALE' : 'LIVE') : sensex?.available ? 'BSE FEED' : 'OFFLINE'}
        sub={sensex?.lastUpdatedAt ? `Updated ${new Date(sensex.lastUpdatedAt).toLocaleTimeString()}` : 'No ticks'}
        tone={sensex?.marketConnected && !sensex.feedStale ? 'green' : 'default'}
      />

      <Card
        label="Current Position"
        value={
          positions.length > 1
            ? `${positions.length} OPEN LEGS`
            : pos
              ? pos.tradingSymbol
              : 'FLAT'
        }
        sub={
          positions.length > 1
            ? `${pos?.optionType} | Total ${totalOpenQty} (${totalOpenLots}L)`
            : pos
              ? `${pos.optionType} | Qty ${pos.openQuantity} (${pos.lots}L)`
              : 'No open contract'
        }
      />
      <Card
        label="Option Entry"
        value={pos ? `₹${pos.averageEntryPrice}` : '—'}
        sub={pos ? 'Verified broker fill' : 'Actual fill premium'}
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
        tone={pos?.breakevenActivated ? 'green' : 'default'}
      />
      <Card
        label="Unrealized P&L"
        value={
          unrealizedNum !== null
            ? `₹${unrealizedNum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : '₹0.00'
        }
        sub={positions.length > 1 ? `Combined (${positions.length} legs)` : pos ? 'Live option MTM' : 'No open position'}
        tone={unrealizedNum === null ? 'default' : unrealizedNum >= 0 ? 'green' : 'red'}
      />
      <Card
        label="Realized Daily P&L"
        featured
        value={`₹${strategy?.realizedDailyPnl ?? '0.00'}`}
        sub="Net after broker charges"
        tone={realizedNum > 0 ? 'green' : realizedNum < 0 ? 'red' : 'default'}
      />
    </div>
  );
}
