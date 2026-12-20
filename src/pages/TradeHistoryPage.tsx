import { TradeRecord } from '../types/trading';

interface TradeHistoryPageProps {
  trades: TradeRecord[];
  onRefresh: () => void;
}

export function TradeHistoryPage({ trades, onRefresh }: TradeHistoryPageProps) {
  return (
    <div className="surface-card p-6 text-[#0f172a]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Closed Positions</div>
          <h2 className="mt-0.5 text-base font-bold tracking-tight text-[#0f172a]">Trade History</h2>
          <p className="text-xs text-slate-500">Completed SENSEX option trades with actual entry/exit premiums, breakeven status, and net P&amp;L.</p>
        </div>
        <button
          onClick={onRefresh}
          className="rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-slate-100"
        >
          Refresh
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-[#f8fafc] text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">
            <tr>
              <th className="px-3.5 py-3">Date</th>
              <th className="px-3.5 py-3">Mode</th>
              <th className="px-3.5 py-3">Contract</th>
              <th className="px-3.5 py-3">Qty</th>
              <th className="px-3.5 py-3">Entry</th>
              <th className="px-3.5 py-3">Exit</th>
              <th className="px-3.5 py-3">Breakeven</th>
              <th className="px-3.5 py-3">Exit Reason</th>
              <th className="px-3.5 py-3">Gross P&amp;L</th>
              <th className="px-3.5 py-3">Charges</th>
              <th className="px-3.5 py-3">Net P&amp;L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-[#0f172a]">
            {trades.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-8 text-center font-sans text-slate-500">
                  No closed trades recorded yet.
                </td>
              </tr>
            ) : (
              trades.map((t) => {
                const net = Number(t.netPnl ?? 0);
                return (
                  <tr key={t.id} className="hover:bg-[#f8fafc]">
                    <td className="px-3.5 py-2.5 text-[#0f172a]">{t.tradingDate}</td>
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
                    <td className="px-3.5 py-2.5 text-[#0f172a]">₹{Number(t.grossPnl ?? 0).toFixed(2)}</td>
                    <td className="px-3.5 py-2.5 text-[#0f172a]">₹{Number(t.estimatedCharges ?? 0).toFixed(2)}</td>
                    <td className={`px-3.5 py-2.5 font-bold ${net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      ₹{net.toFixed(2)}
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
