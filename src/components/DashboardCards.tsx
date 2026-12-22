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
          badge={
            zebu?.availableMargin
              ? `Margin ₹${Number(zebu.availableMargin).toLocaleString('en-IN')}${
                  zebu.connectedCount && zebu.connectedCount > 1 ? ` (${zebu.connectedCount} Acc)` : ''
                }`
              : 'Zebu Margin —'
          }
          badgeTone={zebu?.connectionStatus === 'CONNECTED' ? 'teal' : 'red'}
          sub={`Realized session P&L • ${
            zebu?.connectedCount && zebu.connectedCount > 0
              ? `${zebu.connectedCount}/4 Zebu Connected`
              : zebu?.connectionStatus === 'CONNECTED'
                ? 'Zebu Connected'
                : 'Verify Zebu Account'
          }`}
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

      {/* Row 3: Option Entry, Live LTP, Current SL & Breakeven (always visible) */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Option Entry"
          value={pos ? `₹${pos.averageEntryPrice}` : '—'}
          sub={positions.length > 1 ? `Primary leg (${pos?.tradingSymbol})` : pos ? 'Verified broker average fill' : 'Actual fill premium'}
        />
        <MetricCard
          label="Option LTP"
          value={pos?.currentOptionLtp ? `₹${pos.currentOptionLtp}` : '—'}
          sub={pos ? 'Live BFO option quote' : 'Live option price'}
        />
        <MetricCard
          label="Current SL"
          value={pos ? `₹${pos.activeStopLoss}` : '—'}
          badge={pos ? (pos.breakevenActivated ? 'BREAKEVEN' : 'INITIAL -50%') : undefined}
          badgeTone={pos?.breakevenActivated ? 'green' : 'red'}
          sub={pos ? `Initial SL (-50%): ₹${pos.initialStopLoss}` : '50% of entry premium'}
          tone={pos ? (pos.breakevenActivated ? 'green' : 'red') : 'default'}
        />
        <MetricCard
          label="Breakeven (+30%)"
          value={pos ? (pos.breakevenActivated ? 'ACTIVE' : `Trigger ₹${pos.breakevenTriggerPrice}`) : '—'}
          badge={pos ? (pos.breakevenActivated ? 'LOCKED' : 'PENDING') : undefined}
          badgeTone={pos?.breakevenActivated ? 'green' : 'neutral'}
          sub={pos?.breakevenActivated ? `SL moved to entry ₹${pos.activeStopLoss}` : 'Moves SL to entry on +30%'}
          tone={pos?.breakevenActivated ? 'green' : 'default'}
        />
      </div>

      {/* Dedicated All-Legs Stop-Loss & Breakeven Monitor Box */}
      <div className="surface-card p-6 text-[#0f172a]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.07em] text-slate-500">
              Multi-Leg Risk Monitor
            </div>
            <h3 className="mt-0.5 text-base font-bold tracking-tight text-[#0f172a]">
              All Legs — Stop-Loss &amp; Breakeven (+30%)
            </h3>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
              positions.length > 0
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-[#f8fafc] text-slate-600'
            }`}
          >
            {positions.length > 0 ? `${positions.length} ACTIVE ${positions.length === 1 ? 'LEG' : 'LEGS'}` : 'NO OPEN LEGS'}
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#f8fafc] text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500">
              <tr>
                <th className="px-4 py-3">Leg / Contract</th>
                <th className="px-4 py-3">Strike</th>
                <th className="px-4 py-3">Qty (Lots)</th>
                <th className="px-4 py-3">Avg Entry</th>
                <th className="px-4 py-3">Live LTP</th>
                <th className="px-4 py-3">Initial SL (-50%)</th>
                <th className="px-4 py-3">Current SL</th>
                <th className="px-4 py-3">Breakeven (+30%)</th>
                <th className="px-4 py-3 text-right">Unrealized P&amp;L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {positions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center font-sans text-xs text-slate-500">
                    No active option legs right now. When 1 or more legs are formed, every leg&apos;s Entry, Initial SL (-50%), Current SL, and Breakeven (+30%) status will display here.
                  </td>
                </tr>
              ) : (
                positions.map((leg, idx) => {
                  const pnl = Number(leg.unrealizedPnl ?? 0);
                  return (
                    <tr key={leg.id} className="hover:bg-[#f8fafc]">
                      <td className="px-4 py-3 font-sans">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                            Acc {leg.accountSlot ?? 1}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                            Leg {idx + 1}
                          </span>
                          <span className="font-mono font-semibold text-[#0f172a]">{leg.tradingSymbol}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#0f172a]">
                        {leg.optionType} {leg.strike}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {leg.openQuantity} ({leg.lots}L)
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#0f172a]">₹{leg.averageEntryPrice}</td>
                      <td className="px-4 py-3 font-semibold text-[#0f172a]">
                        {leg.currentOptionLtp ? `₹${leg.currentOptionLtp}` : '—'}
                      </td>
                      <td className="px-4 py-3 font-semibold text-red-600">₹{leg.initialStopLoss}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-bold ${
                              leg.breakevenActivated ? 'text-emerald-600' : 'text-red-600'
                            }`}
                          >
                            ₹{leg.activeStopLoss}
                          </span>
                          <span
                            className={`rounded-full border px-1.5 py-0.5 font-sans text-[10px] font-bold ${
                              leg.breakevenActivated
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-red-200 bg-red-50 text-red-700'
                            }`}
                          >
                            {leg.breakevenActivated ? 'BE' : 'SL'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-[#0f172a]">₹{leg.breakevenTriggerPrice}</span>
                          <span
                            className={`rounded-full border px-2 py-0.5 font-sans text-[10px] font-bold ${
                              leg.breakevenActivated
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-[#f8fafc] text-slate-600'
                            }`}
                          >
                            {leg.breakevenActivated ? 'ACTIVE' : 'PENDING'}
                          </span>
                        </div>
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-bold tabular-nums ${
                          pnl >= 0 ? 'text-emerald-600' : 'text-red-600'
                        }`}
                      >
                        ₹{pnl.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
