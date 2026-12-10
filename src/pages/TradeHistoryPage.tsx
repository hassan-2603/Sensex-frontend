import { TradeRecord } from '../types/trading';

interface TradeHistoryPageProps {
  trades: TradeRecord[];
  onRefresh: () => void;
}

export function TradeHistoryPage({ trades, onRefresh }: TradeHistoryPageProps) {
  return (
    <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-5 text-black">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-black">Trade History</h2>
          <p className="text-xs text-neutral-700">Completed SENSEX option trades with actual entry/exit premiums, breakeven status, and net P&L.</p>
        </div>
        <button
          onClick={onRefresh}
          className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-black hover:bg-neutral-100"
        >
          Refresh
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-sky-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-sky-200 bg-[#f0f9ff] text-[11px] uppercase text-neutral-700">
            <tr>
              <th className="px-3 py-2.5">Date</th>
              <th className="px-3 py-2.5">Mode</th>
              <th className="px-3 py-2.5">Contract</th>
              <th className="px-3 py-2.5">Qty</th>
              <th className="px-3 py-2.5">Entry</th>
              <th className="px-3 py-2.5">Exit</th>
              <th className="px-3 py-2.5">Breakeven</th>
              <th className="px-3 py-2.5">Exit Reason</th>
              <th className="px-3 py-2.5">Gross P&L</th>
              <th className="px-3 py-2.5">Charges</th>
              <th className="px-3 py-2.5">Net P&L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-100 font-mono text-black">
            {trades.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-8 text-center font-sans text-neutral-600">
                  No closed trades recorded yet.
                </td>
              </tr>
            ) : (
              trades.map((t) => {
                const net = Number(t.netPnl ?? 0);
                return (
                  <tr key={t.id} className="hover:bg-[#f0f9ff]/60">
                    <td className="px-3 py-2.5 text-black">{t.tradingDate}</td>
                    <td className="px-3 py-2.5">
                      <span className="rounded border border-neutral-300 bg-[#f0f9ff] px-1.5 py-0.5 text-[10px] font-semibold text-black">
                        {t.isSimulated ? 'PAPER' : 'LIVE'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-black">{t.tradingSymbol}</td>
                    <td className="px-3 py-2.5 text-black">{t.totalEntryQuantity}</td>
                    <td className="px-3 py-2.5 text-black">₹{Number(t.averageEntryPrice).toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-black">{t.averageExitPrice ? `₹${Number(t.averageExitPrice).toFixed(2)}` : '—'}</td>
                    <td className="px-3 py-2.5">{t.breakevenActivated ? 'YES' : 'NO'}</td>
                    <td className="px-3 py-2.5 text-black">{t.exitReason ?? '—'}</td>
                    <td className="px-3 py-2.5 text-black">₹{Number(t.grossPnl ?? 0).toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-black">₹{Number(t.estimatedCharges ?? 0).toFixed(2)}</td>
                    <td className={`px-3 py-2.5 font-bold ${net >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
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
