import { LiveSensexSnapshot, StrategySnapshot, ZebuStatus } from '../types/trading';

interface DashboardCardsProps {
  sensex: LiveSensexSnapshot | null;
  strategy: StrategySnapshot | null;
  zebu: ZebuStatus | null;
}

function HeroCard({
  label,
  value,
  sub,
  badge,
  badgeTone = 'neutral',
  tone = 'default',
  dark = false,
}: {
  label: string;
  value: string;
  sub?: string;
  badge?: string;
  badgeTone?: 'neutral' | 'green' | 'red' | 'teal';
  tone?: 'default' | 'green' | 'red';
  dark?: boolean;
}) {
  if (dark) {
    const valTone =
      tone === 'green' ? 'text-[#5eead4]' : tone === 'red' ? 'text-rose-300' : 'text-white';
    const badgeClass =
      badgeTone === 'green' || badgeTone === 'teal'
        ? 'border-teal-400/30 bg-teal-400/15 text-[#5eead4]'
        : badgeTone === 'red'
          ? 'border-rose-400/30 bg-rose-500/20 text-rose-200'
          : 'border-white/15 bg-white/10 text-slate-200';

    return (
      <div className="hero-navy-teal flex flex-col justify-between rounded-2xl border border-teal-900/40 p-6 text-white shadow-[0_10px_28px_-8px_rgba(9,29,52,0.45)]">
        <div className="relative flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-300/85">
            {label}
          </span>
          {badge && (
            <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wide ${badgeClass}`}>
              {badge}
            </span>
          )}
        </div>
        <div className={`relative mt-3 truncate font-mono text-3xl font-extrabold tracking-tight tabular-nums sm:text-[34px] ${valTone}`}>
          {value}
        </div>
        {sub && <div className="relative mt-2.5 truncate text-xs font-medium text-slate-300">{sub}</div>}
      </div>
    );
  }

  const valTone =
    tone === 'green' ? 'text-emerald-600' : tone === 'red' ? 'text-red-600' : 'text-[#0f172a]';
  const badgeClass =
    badgeTone === 'green'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : badgeTone === 'red'
        ? 'border-red-200 bg-red-50 text-red-700'
        : 'border-slate-200 bg-[#f8fafc] text-slate-700';

  return (
    <div className="surface-card flex flex-col justify-between p-6 transition hover:border-slate-300">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
          {label}
        </span>
        {badge && (
          <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wide ${badgeClass}`}>
            {badge}
          </span>
        )}
      </div>
      <div className={`mt-3 truncate font-mono text-3xl font-extrabold tracking-tight tabular-nums sm:text-[34px] ${valTone}`}>
        {value}
      </div>
      {sub && <div className="mt-2.5 truncate text-xs font-medium text-slate-500">{sub}</div>}
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
  badge,
  badgeTone = 'neutral',
  tone = 'default',
}: {
  label: string;
  value: string;
  sub?: string;
  badge?: string;
  badgeTone?: 'neutral' | 'green' | 'red';
  tone?: 'default' | 'green' | 'red';
}) {
  const toneClass =
    tone === 'green'
      ? 'text-emerald-600'
      : tone === 'red'
        ? 'text-red-600'
        : 'text-[#0f172a]';
  const badgeClass =
    badgeTone === 'green'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : badgeTone === 'red'
        ? 'border-red-200 bg-red-50 text-red-700'
        : 'border-slate-200 bg-[#f8fafc] text-slate-600';

  return (
    <div className="surface-card p-5 transition hover:border-slate-300">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-slate-500">{label}</span>
        {badge && (
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeClass}`}>
            {badge}
          </span>
        )}
      </div>
      <div className={`mt-2.5 truncate font-mono text-2xl font-extrabold tracking-tight tabular-nums ${toneClass}`}>
        {value}
      </div>
      {sub && <div className="mt-1.5 truncate text-xs font-medium text-slate-500">{sub}</div>}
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

  const feedLabel = sensex?.marketConnected
    ? sensex.feedStale
      ? 'FEED STALE'
      : 'LIVE FEED'
    : sensex?.available
      ? 'BSE FEED'
      : 'OFFLINE';

  const positionBadge =
    positions.length > 1
      ? `${positions.length} OPEN LEGS`
      : pos
        ? pos.tradingSymbol
        : 'FLAT';

  const positionSub =
    positions.length > 1
      ? `${pos?.optionType} | Total ${totalOpenQty} (${totalOpenLots}L) • Combined MTM`
      : pos
        ? `${pos.optionType} | Qty ${pos.openQuantity} (${pos.lots}L) • Avg ₹${pos.averageEntryPrice}`
        : 'No open option contract';

  return (
    <div className="space-y-5">
      {/* Row 1: Primary Hero Value Boxes */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <HeroCard
          dark
          label="Live SENSEX"
          value={sensex?.ltp ? Number(sensex.ltp).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
          badge={feedLabel}
          badgeTone={sensex?.marketConnected && !sensex.feedStale ? 'teal' : 'neutral'}
          sub={
            sensex?.change && sensex?.changePct
              ? `${changeNum && changeNum >= 0 ? '+' : ''}${sensex.change} (${sensex.changePct}%)`
              : sensex?.lastUpdatedAt
                ? `Updated ${new Date(sensex.lastUpdatedAt).toLocaleTimeString()}`
                : 'Loading BSE SENSEX'
          }
          tone={changeNum === null ? 'default' : changeNum >= 0 ? 'green' : 'red'}
        />

        <HeroCard
          label="Unrealized P&L"
          value={
            unrealizedNum !== null
              ? `₹${unrealizedNum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
              : '₹0.00'
          }
          badge={positionBadge}
          badgeTone={positions.length > 0 ? 'green' : 'neutral'}
          sub={positionSub}
          tone={unrealizedNum === null ? 'default' : unrealizedNum >= 0 ? 'green' : 'red'}
        />

        <HeroCard
          dark
          label="Realized Daily P&L"
          value={`₹${Number(strategy?.realizedDailyPnl ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          badge={zebu?.availableMargin ? `Margin ₹${Number(zebu.availableMargin).toLocaleString('en-IN')}` : 'Zebu Margin —'}
          badgeTone={zebu?.connectionStatus === 'CONNECTED' ? 'teal' : 'red'}
          sub={`Net after broker charges • ${zebu?.connectionStatus === 'CONNECTED' ? 'Zebu Connected' : 'Verify Zebu Account'}`}
          tone={realizedNum > 0 ? 'green' : realizedNum < 0 ? 'red' : 'default'}
        />
      </div>

      {/* Row 2: Daily Trigger Levels & Strategy State */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="09:15 Opening Ref"
          value={strategy?.dayOpenSynthetic ? Number(strategy.dayOpenSynthetic).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
          sub={strategy?.parityStrike ? `Strike ${strategy.parityStrike}` : 'Opening index reference'}
        />
        <MetricCard
          label="CE Trigger (+0.5%)"
          value={strategy?.ceTrigger ? Number(strategy.ceTrigger).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
          sub="1m Close >= CE Trigger"
          tone="green"
        />
        <MetricCard
          label="PE Trigger (-0.5%)"
          value={strategy?.peTrigger ? Number(strategy.peTrigger).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
          sub="1m Close <= PE Trigger"
          tone="red"
        />
        <MetricCard
          label="Strategy Status"
          value={strategy?.status.replace(/_/g, ' ') ?? 'LOADING'}
          badge={zebu?.connectionStatus.replace(/_/g, ' ') ?? 'DISCONNECTED'}
          badgeTone={zebu?.connectionStatus === 'CONNECTED' ? 'green' : 'red'}
          sub={strategy?.dailyLocked ? 'Daily trade limit locked' : 'Entry window 09:20–12:00 IST'}
          tone={strategy?.status === 'EMERGENCY_STOP' || strategy?.status === 'RECONCILIATION_REQUIRED' ? 'red' : 'default'}
        />
      </div>

      {/* Row 3: Active Trade Telemetry (appears cleanly when position is live) */}
      {pos && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Option Entry"
            value={`₹${pos.averageEntryPrice}`}
            sub="Verified broker average fill"
          />
          <MetricCard
            label="Option LTP"
            value={pos.currentOptionLtp ? `₹${pos.currentOptionLtp}` : '—'}
            sub="Live BFO option quote"
          />
          <MetricCard
            label="Initial SL (-50%)"
            value={`₹${pos.initialStopLoss}`}
            sub={`Active SL: ₹${pos.activeStopLoss}`}
            tone="red"
          />
          <MetricCard
            label="Breakeven (+30%)"
            value={pos.breakevenActivated ? 'ACTIVE' : `Trigger ₹${pos.breakevenTriggerPrice}`}
            sub={pos.breakevenActivated ? `SL locked @ ₹${pos.activeStopLoss}` : 'Moves SL to entry on +30%'}
            tone={pos.breakevenActivated ? 'green' : 'default'}
          />
        </div>
      )}
    </div>
  );
}
