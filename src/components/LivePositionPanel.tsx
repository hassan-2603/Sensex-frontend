import { XCircle } from 'lucide-react';
import { StrategySnapshot } from '../types/trading';

interface LivePositionPanelProps {
  strategy: StrategySnapshot | null;
  onClosePosition: (positionId: string) => void;
  busy: boolean;
}

export function LivePositionPanel({ strategy, onClosePosition, busy }: LivePositionPanelProps) {
  const pos = strategy?.activePosition;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-100">Live Option Position</h3>
        {pos && (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              pos.isSimulated ? 'bg-sky-500/20 text-sky-300' : 'bg-emerald-500/20 text-emerald-300'
            }`}
          >
            {pos.isSimulated ? 'PAPER SIMULATED' : 'LIVE BROKER'}
          </span>
        )}
      </div>

      {!pos ? (
        <div className="mt-4 rounded-lg border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
          No active SENSEX option position. When a qualifying 1-min synthetic candle closes between 09:20–12:00 IST, the selected ATM weekly contract will appear here.
        </div>
      ) : (
        <div className="mt-3 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-900/70 p-3">
            <div>
              <div className="text-slate-400">Contract</div>
              <div className="font-mono font-semibold text-slate-100">{pos.tradingSymbol}</div>
            </div>
            <div>
              <div className="text-slate-400">Type / Strike</div>
              <div className="font-mono font-semibold text-slate-100">
                {pos.optionType} {pos.strike} ({pos.expiry})
              </div>
            </div>
            <div>
              <div className="text-slate-400">Quantity</div>
              <div className="font-mono text-slate-200">
                {pos.openQuantity} units ({pos.lots} lots × {pos.lotSize})
              </div>
            </div>
            <div>
              <div className="text-slate-400">Avg Entry / Live LTP</div>
              <div className="font-mono text-slate-200">
                ₹{pos.averageEntryPrice} / <span className="text-sky-300">₹{pos.currentOptionLtp ?? '—'}</span>
              </div>
            </div>
            <div>
              <div className="text-slate-400">Initial SL (-50%)</div>
              <div className="font-mono text-rose-400">₹{pos.initialStopLoss}</div>
            </div>
            <div>
              <div className="text-slate-400">Active Stop-Loss</div>
              <div className="font-mono font-semibold text-amber-300">
                ₹{pos.activeStopLoss} {pos.breakevenActivated ? '(BREAKEVEN)' : '(INITIAL)'}
              </div>
            </div>
            <div>
              <div className="text-slate-400">BE Trigger (+30%)</div>
              <div className="font-mono text-emerald-400">₹{pos.breakevenTriggerPrice}</div>
            </div>
            <div>
              <div className="text-slate-400">Unrealized P&L</div>
              <div
                className={`font-mono font-semibold ${
                  Number(pos.unrealizedPnl ?? 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                ₹{pos.unrealizedPnl ?? '0.00'}
              </div>
            </div>
          </div>

          <button
            disabled={busy}
            onClick={() => onClosePosition(pos.id)}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-600/20 px-3 py-2 font-semibold text-rose-300 hover:bg-rose-600/30 disabled:opacity-50"
          >
            <XCircle className="h-4 w-4" />
            Close Strategy Position Now
          </button>
        </div>
      )}
    </div>
  );
}
