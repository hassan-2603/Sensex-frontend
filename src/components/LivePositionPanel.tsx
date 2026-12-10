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
    <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-4 text-black">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-black">Live Option Position</h3>
        {pos && (
          <span
            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
              pos.isSimulated
                ? 'border-neutral-300 bg-white text-black'
                : 'border-emerald-300 bg-emerald-50 text-emerald-700'
            }`}
          >
            {pos.isSimulated ? 'PAPER SIMULATED' : 'LIVE BROKER'}
          </span>
        )}
      </div>

      {!pos ? (
        <div className="mt-4 rounded-lg border border-dashed border-sky-300 bg-white p-6 text-center text-xs text-neutral-700">
          No active SENSEX option position. When a qualifying 1-min synthetic candle closes between 09:20–12:00 IST, the selected ATM weekly contract will appear here.
        </div>
      ) : (
        <div className="mt-3 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2 rounded-lg border border-sky-200 bg-white p-3">
            <div>
              <div className="text-neutral-600">Contract</div>
              <div className="font-mono font-semibold text-black">{pos.tradingSymbol}</div>
            </div>
            <div>
              <div className="text-neutral-600">Type / Strike</div>
              <div className="font-mono font-semibold text-black">
                {pos.optionType} {pos.strike} ({pos.expiry})
              </div>
            </div>
            <div>
              <div className="text-neutral-600">Quantity</div>
              <div className="font-mono text-black">
                {pos.openQuantity} units ({pos.lots} lots × {pos.lotSize})
              </div>
            </div>
            <div>
              <div className="text-neutral-600">Avg Entry / Live LTP</div>
              <div className="font-mono font-semibold text-black">
                ₹{pos.averageEntryPrice} / ₹{pos.currentOptionLtp ?? '—'}
              </div>
            </div>
            <div>
              <div className="text-neutral-600">Initial SL (-50%)</div>
              <div className="font-mono font-semibold text-red-600">₹{pos.initialStopLoss}</div>
            </div>
            <div>
              <div className="text-neutral-600">Active Stop-Loss</div>
              <div className="font-mono font-semibold text-black">
                ₹{pos.activeStopLoss} {pos.breakevenActivated ? '(BREAKEVEN)' : '(INITIAL)'}
              </div>
            </div>
            <div>
              <div className="text-neutral-600">BE Trigger (+30%)</div>
              <div className="font-mono font-semibold text-emerald-700">₹{pos.breakevenTriggerPrice}</div>
            </div>
            <div>
              <div className="text-neutral-600">Unrealized P&L</div>
              <div
                className={`font-mono font-bold ${
                  Number(pos.unrealizedPnl ?? 0) >= 0 ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                ₹{pos.unrealizedPnl ?? '0.00'}
              </div>
            </div>
          </div>

          <button
            disabled={busy}
            onClick={() => onClosePosition(pos.id)}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-600 bg-red-600 px-3 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            <XCircle className="h-4 w-4" />
            Close Strategy Position Now
          </button>
        </div>
      )}
    </div>
  );
}
