import { OrderRecord } from '../types/trading';

interface OrderBookPageProps {
  orders: OrderRecord[];
  onRefresh: () => void;
}

export function OrderBookPage({ orders, onRefresh }: OrderBookPageProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Order Book</h2>
          <p className="text-xs text-slate-400">Complete audit trail of internal & Zebu broker orders, partial fills, and rejections.</p>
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
              <th className="py-2.5 pr-3">Time</th>
              <th className="py-2.5 pr-3">Mode</th>
              <th className="py-2.5 pr-3">Symbol</th>
              <th className="py-2.5 pr-3">Side</th>
              <th className="py-2.5 pr-3">Purpose</th>
              <th className="py-2.5 pr-3">Qty (Fill/Req)</th>
              <th className="py-2.5 pr-3">Avg Fill</th>
              <th className="py-2.5 pr-3">Status</th>
              <th className="py-2.5 pr-3">Broker Order ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 font-mono">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center font-sans text-slate-500">
                  No orders recorded yet.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-900/50">
                  <td className="py-2.5 pr-3 text-slate-400">{new Date(o.submittedAt).toLocaleString()}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`rounded px-1.5 py-0.5 text-[10px] ${o.isSimulated ? 'bg-sky-500/20 text-sky-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                      {o.isSimulated ? 'PAPER' : 'LIVE'}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-100">{o.brokerTradingSymbol}</td>
                  <td className={`py-2.5 pr-3 font-semibold ${o.transactionType === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {o.transactionType}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-300">{o.purpose}</td>
                  <td className="py-2.5 pr-3 text-slate-200">{o.filledQuantity}/{o.requestedQuantity}</td>
                  <td className="py-2.5 pr-3 text-slate-200">{o.averageFillPrice ? `₹${Number(o.averageFillPrice).toFixed(2)}` : '—'}</td>
                  <td className="py-2.5 pr-3">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200">{o.status}</span>
                    {o.rejectionReason && <div className="mt-0.5 font-sans text-[10px] text-rose-400">{o.rejectionReason}</div>}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-400">{o.brokerOrderId ?? '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
