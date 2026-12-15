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
    <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-5 text-black">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-black">Order Book</h2>
          <p className="text-xs text-neutral-700">
            Complete audit trail of internal &amp; Zebu broker orders, partial fills, and rejections.
            {selectedDate ? ` Showing ${filteredOrders.length} order(s) for ${selectedDate}.` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs font-medium text-neutral-800">
            <span>Date:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-black"
            />
          </label>
          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate('')}
              className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-black hover:bg-neutral-100"
            >
              All Dates
            </button>
          )}
          <button
            onClick={onRefresh}
            className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-black hover:bg-neutral-100"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-sky-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-sky-200 bg-[#f0f9ff] text-[11px] uppercase text-neutral-700">
            <tr>
              <th className="px-3 py-2.5">Time</th>
              <th className="px-3 py-2.5">Mode</th>
              <th className="px-3 py-2.5">Symbol</th>
              <th className="px-3 py-2.5">Side</th>
              <th className="px-3 py-2.5">Purpose</th>
              <th className="px-3 py-2.5">Qty (Fill/Req)</th>
              <th className="px-3 py-2.5">Avg Fill</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Broker Order ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-100 font-mono text-black">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center font-sans text-neutral-600">
                  {selectedDate ? `No orders found for ${selectedDate}.` : 'No orders recorded yet.'}
                </td>
              </tr>
            ) : (
              filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-[#f0f9ff]/60">
                  <td className="px-3 py-2.5 text-neutral-700">{new Date(o.submittedAt).toLocaleString()}</td>
                  <td className="px-3 py-2.5">
                    <span className="rounded border border-neutral-300 bg-[#f0f9ff] px-1.5 py-0.5 text-[10px] font-semibold text-black">
                      LIVE
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-black">{o.brokerTradingSymbol}</td>
                  <td className={`px-3 py-2.5 font-bold ${o.transactionType === 'BUY' ? 'text-emerald-700' : 'text-red-600'}`}>
                    {o.transactionType}
                  </td>
                  <td className="px-3 py-2.5 text-black">{o.purpose}</td>
                  <td className="px-3 py-2.5 text-black">{o.filledQuantity}/{o.requestedQuantity}</td>
                  <td className="px-3 py-2.5 text-black">{o.averageFillPrice ? `₹${Number(o.averageFillPrice).toFixed(2)}` : '—'}</td>
                  <td className="px-3 py-2.5">
                    <span className="rounded border border-neutral-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-black">{o.status}</span>
                    {o.rejectionReason && <div className="mt-0.5 font-sans text-[10px] text-red-600">{o.rejectionReason}</div>}
                  </td>
                  <td className="px-3 py-2.5 text-neutral-700">{o.brokerOrderId ?? '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
