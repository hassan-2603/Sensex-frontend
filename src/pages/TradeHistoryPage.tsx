import { TradeRecord } from '../types/trading';

interface TradeHistoryPageProps {
  trades: TradeRecord[];
  onRefresh: () => void;
}

export function TradeHistoryPage({ trades, onRefresh }: TradeHistoryPageProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Trade History</h2>
          <p className="text-xs text-slate-400">Completed SENSEX option trades with actual entry/exit premiums, breakeven status, and net P&L.</p>
        </div>
        <button
          onClick={onRefresh}
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
        >
          Refresh
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 text-[11px] uppercase text-slate-400">
            <tr>
              <th className="py-2.5 pr-3">Date</th>
              <th className="py-2.5 pr-3">Mode</th>
              <th className="py-2.5 pr-3">Contract</th>
              <th className="py-2.5 pr-3">Qty</th>
              <th className="py-2.5 pr-3">Entry</th>
              <th className="py-2.5 pr-3">Exit</th>
              <th className="py-2.5 pr-3">Breakeven</th>
              <th className="py-2.5 pr-3">Exit Reason</th>
              <th className="py-2.5 pr-3">Gross P&L</th>
              <th className="py-2.5 pr-3">Charges</th>
              <th className="py-2.5 pr-3">Net P&L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 font-mono">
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
                  <tr key={t.id} className="hover:bg-slate-900/50">
                    <td className="py-2.5 pr-3 text-slate-300">{t.tradingDate}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] ${t.isSimulated ? 'bg-sky-500/20 text-sky-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                        {t.isSimulated ? 'PAPER' : 'LIVE'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-100">{t.tradingSymbol}</td>
                    <td className="py-2.5 pr-3 text-slate-200">{t.totalEntryQuantity}</td>
                    <td className="py-2.5 pr-3 text-slate-200">₹{Number(t.averageEntryPrice).toFixed(2)}</td>
                    <td className="py-2.5 pr-3 text-slate-200">{t.averageExitPrice ? `₹${Number(t.averageExitPrice).toFixed(2)}` : '—'}</td>
                    <td className="py-2.5 pr-3">{t.breakevenActivated ? 'YES' : 'NO'}</td>
                    <td className="py-2.5 pr-3 text-slate-300">{t.exitReason ?? '—'}</td>
                    <td className="py-2.5 pr-3 text-slate-200">₹{Number(t.grossPnl ?? 0).toFixed(2)}</td>
                    <td className="py-2.5 pr-3 text-amber-300">₹{Number(t.estimatedCharges ?? 0).toFixed(2)}</td>
                    <td className={`py-2.5 pr-3 font-semibold ${net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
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
