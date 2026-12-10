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
  const [selectedDate, setSelectedDate] = useState<string>(todayIst);
  const [dayDetail, setDayDetail] = useState<CalendarDayDetail | null>(null);
  const [loadingMonth, setLoadingMonth] = useState(false);
  const [loadingDay, setLoadingDay] = useState(false);

  const loadMonth = useCallback(async (ym: string) => {
    setLoadingMonth(true);
    try {
      const res = await api.getCalendarMonth(ym);
      setEntries(res.entries);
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
    if (!entry) return 'border-slate-800 bg-slate-900/40 text-slate-400';
    switch (entry.tradeStatus) {
      case 'PROFIT':
        return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200';
      case 'LOSS':
        return 'border-rose-500/40 bg-rose-500/15 text-rose-200';
      case 'BLOCKED':
        return 'border-amber-500/40 bg-amber-500/15 text-amber-200';
      case 'PARTIAL_OR_UNRESOLVED':
        return 'border-violet-500/40 bg-violet-500/15 text-violet-200';
      default:
        return 'border-slate-700 bg-slate-800/70 text-slate-300';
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

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Calendar Grid */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 lg:col-span-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-blue-400" />
              <h2 className="text-base font-semibold text-slate-100">Trade Calendar — {monthLabel}</h2>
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
                className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
              />
              <button
                onClick={() => shiftMonth(-1)}
                className="rounded-md border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => shiftMonth(1)}
                className="rounded-md border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Legend */}
          <div className="mb-3 flex flex-wrap gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/60" />Profit</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-rose-500/60" />Loss</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-slate-600" />No Trade</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-amber-500/60" />Blocked/Failed</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-violet-500/60" />Partial/Unresolved</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-slate-400">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">{w}</div>
            ))}
          </div>

          <div className={`mt-1 grid grid-cols-7 gap-1.5 ${loadingMonth ? 'opacity-60' : ''}`}>
            {calendarCells.map((cell, idx) => {
              if (!cell.date) return <div key={`empty-${idx}`} className="h-20 rounded-lg bg-slate-950/30" />;
              const entry = entryByDate.get(cell.date);
              const isSelected = cell.date === selectedDate;
              const isToday = cell.date === todayIst;
              return (
                <button
                  key={cell.date}
                  onClick={() => setSelectedDate(cell.date!)}
                  className={`flex h-20 flex-col justify-between rounded-lg border p-2 text-left transition ${cellStyle(entry)} ${
                    isSelected ? 'ring-2 ring-blue-400' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold ${isToday ? 'rounded bg-blue-600 px-1.5 text-white' : ''}`}>
                      {cell.dayNum}
                    </span>
                    {entry?.signalDirection && (
                      <span className="rounded bg-black/30 px-1 text-[10px] font-bold">{entry.signalDirection}</span>
                    )}
                  </div>
                  {entry ? (
                    <div className="truncate font-mono text-[10px]">
                      {entry.tradeStatus === 'PROFIT' || entry.tradeStatus === 'LOSS'
                        ? `₹${entry.netPnl}`
                        : entry.tradeStatus.replace(/_/g, ' ')}
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-600">—</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Detailed Record */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Daily Trading Record — {selectedDate}</h3>
              <p className="text-xs text-slate-400">Persisted in PostgreSQL (Asia/Kolkata). Historical records are never overwritten.</p>
            </div>
            {dayDetail && (
              <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                {dayDetail.summary.finalTradeStatus.replace(/_/g, ' ')}
              </span>
            )}
          </div>

          {loadingDay ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading daily record...</div>
          ) : !dayDetail ? (
            <div className="rounded-lg border border-dashed border-slate-800 p-10 text-center text-xs text-slate-400">
              No trading record stored for {selectedDate}.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              {/* Daily Summary Header */}
              <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-slate-950/70 p-3 sm:grid-cols-4">
                <div><div className="text-slate-400">Trades</div><div className="font-mono font-bold text-slate-100">{dayDetail.summary.numberOfTrades}</div></div>
                <div><div className="text-slate-400">Lots Traded</div><div className="font-mono font-bold text-slate-100">{dayDetail.summary.totalLotsTraded}</div></div>
                <div><div className="text-slate-400">Allocated / Used</div><div className="font-mono text-slate-200">₹{dayDetail.summary.capitalAllocated ?? '—'} / ₹{dayDetail.summary.actualCapitalUsed ?? '—'}</div></div>
                <div>
                  <div className="text-slate-400">Net P&L</div>
                  <div className={`font-mono font-bold ${Number(dayDetail.summary.netPnl) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    ₹{dayDetail.summary.netPnl}
                  </div>
                </div>
              </div>

              {dayDetail.summary.noTradeReason && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-amber-200">
                  <strong>No-Trade / Block Reason:</strong> {dayDetail.summary.noTradeReason}
                </div>
              )}

              {/* Account Info */}
              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
                <div className="mb-2 font-semibold text-sky-300">Daily Account Information</div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                  <div>Starting Capital: ₹{dayDetail.accountInfo.startingCapital ?? '—'}</div>
                  <div>Avail. at Start: ₹{dayDetail.accountInfo.availableFundsAtStart ?? '—'}</div>
                  <div>Mode: {dayDetail.accountInfo.allocationMode ?? '—'} ({dayDetail.accountInfo.capitalPercentage ?? '—'}%)</div>
                  <div>Allocated: ₹{dayDetail.accountInfo.allocatedCapital ?? '—'}</div>
                  <div>Committed: ₹{dayDetail.accountInfo.actualFundsCommitted ?? '—'}</div>
                  <div>Remaining: ₹{dayDetail.accountInfo.remainingUnallocatedCapital ?? '—'}</div>
                </div>
              </div>

              {/* Strategy & Execution Info */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
                  <div className="mb-2 font-semibold text-emerald-300">Strategy & Signal</div>
                  <div className="space-y-1 font-mono text-[11px] text-slate-300">
                    <div>Open Ref: {dayDetail.strategyInfo.dayOpenReference ?? '—'}</div>
                    <div>CE / PE: {dayDetail.strategyInfo.ceTrigger ?? '—'} / {dayDetail.strategyInfo.peTrigger ?? '—'}</div>
                    <div>Signal: {dayDetail.strategyInfo.signalDirection ?? '—'} @ {dayDetail.strategyInfo.signalCandleClose ?? '—'}</div>
                    <div>Contract: {dayDetail.strategyInfo.selectedContract ?? '—'}</div>
                    <div>Strike / Expiry: {dayDetail.strategyInfo.selectedAtmStrike ?? '—'} / {dayDetail.strategyInfo.selectedExpiry ?? '—'}</div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
                  <div className="mb-2 font-semibold text-amber-300">Execution & Risk</div>
                  <div className="space-y-1 font-mono text-[11px] text-slate-300">
                    <div>Order ID: {dayDetail.executionInfo.brokerOrderId ?? dayDetail.executionInfo.orderId ?? '—'}</div>
                    <div>Lots (Fill/Req): {dayDetail.executionInfo.filledLots}/{dayDetail.executionInfo.requestedLots} ({dayDetail.executionInfo.filledQuantity} qty)</div>
                    <div>Entry / Exit: ₹{dayDetail.executionInfo.averageEntryPrice ?? '—'} / ₹{dayDetail.riskManagement.exitPremium ?? '—'}</div>
                    <div>Initial / Final SL: ₹{dayDetail.riskManagement.initialStopLoss ?? '—'} / ₹{dayDetail.riskManagement.finalStopLoss ?? '—'}</div>
                    <div>Exit Reason: {dayDetail.riskManagement.exitReason ?? '—'}</div>
                  </div>
                </div>
              </div>

              {/* Financial Results */}
              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
                <div className="mb-2 font-semibold text-violet-300">Financial Results</div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-3">
                  <div>Gross P&L: ₹{dayDetail.financialResults.grossPnl}</div>
                  <div>Brokerage: ₹{dayDetail.financialResults.brokerage}</div>
                  <div>Exch Charges: ₹{dayDetail.financialResults.exchangeCharges}</div>
                  <div>Taxes (STT+GST): ₹{dayDetail.financialResults.taxes}</div>
                  <div>Other (SEBI+Stamp): ₹{dayDetail.financialResults.otherCharges}</div>
                  <div>Total Charges: ₹{dayDetail.financialResults.totalCharges}</div>
                  <div className="font-bold text-slate-100">Net P&L: ₹{dayDetail.financialResults.netRealizedPnl}</div>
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
