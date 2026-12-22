import { XCircle } from 'lucide-react';
import { StrategySnapshot } from '../types/trading';

interface LivePositionPanelProps {
  strategy: StrategySnapshot | null;
  onClosePosition: (positionId: string) => void;
  busy: boolean;
}

export function LivePositionPanel({ strategy, onClosePosition, busy }: LivePositionPanelProps) {
  const positions =
    strategy?.activePositions && strategy.activePositions.length > 0
      ? strategy.activePositions
      : strategy?.activePosition
        ? [strategy.activePosition]
        : [];

  const totalUnrealized = positions.reduce((sum, p) => sum + Number(p.unrealizedPnl ?? 0), 0);

  return (
    <div className="surface-card p-6 text-[#0f172a]">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Active Exposure</div>
          <h3 className="mt-0.5 text-base font-bold tracking-tight text-[#0f172a]">
            Live Option Position{positions.length > 1 ? `s (${positions.length})` : ''}
          </h3>
        </div>
        {positions.length > 0 && (
          <div className="flex items-center gap-2">
            {positions.length > 1 && (
              <span
                className={`font-mono text-xs font-bold tabular-nums ${
                  totalUnrealized >= 0 ? 'text-emerald-600' : 'text-red-600'
                }`}
              >
                Total: ₹{totalUnrealized.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            )}
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              LIVE BROKER
            </span>
          </div>
        )}
      </div>

      {positions.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-[#f8fafc] p-8 text-center text-xs leading-relaxed text-slate-500">
          No active SENSEX option position. When a qualifying 1-min synthetic candle closes between 09:20–12:00 IST, the selected ATM weekly contract will appear here.
        </div>
      ) : (
        <div className="mt-4 space-y-5 text-xs">
          {positions.map((pos, idx) => (
            <div key={pos.id} className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                    Acc {pos.accountSlot ?? 1}
                  </span>
                  <span>
                    {positions.length > 1 ? `Leg ${idx + 1} — ` : ''}
                    {pos.tradingSymbol}
                  </span>
                </span>
                <span className={pos.breakevenActivated ? 'text-emerald-600' : 'text-slate-600'}>
                  {pos.breakevenActivated ? 'BREAKEVEN LOCKED' : 'INITIAL SL ACTIVE'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3.5 rounded-xl border border-slate-200/80 bg-[#f8fafc] p-4">
                <div>
                  <div className="text-[11px] text-slate-500">Contract</div>
                  <div className="font-mono font-semibold text-[#0f172a]">{pos.tradingSymbol}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Type / Strike</div>
                  <div className="font-mono font-semibold text-[#0f172a]">
                    {pos.optionType} {pos.strike} ({pos.expiry})
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Quantity</div>
                  <div className="font-mono text-[#0f172a]">
                    {pos.openQuantity} units ({pos.lots} lots × {pos.lotSize})
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Avg Entry / Live LTP</div>
                  <div className="font-mono font-semibold text-[#0f172a]">
                    ₹{pos.averageEntryPrice} / ₹{pos.currentOptionLtp ?? '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Initial SL (-50%)</div>
                  <div className="font-mono font-semibold text-red-600">₹{pos.initialStopLoss}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Active Stop-Loss</div>
                  <div className="font-mono font-semibold text-[#0f172a]">
                    ₹{pos.activeStopLoss} {pos.breakevenActivated ? '(BREAKEVEN)' : '(INITIAL)'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">BE Trigger (+30%)</div>
                  <div className="font-mono font-semibold text-emerald-600">₹{pos.breakevenTriggerPrice}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Unrealized P&L</div>
                  <div
                    className={`font-mono font-bold tabular-nums ${
                      Number(pos.unrealizedPnl ?? 0) >= 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    ₹{Number(pos.unrealizedPnl ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              </div>

              <button
                disabled={busy}
                onClick={() => onClosePosition(pos.id)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 py-2.5 font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
              >
                <XCircle className="h-4 w-4" />
                {positions.length > 1 ? `Close ${pos.tradingSymbol} Now` : 'Close Strategy Position Now'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
