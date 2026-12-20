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
    if (!entry) return 'border-slate-200 bg-white text-[#0f172a]';
    switch (entry.tradeStatus) {
      case 'PROFIT':
        return 'border-emerald-300 bg-emerald-50 text-emerald-800';
      case 'LOSS':
        return 'border-red-300 bg-red-50 text-red-700';
      case 'BLOCKED':
        return 'border-amber-300 bg-amber-50 text-amber-900';
      case 'PARTIAL_OR_UNRESOLVED':
        return 'border-slate-300 bg-slate-100 text-[#0f172a]';
      default:
        return 'border-slate-200 bg-[#f8fafc] text-slate-600';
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
      <div className="hero-navy-teal flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-2xl border border-teal-900/40 px-7 py-6 text-white shadow-lg">
        <div className="relative">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5eead4]">
            <span className="inline-block h-0.5 w-5 bg-[#5eead4]" />
            Combined Net P&amp;L (All Dates)
          </div>
          <div
            className={`mt-2 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl ${
              combinedPnlNum > 0 ? 'text-[#5eead4]' : combinedPnlNum < 0 ? 'text-rose-300' : 'text-white'
            }`}
          >
            {combinedPnlNum > 0 ? '+' : combinedPnlNum < 0 ? '-' : ''}₹
            {Math.abs(combinedPnlNum).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-300">
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5">● Realized Zebu MYNT net P&amp;L</span>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5">● Actual charges included</span>
          </div>
        </div>

        {overallSummary && (
          <div className="relative grid grid-cols-3 gap-4 rounded-xl border border-white/10 bg-white/[0.05] px-5 py-4 backdrop-blur-sm">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-300/80">Total Days</div>
              <div className="mt-1 text-xl font-bold tabular-nums text-white">{overallSummary.totalDays}</div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-300/80">Profit Days</div>
              <div className="mt-1 text-xl font-bold tabular-nums text-[#5eead4]">{overallSummary.profitableDays}</div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-300/80">Loss Days</div>
              <div className="mt-1 text-xl font-bold tabular-nums text-rose-300">{overallSummary.losingDays}</div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card p-5 text-[#0f172a] lg:col-span-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#2563eb]">
                <CalendarDays className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold tracking-tight text-[#0f172a]">Trade Calendar — {monthLabel}</h2>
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
                className="rounded-xl border border-slate-200 bg-[#f1f5f9] px-2.5 py-1.5 text-xs font-medium text-[#0f172a]"
              />
              <button
                onClick={() => shiftMonth(-1)}
                className="rounded-xl border border-slate-200 bg-[#f8fafc] p-1.5 text-[#0f172a] hover:bg-slate-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => shiftMonth(1)}
                className="rounded-xl border border-slate-200 bg-[#f8fafc] p-1.5 text-[#0f172a] hover:bg-slate-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap gap-3 text-[11px] font-medium text-slate-600">
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />Profit</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-red-600" />Loss</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm border border-slate-300 bg-white" />No Trade</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-slate-500" />Blocked / Partial</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-500">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">{w}</div>
            ))}
          </div>

          <div className={`mt-1 grid grid-cols-7 gap-1.5 ${loadingMonth ? 'opacity-60' : ''}`}>
            {calendarCells.map((cell, idx) => {
              if (!cell.date) return <div key={`empty-${idx}`} className="h-20 rounded-xl bg-slate-50" />;
              const entry = entryByDate.get(cell.date);
              const isSelected = cell.date === selectedDate;
              const isToday = cell.date === todayIst;
              return (
                <button
                  key={cell.date}
                  onClick={() => setSelectedDate(cell.date!)}
                  className={`flex h-20 flex-col justify-between rounded-xl border p-2 text-left transition ${cellStyle(entry)} ${
                    isSelected ? 'ring-2 ring-[#2563eb]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${isToday ? 'rounded-md bg-[#2563eb] px-1.5 py-0.5 text-white' : ''}`}>
                      {cell.dayNum}
                    </span>
                    {entry?.signalDirection && (
                      <span className="rounded-md border border-slate-200 bg-white px-1 text-[10px] font-bold text-[#0f172a]">{entry.signalDirection}</span>
                    )}
                  </div>
                  {entry ? (
                    <div className="truncate font-mono text-[10px] font-semibold">
                      {entry.tradeStatus === 'PROFIT' || entry.tradeStatus === 'LOSS'
                        ? `₹${entry.netPnl}`
                        : entry.tradeStatus.replace(/_/g, ' ')}
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-400">—</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="surface-card p-5 text-[#0f172a] lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Day Audit</div>
              <h3 className="mt-0.5 text-base font-bold tracking-tight text-[#0f172a]">Daily Trading Record — {selectedDate}</h3>
              <p className="text-xs text-slate-500">Persisted in PostgreSQL (Asia/Kolkata). Historical records are never overwritten.</p>
            </div>
            {dayDetail && (
              <span className="rounded-full border border-slate-200 bg-[#f8fafc] px-3 py-1 text-[11px] font-semibold text-[#0f172a]">
                {dayDetail.summary.finalTradeStatus.replace(/_/g, ' ')}
              </span>
            )}
          </div>

          {loadingDay ? (
            <div className="py-12 text-center text-xs text-slate-500">Loading daily record...</div>
          ) : !dayDetail ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-[#f8fafc] p-10 text-center text-xs text-slate-500">
              No trading record stored for {selectedDate}.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5 sm:grid-cols-4">
                <div><div className="text-slate-500">Trades</div><div className="font-mono font-bold text-[#0f172a]">{dayDetail.summary.numberOfTrades}</div></div>
                <div><div className="text-slate-500">Lots Traded</div><div className="font-mono font-bold text-[#0f172a]">{dayDetail.summary.totalLotsTraded}</div></div>
                <div><div className="text-slate-500">Allocated / Used</div><div className="font-mono text-[#0f172a]">₹{dayDetail.summary.capitalAllocated ?? '—'} / ₹{dayDetail.summary.actualCapitalUsed ?? '—'}</div></div>
                <div>
                  <div className="text-slate-500">Net P&amp;L</div>
                  <div className={`font-mono font-bold ${Number(dayDetail.summary.netPnl) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    ₹{dayDetail.summary.netPnl}
                  </div>
                </div>
              </div>

              {dayDetail.summary.noTradeReason && (
                <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3 text-[#0f172a]">
                  <strong>No-Trade / Block Reason:</strong> {dayDetail.summary.noTradeReason}
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5">
                <div className="mb-2 font-bold text-[#0f172a]">Daily Account Information</div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-[#0f172a]">
                  <div>Starting Capital: ₹{dayDetail.accountInfo.startingCapital ?? '—'}</div>
                  <div>Avail. at Start: ₹{dayDetail.accountInfo.availableFundsAtStart ?? '—'}</div>
                  <div>Mode: {dayDetail.accountInfo.allocationMode ?? '—'} ({dayDetail.accountInfo.capitalPercentage ?? '—'}%)</div>
                  <div>Allocated: ₹{dayDetail.accountInfo.allocatedCapital ?? '—'}</div>
                  <div>Committed: ₹{dayDetail.accountInfo.actualFundsCommitted ?? '—'}</div>
                  <div>Remaining: ₹{dayDetail.accountInfo.remainingUnallocatedCapital ?? '—'}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5">
                  <div className="mb-2 font-bold text-[#0f172a]">Strategy &amp; Signal</div>
                  <div className="space-y-1 font-mono text-[11px] text-[#0f172a]">
                    <div>Open Ref: {dayDetail.strategyInfo.dayOpenReference ?? '—'}</div>
                    <div>CE / PE: {dayDetail.strategyInfo.ceTrigger ?? '—'} / {dayDetail.strategyInfo.peTrigger ?? '—'}</div>
                    <div>Signal: {dayDetail.strategyInfo.signalDirection ?? '—'} @ {dayDetail.strategyInfo.signalCandleClose ?? '—'}</div>
                    <div>Contract: {dayDetail.strategyInfo.selectedContract ?? '—'}</div>
                    <div>Strike / Expiry: {dayDetail.strategyInfo.selectedAtmStrike ?? '—'} / {dayDetail.strategyInfo.selectedExpiry ?? '—'}</div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5">
                  <div className="mb-2 font-bold text-[#0f172a]">Execution &amp; Risk</div>
                  <div className="space-y-1 font-mono text-[11px] text-[#0f172a]">
                    <div>Order ID: {dayDetail.executionInfo.brokerOrderId ?? dayDetail.executionInfo.orderId ?? '—'}</div>
                    <div>Lots (Fill/Req): {dayDetail.executionInfo.filledLots}/{dayDetail.executionInfo.requestedLots} ({dayDetail.executionInfo.filledQuantity} qty)</div>
                    <div>Entry / Exit: ₹{dayDetail.executionInfo.averageEntryPrice ?? '—'} / ₹{dayDetail.riskManagement.exitPremium ?? '—'}</div>
                    <div>Initial / Final SL: ₹{dayDetail.riskManagement.initialStopLoss ?? '—'} / ₹{dayDetail.riskManagement.finalStopLoss ?? '—'}</div>
                    <div>Exit Reason: {dayDetail.riskManagement.exitReason ?? '—'}</div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5">
                <div className="mb-2 font-bold text-[#0f172a]">Financial Results</div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-[#0f172a] sm:grid-cols-3">
                  <div>Gross P&amp;L: ₹{dayDetail.financialResults.grossPnl}</div>
                  <div>Brokerage: ₹{dayDetail.financialResults.brokerage}</div>
                  <div>Exch Charges: ₹{dayDetail.financialResults.exchangeCharges}</div>
                  <div>Taxes (STT+GST): ₹{dayDetail.financialResults.taxes}</div>
                  <div>Other (SEBI+Stamp): ₹{dayDetail.financialResults.otherCharges}</div>
                  <div>Total Charges: ₹{dayDetail.financialResults.totalCharges}</div>
                  <div className={`font-bold ${Number(dayDetail.financialResults.netRealizedPnl) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    Net P&amp;L: ₹{dayDetail.financialResults.netRealizedPnl}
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
