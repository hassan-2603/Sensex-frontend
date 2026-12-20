import { useEffect, useRef, useState } from 'react';
import {
  createChart,
  CrosshairMode,
  IChartApi,
  ISeriesApi,
  LineStyle,
  SeriesMarker,
  TickMarkType,
  Time,
  UTCTimestamp,
} from 'lightweight-charts';
import { Maximize2 } from 'lucide-react';
import { CandlePoint, ChartMarker, DailyChartLevel, LiveSensexSnapshot, StrategySnapshot } from '../types/trading';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const IST_OFFSET_SEC = 19_800; // +05:30 IST in seconds

function getIstClock(sec: number) {
  const ist = new Date((sec + IST_OFFSET_SEC) * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    year: String(ist.getUTCFullYear()),
    month: MONTHS[ist.getUTCMonth()],
    day: pad(ist.getUTCDate()),
    hh: pad(ist.getUTCHours()),
    mm: pad(ist.getUTCMinutes()),
  };
}

function formatIstTickMark(time: Time, tickMarkType: TickMarkType): string | null {
  const sec = typeof time === 'number' ? time : Number(time);
  if (!Number.isFinite(sec)) return null;
  const t = getIstClock(sec);
  if (tickMarkType === TickMarkType.Year) return t.year;
  if (tickMarkType === TickMarkType.Month) return `${t.month} ${t.year.slice(-2)}`;
  if (tickMarkType === TickMarkType.DayOfMonth) return `${t.day} ${t.month}`; // Short (<=6 chars) so day boundaries stay crisp on continuous multi-day charts
  return `${t.hh}:${t.mm}`;
}

function formatIstCrosshair(time: Time): string {
  const sec = typeof time === 'number' ? time : Number(time);
  if (!Number.isFinite(sec)) return '';
  const t = getIstClock(sec);
  return `${t.day} ${t.month} ${t.hh}:${t.mm} IST`;
}

interface SensexChartProps {
  candles: CandlePoint[];
  liveCandle?: CandlePoint | null;
  markers?: ChartMarker[];
  dailyLevels?: DailyChartLevel[];
  seriesType: 'ACTUAL_SENSEX' | 'SYNTHETIC_SENSEX';
  onChangeSeries: (series: 'ACTUAL_SENSEX' | 'SYNTHETIC_SENSEX') => void;
  strategy: StrategySnapshot | null;
  sensex: LiveSensexSnapshot | null;
}

export function SensexChart({
  candles,
  liveCandle,
  markers = [],
  dailyLevels = [],
  seriesType,
  onChangeSeries,
  strategy,
  sensex,
}: SensexChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const levelSeriesRef = useRef<ISeriesApi<'Line'>[]>([]);
  const todayLineRefs = useRef<{
    open?: { series: ISeriesApi<'Line'>; value: number };
    ce?: { series: ISeriesApi<'Line'>; value: number };
    pe?: { series: ISeriesApi<'Line'>; value: number };
  }>({});
  const loadedSignatureRef = useRef<string>('');
  const [hoverBar, setHoverBar] = useState<{ o: number; h: number; l: number; c: number } | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: '#ffffff' },
        textColor: '#0f172a',
        fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
      },
      grid: {
        vertLines: { color: '#f1f5f9' },
        horzLines: { color: '#f1f5f9' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: '#94a3b8', labelBackgroundColor: '#091d34' },
        horzLine: { color: '#94a3b8', labelBackgroundColor: '#091d34' },
      },
      rightPriceScale: {
        borderColor: '#cbd5e1',
        scaleMargins: { top: 0.1, bottom: 0.1 },
      },
      localization: {
        timeFormatter: (time: Time) => formatIstCrosshair(time),
      },
      timeScale: {
        borderColor: '#cbd5e1',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 6,
        barSpacing: 8,
        tickMarkFormatter: (time: Time, tickMarkType: TickMarkType) => formatIstTickMark(time, tickMarkType),
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: true,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
      height: 480,
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#16a34a',
      downColor: '#dc2626',
      borderVisible: false,
      wickUpColor: '#16a34a',
      wickDownColor: '#dc2626',
    });

    chart.subscribeCrosshairMove((param) => {
      if (!param.time) {
        setHoverBar(null);
        return;
      }
      const val = param.seriesData.get(candleSeries) as { open?: number; high?: number; low?: number; close?: number } | undefined;
      if (val && val.open != null && val.high != null && val.low != null && val.close != null) {
        setHoverBar({ o: val.open, h: val.high, l: val.low, c: val.close });
      }
    });

    chartRef.current = chart;
    seriesRef.current = candleSeries;

    const handleResize = () => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      levelSeriesRef.current = [];
      todayLineRefs.current = {};
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  // Initial load / backfill / series switch -> setData + fitContent cleanly without disturbing user zoom during live ticks
  useEffect(() => {
    const s = seriesRef.current;
    if (!s) return;

    const sorted = [...candles].sort((a, b) => a.time - b.time);
    const formatted = sorted.map((c) => ({
      time: c.time as UTCTimestamp,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    s.setData(formatted);

    const sig = `${seriesType}:${sorted.length > 0 ? sorted[0].time : 0}:${sorted.length > 10 ? 'hist' : sorted.length}`;
    if (formatted.length > 0 && loadedSignatureRef.current !== sig) {
      loadedSignatureRef.current = sig;
      // Show recent ~180 bars clearly zoomed in while keeping all previous days scrollable to the left
      const ts = chartRef.current?.timeScale();
      if (formatted.length > 220) {
        ts?.setVisibleLogicalRange({
          from: formatted.length - 180,
          to: formatted.length + 6,
        });
      } else {
        ts?.fitContent();
      }
    }
  }, [candles, seriesType]);

  // Real-time WebSocket candle updates -> lightweight-charts series.update() directly (<200ms zero-lag)
  useEffect(() => {
    const s = seriesRef.current;
    if (!s || !liveCandle) return;

    try {
      const t = liveCandle.time as UTCTimestamp;
      s.update({
        time: t,
        open: liveCandle.open,
        high: liveCandle.high,
        low: liveCandle.low,
        close: liveCandle.close,
      });

      // Extend today's per-day Open / CE / PE horizontal lines smoothly onto the live forming bar
      const refs = todayLineRefs.current;
      if (refs.open) refs.open.series.update({ time: t, value: refs.open.value });
      if (refs.ce) refs.ce.series.update({ time: t, value: refs.ce.value });
      if (refs.pe) refs.pe.series.update({ time: t, value: refs.pe.value });
    } catch {
      // ignore out-of-order edge tick
    }
  }, [liveCandle]);

  // Signal / Entry / Exit markers overlay (filtered cleanly to loaded candle window)
  useEffect(() => {
    const s = seriesRef.current;
    if (!s) return;

    const minTime = candles.length > 0 ? Math.min(...candles.map((c) => c.time)) : 0;
    const formattedMarkers: SeriesMarker<Time>[] = [...markers]
      .filter((m) => candles.length > 0 && m.time >= minTime)
      .sort((a, b) => a.time - b.time)
      .map((m) => ({
        time: m.time as UTCTimestamp,
        position: m.position,
        color: m.color,
        shape: m.shape,
        text: m.text,
      }));
    s.setMarkers(formattedMarkers);
  }, [markers, candles]);

  // Per-day isolated trigger lines (09:15 Open Ref, CE +0.5% green, PE -0.5% red) scoped strictly to each day's own candles
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    for (const ls of levelSeriesRef.current) {
      try {
        chart.removeSeries(ls);
      } catch {
        // ignore
      }
    }
    levelSeriesRef.current = [];
    todayLineRefs.current = {};

    const sortedCandles = [...candles].sort((a, b) => a.time - b.time);
    if (sortedCandles.length === 0) return;

    const effectiveDays: DailyChartLevel[] = [...dailyLevels];
    if (
      strategy?.tradingDate &&
      strategy.ceTrigger &&
      strategy.peTrigger &&
      !effectiveDays.some((d) => d.tradingDate === strategy.tradingDate)
    ) {
      const todayPrefix = strategy.tradingDate;
      const todayTimes = sortedCandles
        .filter((c) => {
          const clk = getIstClock(c.time);
          const monthIdx = MONTHS.indexOf(clk.month) + 1;
          const dStr = `${clk.year}-${String(monthIdx).padStart(2, '0')}-${clk.day}`;
          return dStr === todayPrefix;
        })
        .map((c) => c.time);
      if (todayTimes.length > 0) {
        effectiveDays.push({
          tradingDate: todayPrefix,
          startTime: todayTimes[0],
          endTime: todayTimes[todayTimes.length - 1],
          openRef: strategy.dayOpenSynthetic ? Number(strategy.dayOpenSynthetic) : null,
          ceTrigger: Number(strategy.ceTrigger),
          peTrigger: Number(strategy.peTrigger),
          isToday: true,
        });
      }
    }

    for (const day of effectiveDays) {
      const dayTimes = sortedCandles
        .filter((c) => c.time >= day.startTime && c.time <= day.endTime)
        .map((c) => c.time);
      if (dayTimes.length === 0) continue;

      if (day.openRef && Number.isFinite(day.openRef)) {
        const openLine = chart.addLineSeries({
          color: '#111827',
          lineWidth: 1,
          lineStyle: LineStyle.Dashed,
          priceLineVisible: false,
          crosshairMarkerVisible: false,
          lastValueVisible: day.isToday,
          title: day.isToday ? '09:15 Open Ref' : '',
        });
        openLine.setData(dayTimes.map((t) => ({ time: t as UTCTimestamp, value: day.openRef! })));
        levelSeriesRef.current.push(openLine);
        if (day.isToday) todayLineRefs.current.open = { series: openLine, value: day.openRef };
      }

      if (Number.isFinite(day.ceTrigger)) {
        const ceLine = chart.addLineSeries({
          color: '#16a34a',
          lineWidth: 2,
          lineStyle: LineStyle.Solid,
          priceLineVisible: false,
          crosshairMarkerVisible: false,
          lastValueVisible: day.isToday,
          title: day.isToday ? 'CE +0.5%' : '',
        });
        ceLine.setData(dayTimes.map((t) => ({ time: t as UTCTimestamp, value: day.ceTrigger })));
        levelSeriesRef.current.push(ceLine);
        if (day.isToday) todayLineRefs.current.ce = { series: ceLine, value: day.ceTrigger };
      }

      if (Number.isFinite(day.peTrigger)) {
        const peLine = chart.addLineSeries({
          color: '#dc2626',
          lineWidth: 2,
          lineStyle: LineStyle.Solid,
          priceLineVisible: false,
          crosshairMarkerVisible: false,
          lastValueVisible: day.isToday,
          title: day.isToday ? 'PE -0.5%' : '',
        });
        peLine.setData(dayTimes.map((t) => ({ time: t as UTCTimestamp, value: day.peTrigger })));
        levelSeriesRef.current.push(peLine);
        if (day.isToday) todayLineRefs.current.pe = { series: peLine, value: day.peTrigger };
      }
    }

    chart.priceScale('right').applyOptions({ autoScale: true });
  }, [dailyLevels, candles, seriesType, strategy?.tradingDate, strategy?.dayOpenSynthetic, strategy?.ceTrigger, strategy?.peTrigger]);

  const latestBar = liveCandle ?? (candles.length > 0 ? candles[candles.length - 1] : null);
  const displayBar = hoverBar ?? (latestBar ? { o: latestBar.open, h: latestBar.high, l: latestBar.low, c: latestBar.close } : null);
  const barUp = displayBar ? displayBar.c >= displayBar.o : true;

  return (
    <div className="surface-card p-6 text-[#0f172a]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Live 1m Price Feed</div>
          <h2 className="mt-0.5 text-base font-bold tracking-tight text-[#0f172a]">
            BSE SENSEX • 1m Candlestick — {seriesType === 'ACTUAL_SENSEX' ? 'Actual Index' : 'Synthetic Parity (CE − PE + Strike)'}
          </h2>
          {displayBar ? (
            <div className="mt-2 flex flex-wrap items-center gap-4 font-mono text-xs tabular-nums">
              <span>O <strong className={barUp ? 'text-emerald-600' : 'text-red-600'}>{displayBar.o.toFixed(2)}</strong></span>
              <span>H <strong className={barUp ? 'text-emerald-600' : 'text-red-600'}>{displayBar.h.toFixed(2)}</strong></span>
              <span>L <strong className={barUp ? 'text-emerald-600' : 'text-red-600'}>{displayBar.l.toFixed(2)}</strong></span>
              <span>C <strong className={barUp ? 'text-emerald-600' : 'text-red-600'}>{displayBar.c.toFixed(2)}</strong></span>
            </div>
          ) : (
            <p className="mt-1 text-xs text-slate-500">
              {seriesType === 'ACTUAL_SENSEX'
                ? 'Loading BSE SENSEX 1-minute candlesticks...'
                : sensex?.syntheticReason ?? 'Awaiting synchronized live BFO CE/PE option quotes'}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => chartRef.current?.timeScale().fitContent()}
            title="Fit chart"
            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-[#f8fafc] px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fit
          </button>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs">
            <button
              onClick={() => onChangeSeries('ACTUAL_SENSEX')}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                seriesType === 'ACTUAL_SENSEX' ? 'bg-[#090d16] text-white shadow-sm' : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              Actual SENSEX
            </button>
            <button
              onClick={() => onChangeSeries('SYNTHETIC_SENSEX')}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                seriesType === 'SYNTHETIC_SENSEX' ? 'bg-[#090d16] text-white shadow-sm' : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              Synthetic Parity
            </button>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div ref={containerRef} className="w-full" />
        {candles.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-white/95 text-center">
            <div className="text-sm font-bold text-[#0f172a]">Awaiting SENSEX candlesticks</div>
            <div className="mt-1 max-w-md text-xs text-slate-500">
              {seriesType === 'SYNTHETIC_SENSEX'
                ? 'Connect Zebu MYNT during market hours to stream live BFO CE/PE option parity candles.'
                : 'Loading latest BSE SENSEX 1-minute session candles...'}
            </div>
          </div>
        )}
      </div>

      {sensex && (
        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-[#f8fafc] px-4 py-3 text-xs text-slate-500 sm:grid-cols-5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.05em]">Open</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-[#0f172a]">{sensex.open ?? '—'}</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.05em]">High</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-emerald-600">{sensex.high ?? '—'}</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.05em]">Low</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-red-600">{sensex.low ?? '—'}</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.05em]">Prev Close</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-[#0f172a]">{sensex.prevClose ?? '—'}</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.05em]">Synthetic LTP</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-[#0f172a]">{sensex.syntheticSensex ?? '—'}</div>
          </div>
        </div>
      )}
    </div>
  );
}
