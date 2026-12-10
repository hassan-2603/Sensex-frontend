import { useEffect, useRef } from 'react';
import { createChart, IChartApi, ISeriesApi, LineStyle, UTCTimestamp } from 'lightweight-charts';
import { CandlePoint, LiveSensexSnapshot, StrategySnapshot } from '../types/trading';

interface SensexChartProps {
  candles: CandlePoint[];
  seriesType: 'ACTUAL_SENSEX' | 'SYNTHETIC_SENSEX';
  onChangeSeries: (series: 'ACTUAL_SENSEX' | 'SYNTHETIC_SENSEX') => void;
  strategy: StrategySnapshot | null;
  sensex: LiveSensexSnapshot | null;
}

export function SensexChart({ candles, seriesType, onChangeSeries, strategy, sensex }: SensexChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: '#0f1623' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#1e293b' },
        horzLines: { color: '#1e293b' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: '#1e293b',
      },
      timeScale: {
        borderColor: '#1e293b',
        timeVisible: true,
        secondsVisible: false,
      },
      height: 410,
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#f43f5e',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#f43f5e',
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

  useEffect(() => {
    const s = seriesRef.current;
    if (!s) return;

    const formatted = candles.map((c) => ({
      time: c.time as UTCTimestamp,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));
    s.setData(formatted);

    // Draw 09:15 Opening Reference, CE Trigger (+0.5%), and PE Trigger (-0.5%) lines
    if (strategy?.dayOpenSynthetic) {
      s.createPriceLine({
        price: Number(strategy.dayOpenSynthetic),
        color: '#60a5fa',
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: '09:15 Open Ref',
      });
    }
    if (strategy?.ceTrigger) {
      s.createPriceLine({
        price: Number(strategy.ceTrigger),
        color: '#10b981',
        lineWidth: 2,
        lineStyle: LineStyle.Solid,
        axisLabelVisible: true,
        title: 'CE +0.5%',
      });
    }
    if (strategy?.peTrigger) {
      s.createPriceLine({
        price: Number(strategy.peTrigger),
        color: '#f43f5e',
        lineWidth: 2,
        lineStyle: LineStyle.Solid,
        axisLabelVisible: true,
        title: 'PE -0.5%',
      });
    }
  }, [candles, strategy?.dayOpenSynthetic, strategy?.ceTrigger, strategy?.peTrigger]);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            1-Minute Candlestick Chart — {seriesType === 'ACTUAL_SENSEX' ? 'Actual BSE SENSEX Index' : 'Synthetic Parity SENSEX (CE - PE + Strike)'}
          </h2>
          <p className="text-xs text-slate-400">
            {seriesType === 'ACTUAL_SENSEX'
              ? 'Live BSE SENSEX index feed. Strategy signals are generated strictly from Synthetic Parity candles.'
              : sensex?.syntheticValid
                ? `Active Parity: Strike ${sensex.syntheticParityStrike} | Expiry ${sensex.syntheticParityExpiry}`
                : sensex?.syntheticReason ?? 'Awaiting synchronized CE/PE quotes'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1 text-xs">
          <button
            onClick={() => onChangeSeries('ACTUAL_SENSEX')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              seriesType === 'ACTUAL_SENSEX' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Actual SENSEX
          </button>
          <button
            onClick={() => onChangeSeries('SYNTHETIC_SENSEX')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              seriesType === 'SYNTHETIC_SENSEX' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Synthetic Parity
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-slate-800">
        <div ref={containerRef} className="w-full" />
        {candles.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#0f1623]/80 text-center">
            <div className="text-sm font-medium text-slate-300">No live Zebu market candles available yet</div>
            <div className="mt-1 max-w-md text-xs text-slate-400">
              Connect your Zebu MYNT account to stream verified BSE SENSEX and BFO option quotes. Mock market data is never fabricated in the live chart.
            </div>
          </div>
        )}
      </div>

      {sensex && (
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-400 sm:grid-cols-5">
          <div>Open: <span className="font-mono text-slate-200">{sensex.open ?? '—'}</span></div>
          <div>High: <span className="font-mono text-emerald-400">{sensex.high ?? '—'}</span></div>
          <div>Low: <span className="font-mono text-rose-400">{sensex.low ?? '—'}</span></div>
          <div>Prev Close: <span className="font-mono text-slate-200">{sensex.prevClose ?? '—'}</span></div>
          <div>Synthetic LTP: <span className="font-mono text-violet-300">{sensex.syntheticSensex ?? '—'}</span></div>
        </div>
      )}
    </div>
  );
}
