import { useMemo, useState } from 'react';
import { TradeRecord } from '../types/trading';

interface TradeHistoryPageProps {
  trades: TradeRecord[];
  onRefresh: () => void;
}

export function TradeHistoryPage({ trades, onRefresh }: TradeHistoryPageProps) {
  const [selectedSlot, setSelectedSlot] = useState<number | 'ALL'>('ALL');

  const filteredTrades = useMemo(() => {
    if (selectedSlot === 'ALL') return trades;
    return trades.filter((t) => (t.accountSlot ?? 1) === selectedSlot);
  }, [trades, selectedSlot]);

  return (
    <div className="surface-card p-6 text-[#0f172a]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Closed Positions</div>
          <h2 className="mt-0.5 text-base font-bold tracking-tight text-[#0f172a]">Trade History</h2>
          <p className="text-xs text-slate-500">Completed SENSEX option trades with actual entry/exit premiums, breakeven status, and realized P&amp;L.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-[#f8fafc] p-1 text-[11px] font-semibold">
            {(['ALL', 1, 2, 3, 4] as const).map((slotVal) => (
              <button
                key={String(slotVal)}
                type="button"
                onClick={() => setSelectedSlot(slotVal)}
                className={`rounded-lg px-2.5 py-1 transition ${
                  selectedSlot === slotVal
                    ? 'bg-[#090d16] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white hover:text-[#0f172a]'
                }`}
              >
                {slotVal === 'ALL' ? 'All Acc' : `Acc ${slotVal}`}
              </button>
            ))}
          </div>
          <button
            onClick={onRefresh}
            className="rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-slate-100"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-[#f8fafc] text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">
            <tr>
              <th className="px-3.5 py-3">Date</th>
              <th className="px-3.5 py-3">Account</th>
              <th className="px-3.5 py-3">Mode</th>
              <th className="px-3.5 py-3">Contract</th>
              <th className="px-3.5 py-3">Qty</th>
              <th className="px-3.5 py-3">Entry</th>
              <th className="px-3.5 py-3">Exit</th>
              <th className="px-3.5 py-3">Breakeven</th>
              <th className="px-3.5 py-3">Exit Reason</th>
              <th className="px-3.5 py-3">Realized P&amp;L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-[#0f172a]">
            {filteredTrades.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-8 text-center font-sans text-slate-500">
                  No closed trades recorded yet.
                </td>
              </tr>
            ) : (
              filteredTrades.map((t) => {
                const pnl = Number(t.grossPnl ?? t.netPnl ?? 0);
                return (
                  <tr key={t.id} className="hover:bg-[#f8fafc]">
                    <td className="px-3.5 py-2.5 text-[#0f172a]">{t.tradingDate}</td>
                    <td className="px-3.5 py-2.5">
                      <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                        Acc {t.accountSlot ?? 1}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="rounded-md border border-slate-200 bg-[#f8fafc] px-2 py-0.5 text-[10px] font-semibold text-[#0f172a]">
                        LIVE
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 font-semibold text-[#0f172a]">{t.tradingSymbol}</td>
                    <td className="px-3.5 py-2.5 text-[#0f172a]">{t.totalEntryQuantity}</td>
                    <td className="px-3.5 py-2.5 text-[#0f172a]">₹{Number(t.averageEntryPrice).toFixed(2)}</td>
                    <td className="px-3.5 py-2.5 text-[#0f172a]">{t.averageExitPrice ? `₹${Number(t.averageExitPrice).toFixed(2)}` : '—'}</td>
                    <td className="px-3.5 py-2.5">{t.breakevenActivated ? 'YES' : 'NO'}</td>
                    <td className="px-3.5 py-2.5 text-[#0f172a]">{t.exitReason ?? '—'}</td>
                    <td className={`px-3.5 py-2.5 font-bold ${pnl >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      ₹{pnl.toFixed(2)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
