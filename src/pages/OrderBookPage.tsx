import { useMemo, useState } from 'react';
import { OrderRecord } from '../types/trading';

interface OrderBookPageProps {
  orders: OrderRecord[];
  onRefresh: () => void;
}

export function OrderBookPage({ orders, onRefresh }: OrderBookPageProps) {
  const [selectedDate, setSelectedDate] = useState<string>('');

  const filteredOrders = useMemo(() => {
    if (!selectedDate) return orders;
    return orders.filter((o) => {
      if (o.tradingDate) return o.tradingDate === selectedDate;
      const istDate = new Date(new Date(o.submittedAt).getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
      return istDate === selectedDate;
    });
  }, [orders, selectedDate]);

  return (
    <div className="surface-card p-6 text-[#0f172a]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Execution Ledger</div>
          <h2 className="mt-0.5 text-base font-bold tracking-tight text-[#0f172a]">Order Book</h2>
          <p className="text-xs text-slate-500">
            Complete audit trail of internal &amp; Zebu broker orders, partial fills, and rejections.
            {selectedDate ? ` Showing ${filteredOrders.length} order(s) for ${selectedDate}.` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <span>Date:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#f1f5f9] px-3 py-1.5 text-xs font-medium text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
            />
          </label>
          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate('')}
              className="rounded-xl border border-slate-200 bg-[#f8fafc] px-3 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-slate-100"
            >
              All Dates
            </button>
          )}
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
              <th className="px-3.5 py-3">Time</th>
              <th className="px-3.5 py-3">Mode</th>
              <th className="px-3.5 py-3">Symbol</th>
              <th className="px-3.5 py-3">Side</th>
              <th className="px-3.5 py-3">Purpose</th>
              <th className="px-3.5 py-3">Qty (Fill/Req)</th>
              <th className="px-3.5 py-3">Avg Fill</th>
              <th className="px-3.5 py-3">Status</th>
              <th className="px-3.5 py-3">Broker Order ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-[#0f172a]">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center font-sans text-slate-500">
                  {selectedDate ? `No orders found for ${selectedDate}.` : 'No orders recorded yet.'}
                </td>
              </tr>
            ) : (
              filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-[#f8fafc]">
                  <td className="px-3.5 py-2.5 text-slate-600">{new Date(o.submittedAt).toLocaleString()}</td>
                  <td className="px-3.5 py-2.5">
                    <span className="rounded-md border border-slate-200 bg-[#f8fafc] px-2 py-0.5 text-[10px] font-semibold text-[#0f172a]">
                      LIVE
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 font-semibold text-[#0f172a]">{o.brokerTradingSymbol}</td>
                  <td className={`px-3.5 py-2.5 font-bold ${o.transactionType === 'BUY' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {o.transactionType}
                  </td>
                  <td className="px-3.5 py-2.5 text-[#0f172a]">{o.purpose}</td>
                  <td className="px-3.5 py-2.5 text-[#0f172a]">{o.filledQuantity}/{o.requestedQuantity}</td>
                  <td className="px-3.5 py-2.5 text-[#0f172a]">{o.averageFillPrice ? `₹${Number(o.averageFillPrice).toFixed(2)}` : '—'}</td>
                  <td className="px-3.5 py-2.5">
                    <span className="rounded-md border border-slate-200 bg-[#f8fafc] px-2 py-0.5 text-[11px] font-semibold text-[#0f172a]">{o.status}</span>
                    {o.rejectionReason && <div className="mt-0.5 font-sans text-[10px] text-red-600">{o.rejectionReason}</div>}
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-600">{o.brokerOrderId ?? '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
