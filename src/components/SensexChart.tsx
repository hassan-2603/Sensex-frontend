import { useEffect, useRef, useState } from 'react';
import {
  createChart,
  CrosshairMode,
  IChartApi,
  IPriceLine,
  ISeriesApi,
  LineStyle,
  SeriesMarker,
  TickMarkType,
  Time,
  UTCTimestamp,
} from 'lightweight-charts';
import { Maximize2 } from 'lucide-react';
import { CandlePoint, ChartMarker, LiveSensexSnapshot, StrategySnapshot } from '../types/trading';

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
  seriesType: 'ACTUAL_SENSEX' | 'SYNTHETIC_SENSEX';
  onChangeSeries: (series: 'ACTUAL_SENSEX' | 'SYNTHETIC_SENSEX') => void;
  strategy: StrategySnapshot | null;
  sensex: LiveSensexSnapshot | null;
}

export function SensexChart({ candles, liveCandle, markers = [], seriesType, onChangeSeries, strategy, sensex }: SensexChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const priceLinesRef = useRef<IPriceLine[]>([]);
  const triggerRangeRef = useRef<{ min: number | null; max: number | null }>({ min: null, max: null });
  const loadedSignatureRef = useRef<string>('');
  const [hoverBar, setHoverBar] = useState<{ o: number; h: number; l: number; c: number } | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: '#ffffff' },
        textColor: '#111827',
        fontFamily: 'Inter, system-ui, sans-serif',
      },
      grid: {
        vertLines: { color: '#f1f5f9' },
        horzLines: { color: '#f1f5f9' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: '#9ca3af', labelBackgroundColor: '#111827' },
        horzLine: { color: '#9ca3af', labelBackgroundColor: '#111827' },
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
      height: 460,
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#16a34a',
      downColor: '#dc2626',
      borderVisible: false,
      wickUpColor: '#16a34a',
      wickDownColor: '#dc2626',
      autoscaleInfoProvider: (original: () => { priceRange?: { minValue: number; maxValue: number } } | null) => {
        const res = original();
        if (!res || !res.priceRange) return res;
        let { minValue, maxValue } = res.priceRange;
        const { min, max } = triggerRangeRef.current;
        if (min !== null && min < minValue) minValue = min;
        if (max !== null && max > maxValue) maxValue = max;
        return { ...res, priceRange: { minValue, maxValue } };
      },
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
      s.update({
        time: liveCandle.time as UTCTimestamp,
        open: liveCandle.open,
        high: liveCandle.high,
        low: liveCandle.low,
        close: liveCandle.close,
      });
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

  useEffect(() => {
    const s = seriesRef.current;
    if (!s) return;

    // Remove previously drawn trigger lines so they never stack/duplicate on candle updates
    for (const line of priceLinesRef.current) {
      try {
        s.removePriceLine(line);
      } catch {
        // ignore
      }
    }
    priceLinesRef.current = [];

    const levels: number[] = [];
    if (strategy?.dayOpenSynthetic) {
      const p = Number(strategy.dayOpenSynthetic);
      if (Number.isFinite(p) && p > 0) levels.push(p);
      priceLinesRef.current.push(
        s.createPriceLine({
          price: p,
          color: '#111827',
          lineWidth: 1,
          lineStyle: LineStyle.Dashed,
          axisLabelVisible: true,
          title: '09:15 Open Ref',
        })
      );
    }
    if (strategy?.ceTrigger) {
      const p = Number(strategy.ceTrigger);
      if (Number.isFinite(p) && p > 0) levels.push(p);
      priceLinesRef.current.push(
        s.createPriceLine({
          price: p,
          color: '#16a34a',
          lineWidth: 2,
          lineStyle: LineStyle.Solid,
          axisLabelVisible: true,
          title: 'CE +0.5%',
        })
      );
    }
    if (strategy?.peTrigger) {
      const p = Number(strategy.peTrigger);
      if (Number.isFinite(p) && p > 0) levels.push(p);
      priceLinesRef.current.push(
        s.createPriceLine({
          price: p,
          color: '#dc2626',
          lineWidth: 2,
          lineStyle: LineStyle.Solid,
          axisLabelVisible: true,
          title: 'PE -0.5%',
        })
      );
    }

    triggerRangeRef.current =
      levels.length > 0
        ? { min: Math.min(...levels), max: Math.max(...levels) }
        : { min: null, max: null };

    chartRef.current?.priceScale('right').applyOptions({ autoScale: true });
  }, [strategy?.dayOpenSynthetic, strategy?.ceTrigger, strategy?.peTrigger, seriesType, candles]);

  const latestBar = liveCandle ?? (candles.length > 0 ? candles[candles.length - 1] : null);
  const displayBar = hoverBar ?? (latestBar ? { o: latestBar.open, h: latestBar.high, l: latestBar.low, c: latestBar.close } : null);
  const barUp = displayBar ? displayBar.c >= displayBar.o : true;

  return (
    <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-4 text-black">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-black">
            BSE SENSEX • 1m Candlestick — {seriesType === 'ACTUAL_SENSEX' ? 'Actual Index' : 'Synthetic Parity (CE − PE + Strike)'}
          </h2>
          {displayBar ? (
            <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-xs">
              <span>O <strong className={barUp ? 'text-emerald-700' : 'text-red-600'}>{displayBar.o.toFixed(2)}</strong></span>
              <span>H <strong className={barUp ? 'text-emerald-700' : 'text-red-600'}>{displayBar.h.toFixed(2)}</strong></span>
              <span>L <strong className={barUp ? 'text-emerald-700' : 'text-red-600'}>{displayBar.l.toFixed(2)}</strong></span>
              <span>C <strong className={barUp ? 'text-emerald-700' : 'text-red-600'}>{displayBar.c.toFixed(2)}</strong></span>
            </div>
          ) : (
            <p className="text-xs text-neutral-700">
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
            className="flex items-center gap-1 rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-black hover:bg-neutral-100"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fit
          </button>

          <div className="flex items-center gap-1 rounded-lg border border-neutral-300 bg-white p-1 text-xs">
            <button
              onClick={() => onChangeSeries('ACTUAL_SENSEX')}
              className={`rounded-md px-3 py-1 font-medium transition ${
                seriesType === 'ACTUAL_SENSEX' ? 'bg-black text-white' : 'text-black hover:bg-neutral-100'
              }`}
            >
              Actual SENSEX
            </button>
            <button
              onClick={() => onChangeSeries('SYNTHETIC_SENSEX')}
              className={`rounded-md px-3 py-1 font-medium transition ${
                seriesType === 'SYNTHETIC_SENSEX' ? 'bg-black text-white' : 'text-black hover:bg-neutral-100'
              }`}
            >
              Synthetic Parity
            </button>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-sky-200 bg-white">
        <div ref={containerRef} className="w-full" />
        {candles.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-white/90 text-center">
            <div className="text-sm font-semibold text-black">Awaiting SENSEX candlesticks</div>
            <div className="mt-1 max-w-md text-xs text-neutral-700">
              {seriesType === 'SYNTHETIC_SENSEX'
                ? 'Connect Zebu MYNT during market hours to stream live BFO CE/PE option parity candles.'
                : 'Loading latest BSE SENSEX 1-minute session candles...'}
            </div>
          </div>
        )}
      </div>

      {sensex && (
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-neutral-800 sm:grid-cols-5">
          <div>Open: <span className="font-mono font-semibold text-black">{sensex.open ?? '—'}</span></div>
          <div>High: <span className="font-mono font-semibold text-emerald-700">{sensex.high ?? '—'}</span></div>
          <div>Low: <span className="font-mono font-semibold text-red-600">{sensex.low ?? '—'}</span></div>
          <div>Prev Close: <span className="font-mono font-semibold text-black">{sensex.prevClose ?? '—'}</span></div>
          <div>Synthetic LTP: <span className="font-mono font-semibold text-black">{sensex.syntheticSensex ?? '—'}</span></div>
        </div>
      )}
    </div>
  );
}
