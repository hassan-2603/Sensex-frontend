import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { CalendarDayDetail, CalendarMonthEntry } from '../types/trading';

function getCurrentIstDate(): string {
  const now = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function TradeCalendarPage() {
  const todayIst = useMemo(() => getCurrentIstDate(), []);
  const [yearMonth, setYearMonth] = useState(() => todayIst.slice(0, 7));
  const [entries, setEntries] = useState<CalendarMonthEntry[]>([]);
  const [overallSummary, setOverallSummary] = useState<{
    combinedNetPnl: string;
    totalDays: number;
    profitableDays: number;
    losingDays: number;
    noTradeDays: number;
  } | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(todayIst);
  const [dayDetail, setDayDetail] = useState<CalendarDayDetail | null>(null);
  const [loadingMonth, setLoadingMonth] = useState(false);
  const [loadingDay, setLoadingDay] = useState(false);

  const loadMonth = useCallback(async (ym: string) => {
    setLoadingMonth(true);
    try {
      const res = await api.getCalendarMonth(ym);
      setEntries(res.entries);
      if (res.overallSummary) setOverallSummary(res.overallSummary);
    } finally {
      setLoadingMonth(false);
    }
  }, []);

  const loadDay = useCallback(async (date: string) => {
    setLoadingDay(true);
    try {
      const res = await api.getCalendarDay(date);
      setDayDetail(res.detail);
    } finally {
      setLoadingDay(false);
    }
  }, []);

  useEffect(() => {
    void loadMonth(yearMonth);
  }, [yearMonth, loadMonth]);

  useEffect(() => {
    void loadDay(selectedDate);
  }, [selectedDate, loadDay]);

  const shiftMonth = (delta: number) => {
    const [y, m] = yearMonth.split('-').map(Number);
    const next = new Date(Date.UTC(y, m - 1 + delta, 1));
    const nextYm = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}`;
    setYearMonth(nextYm);
  };

  const entryByDate = useMemo(() => {
    const map = new Map<string, CalendarMonthEntry>();
    for (const e of entries) map.set(e.tradingDate, e);
    return map;
  }, [entries]);

  const calendarCells = useMemo(() => {
    const [y, m] = yearMonth.split('-').map(Number);
    const firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const cells: Array<{ date: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < firstDow; i++) cells.push({ date: null, dayNum: null });
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        date: `${yearMonth}-${String(d).padStart(2, '0')}`,
        dayNum: d,
      });
    }
    return cells;
  }, [yearMonth]);

  const cellStyle = (entry?: CalendarMonthEntry) => {
    if (!entry) return 'border-sky-200 bg-white text-black';
    switch (entry.tradeStatus) {
      case 'PROFIT':
        return 'border-emerald-400 bg-emerald-50 text-emerald-800';
      case 'LOSS':
        return 'border-red-400 bg-red-50 text-red-700';
      case 'BLOCKED':
        return 'border-neutral-400 bg-neutral-100 text-black';
      case 'PARTIAL_OR_UNRESOLVED':
        return 'border-neutral-500 bg-neutral-200 text-black';
      default:
        return 'border-sky-200 bg-white text-neutral-700';
    }
  };

  const monthLabel = useMemo(() => {
    const [y, m] = yearMonth.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-IN', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }, [yearMonth]);

  const combinedPnlNum = overallSummary ? Number(overallSummary.combinedNetPnl) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sky-200/80 bg-[#f0f9ff] px-5 py-4 text-black">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-700">
            Combined Net P&amp;L (All Dates)
          </div>
          <div
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              combinedPnlNum > 0 ? 'text-emerald-700' : combinedPnlNum < 0 ? 'text-red-600' : 'text-black'
            }`}
          >
            {combinedPnlNum > 0 ? '+' : combinedPnlNum < 0 ? '-' : ''}₹
            {Math.abs(combinedPnlNum).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>

        {overallSummary && (
          <div className="flex flex-wrap gap-3 text-xs">
            <div className="rounded-lg border border-sky-200 bg-white px-3 py-2 text-center">
              <div className="text-[10px] font-semibold uppercase text-neutral-600">Total Days</div>
              <div className="mt-0.5 font-mono font-bold text-black">{overallSummary.totalDays}</div>
            </div>
            <div className="rounded-lg border border-sky-200 bg-white px-3 py-2 text-center">
              <div className="text-[10px] font-semibold uppercase text-neutral-600">Profit Days</div>
              <div className="mt-0.5 font-mono font-bold text-emerald-700">{overallSummary.profitableDays}</div>
            </div>
            <div className="rounded-lg border border-sky-200 bg-white px-3 py-2 text-center">
              <div className="text-[10px] font-semibold uppercase text-neutral-600">Loss Days</div>
              <div className="mt-0.5 font-mono font-bold text-red-600">{overallSummary.losingDays}</div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-5 text-black lg:col-span-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-black" />
              <h2 className="text-base font-bold text-black">Trade Calendar — {monthLabel}</h2>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDate(e.target.value);
                    setYearMonth(e.target.value.slice(0, 7));
                  }
                }}
                className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-black"
              />
              <button
                onClick={() => shiftMonth(-1)}
                className="rounded-md border border-neutral-300 bg-white p-1.5 text-black hover:bg-neutral-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => shiftMonth(1)}
                className="rounded-md border border-neutral-300 bg-white p-1.5 text-black hover:bg-neutral-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap gap-3 text-[11px] text-neutral-800">
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />Profit</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-red-600" />Loss</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm border border-neutral-400 bg-white" />No Trade</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-neutral-500" />Blocked / Partial</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-neutral-700">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">{w}</div>
            ))}
          </div>

          <div className={`mt-1 grid grid-cols-7 gap-1.5 ${loadingMonth ? 'opacity-60' : ''}`}>
            {calendarCells.map((cell, idx) => {
              if (!cell.date) return <div key={`empty-${idx}`} className="h-20 rounded-lg bg-white/40" />;
              const entry = entryByDate.get(cell.date);
              const isSelected = cell.date === selectedDate;
              const isToday = cell.date === todayIst;
              return (
                <button
                  key={cell.date}
                  onClick={() => setSelectedDate(cell.date!)}
                  className={`flex h-20 flex-col justify-between rounded-lg border p-2 text-left transition ${cellStyle(entry)} ${
                    isSelected ? 'ring-2 ring-black' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold ${isToday ? 'rounded bg-black px-1.5 text-white' : ''}`}>
                      {cell.dayNum}
                    </span>
                    {entry?.signalDirection && (
                      <span className="rounded border border-neutral-300 bg-white px-1 text-[10px] font-bold text-black">{entry.signalDirection}</span>
                    )}
                  </div>
                  {entry ? (
                    <div className="truncate font-mono text-[10px] font-semibold">
                      {entry.tradeStatus === 'PROFIT' || entry.tradeStatus === 'LOSS'
                        ? `₹${entry.netPnl}`
                        : entry.tradeStatus.replace(/_/g, ' ')}
                    </div>
                  ) : (
                    <div className="text-[10px] text-neutral-400">—</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-5 text-black lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-black">Daily Trading Record — {selectedDate}</h3>
              <p className="text-xs text-neutral-700">Persisted in PostgreSQL (Asia/Kolkata). Historical records are never overwritten.</p>
            </div>
            {dayDetail && (
              <span className="rounded-full border border-neutral-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-black">
                {dayDetail.summary.finalTradeStatus.replace(/_/g, ' ')}
              </span>
            )}
          </div>

          {loadingDay ? (
            <div className="py-12 text-center text-xs text-neutral-700">Loading daily record...</div>
          ) : !dayDetail ? (
            <div className="rounded-lg border border-dashed border-sky-300 bg-white p-10 text-center text-xs text-neutral-700">
              No trading record stored for {selectedDate}.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-sky-200 bg-white p-3 sm:grid-cols-4">
                <div><div className="text-neutral-600">Trades</div><div className="font-mono font-bold text-black">{dayDetail.summary.numberOfTrades}</div></div>
                <div><div className="text-neutral-600">Lots Traded</div><div className="font-mono font-bold text-black">{dayDetail.summary.totalLotsTraded}</div></div>
                <div><div className="text-neutral-600">Allocated / Used</div><div className="font-mono text-black">₹{dayDetail.summary.capitalAllocated ?? '—'} / ₹{dayDetail.summary.actualCapitalUsed ?? '—'}</div></div>
                <div>
                  <div className="text-neutral-600">Net P&L</div>
                  <div className={`font-mono font-bold ${Number(dayDetail.summary.netPnl) >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                    ₹{dayDetail.summary.netPnl}
                  </div>
                </div>
              </div>

              {dayDetail.summary.noTradeReason && (
                <div className="rounded-lg border border-neutral-300 bg-white p-3 text-black">
                  <strong>No-Trade / Block Reason:</strong> {dayDetail.summary.noTradeReason}
                </div>
              )}

              <div className="rounded-lg border border-sky-200 bg-white p-3">
                <div className="mb-2 font-bold text-black">Daily Account Information</div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-black">
                  <div>Starting Capital: ₹{dayDetail.accountInfo.startingCapital ?? '—'}</div>
                  <div>Avail. at Start: ₹{dayDetail.accountInfo.availableFundsAtStart ?? '—'}</div>
                  <div>Mode: {dayDetail.accountInfo.allocationMode ?? '—'} ({dayDetail.accountInfo.capitalPercentage ?? '—'}%)</div>
                  <div>Allocated: ₹{dayDetail.accountInfo.allocatedCapital ?? '—'}</div>
                  <div>Committed: ₹{dayDetail.accountInfo.actualFundsCommitted ?? '—'}</div>
                  <div>Remaining: ₹{dayDetail.accountInfo.remainingUnallocatedCapital ?? '—'}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-sky-200 bg-white p-3">
                  <div className="mb-2 font-bold text-black">Strategy & Signal</div>
                  <div className="space-y-1 font-mono text-[11px] text-black">
                    <div>Open Ref: {dayDetail.strategyInfo.dayOpenReference ?? '—'}</div>
                    <div>CE / PE: {dayDetail.strategyInfo.ceTrigger ?? '—'} / {dayDetail.strategyInfo.peTrigger ?? '—'}</div>
                    <div>Signal: {dayDetail.strategyInfo.signalDirection ?? '—'} @ {dayDetail.strategyInfo.signalCandleClose ?? '—'}</div>
                    <div>Contract: {dayDetail.strategyInfo.selectedContract ?? '—'}</div>
                    <div>Strike / Expiry: {dayDetail.strategyInfo.selectedAtmStrike ?? '—'} / {dayDetail.strategyInfo.selectedExpiry ?? '—'}</div>
                  </div>
                </div>

                <div className="rounded-lg border border-sky-200 bg-white p-3">
                  <div className="mb-2 font-bold text-black">Execution & Risk</div>
                  <div className="space-y-1 font-mono text-[11px] text-black">
                    <div>Order ID: {dayDetail.executionInfo.brokerOrderId ?? dayDetail.executionInfo.orderId ?? '—'}</div>
                    <div>Lots (Fill/Req): {dayDetail.executionInfo.filledLots}/{dayDetail.executionInfo.requestedLots} ({dayDetail.executionInfo.filledQuantity} qty)</div>
                    <div>Entry / Exit: ₹{dayDetail.executionInfo.averageEntryPrice ?? '—'} / ₹{dayDetail.riskManagement.exitPremium ?? '—'}</div>
                    <div>Initial / Final SL: ₹{dayDetail.riskManagement.initialStopLoss ?? '—'} / ₹{dayDetail.riskManagement.finalStopLoss ?? '—'}</div>
                    <div>Exit Reason: {dayDetail.riskManagement.exitReason ?? '—'}</div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-sky-200 bg-white p-3">
                <div className="mb-2 font-bold text-black">Financial Results</div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-black sm:grid-cols-3">
                  <div>Gross P&L: ₹{dayDetail.financialResults.grossPnl}</div>
                  <div>Brokerage: ₹{dayDetail.financialResults.brokerage}</div>
                  <div>Exch Charges: ₹{dayDetail.financialResults.exchangeCharges}</div>
                  <div>Taxes (STT+GST): ₹{dayDetail.financialResults.taxes}</div>
                  <div>Other (SEBI+Stamp): ₹{dayDetail.financialResults.otherCharges}</div>
                  <div>Total Charges: ₹{dayDetail.financialResults.totalCharges}</div>
                  <div className={`font-bold ${Number(dayDetail.financialResults.netRealizedPnl) >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                    Net P&L: ₹{dayDetail.financialResults.netRealizedPnl}
                  </div>
                  <div>ROC (Allocated): {dayDetail.financialResults.returnOnAllocatedPct ? `${dayDetail.financialResults.returnOnAllocatedPct}%` : '—'}</div>
                  <div>ROC (Starting): {dayDetail.financialResults.returnOnStartingPct ? `${dayDetail.financialResults.returnOnStartingPct}%` : '—'}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
