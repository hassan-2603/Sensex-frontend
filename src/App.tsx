import { useCallback, useEffect, useState } from 'react';
import { DashboardCards } from './components/DashboardCards';
import { ExecutionLogPanel } from './components/ExecutionLogPanel';
import { LivePositionPanel } from './components/LivePositionPanel';
import { SensexChart } from './components/SensexChart';
import { StrategyStatusPanel } from './components/StrategyStatusPanel';
import { TopNav } from './components/TopNav';
import { useTradingSocket } from './hooks/useTradingSocket';
import { OrderBookPage } from './pages/OrderBookPage';
import { SettingsPage } from './pages/SettingsPage';
import { StrategyPage } from './pages/StrategyPage';
import { TradeCalendarPage } from './pages/TradeCalendarPage';
import { TradeHistoryPage } from './pages/TradeHistoryPage';
import { ZebuAccountPage } from './pages/ZebuAccountPage';
import { api } from './services/api';
import {
  CandlePoint,
  ChartMarker,
  DailyChartLevel,
  ExecutionLogEntry,
  LiveSensexSnapshot,
  NavTab,
  OrderRecord,
  StrategyConfig,
  StrategySnapshot,
  TradeRecord,
  ZebuStatus,
} from './types/trading';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('zebu_code') ? 'zebu' : 'dashboard';
  });
  const [chartSeries, setChartSeries] = useState<'ACTUAL_SENSEX' | 'SYNTHETIC_SENSEX'>('ACTUAL_SENSEX');
  const [zebuStatus, setZebuStatus] = useState<ZebuStatus | null>(null);
  const [sensex, setSensex] = useState<LiveSensexSnapshot | null>(null);
  const [strategy, setStrategy] = useState<StrategySnapshot | null>(null);
  const [config, setConfig] = useState<StrategyConfig | null>(null);
  const [candles, setCandles] = useState<CandlePoint[]>([]);
  const [liveCandle, setLiveCandle] = useState<{ seriesType: string; bar: CandlePoint } | null>(null);
  const [chartMarkers, setChartMarkers] = useState<ChartMarker[]>([]);
  const [dailyLevels, setDailyLevels] = useState<DailyChartLevel[]>([]);
  const [logs, setLogs] = useState<ExecutionLogEntry[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [trades, setTrades] = useState<TradeRecord[]>([]);
  const [busy, setBusy] = useState(false);

  const handleChangeSeries = useCallback((nextSeries: 'ACTUAL_SENSEX' | 'SYNTHETIC_SENSEX') => {
    if (nextSeries === chartSeries) return;
    setCandles([]);
    setLiveCandle(null);
    setChartMarkers([]);
    setDailyLevels([]);
    setChartSeries(nextSeries);
  }, [chartSeries]);

  const loadAll = useCallback(async () => {
    const requestedSeries = chartSeries;
    const [z, s, st, cfg, cnd, lg, ord, trd] = await Promise.allSettled([
      api.getZebuStatus(),
      api.getSensex(),
      api.getStrategyStatus(),
      api.getStrategyConfig(),
      api.getCandles(requestedSeries),
      api.getLogs(),
      api.getOrders(),
      api.getTrades(),
    ]);
    if (z.status === 'fulfilled') setZebuStatus(z.value);
    if (s.status === 'fulfilled') setSensex(s.value);
    if (st.status === 'fulfilled') setStrategy(st.value);
    if (cfg.status === 'fulfilled') setConfig(cfg.value);
    if (cnd.status === 'fulfilled') {
      setCandles(cnd.value.candles);
      const lastBar = cnd.value.candles.length > 0 ? cnd.value.candles[cnd.value.candles.length - 1] : null;
      setLiveCandle(lastBar ? { seriesType: requestedSeries, bar: lastBar } : null);
      setChartMarkers(cnd.value.markers ?? []);
      setDailyLevels(cnd.value.dailyLevels ?? []);
    }
    if (lg.status === 'fulfilled') setLogs(lg.value.logs);
    if (ord.status === 'fulfilled') setOrders(ord.value.orders);
    if (trd.status === 'fulfilled') setTrades(trd.value.trades);
  }, [chartSeries]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const { wsConnected } = useTradingSocket({
    onSensexTick: (snap) => setSensex(snap),
    onStrategyState: (st) => setStrategy(st),
    onZebuStatus: (z) => {
      setZebuStatus((prev) => {
        if (z.connectionStatus === 'CONNECTED' && prev?.connectionStatus !== 'CONNECTED') {
          void loadAll();
        }
        return z;
      });
    },
    onExecutionLog: (entry) => setLogs((prev) => [entry, ...prev].slice(0, 200)),
    onCandleUpdate: (seriesType, bar) => {
      if (seriesType !== chartSeries) return;
      setLiveCandle({ seriesType, bar });
    },
  });

  // Only poll when WebSocket is disconnected so live WS drives zero-lag updates without interrupting chart zoom
  useEffect(() => {
    if (wsConnected) return;
    const timer = window.setInterval(async () => {
      const requestedSeries = chartSeries;
      const [s, cnd] = await Promise.allSettled([api.getSensex(), api.getCandles(requestedSeries)]);
      if (s.status === 'fulfilled') setSensex(s.value);
      if (cnd.status === 'fulfilled' && cnd.value.candles.length > 0) {
        setCandles(cnd.value.candles);
        setLiveCandle({ seriesType: requestedSeries, bar: cnd.value.candles[cnd.value.candles.length - 1] });
        setChartMarkers(cnd.value.markers ?? []);
        setDailyLevels(cnd.value.dailyLevels ?? []);
      }
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [chartSeries, wsConnected]);

  const runAction = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      await loadAll();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-[#0f172a]">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        zebuStatus={zebuStatus}
        strategy={strategy}
        wsConnected={wsConnected}
      />

      <main className="mx-auto max-w-[1600px] px-5 py-7 sm:px-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-7">
            <DashboardCards sensex={sensex} strategy={strategy} zebu={zebuStatus} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-8">
                <SensexChart
                  candles={candles}
                  liveCandle={liveCandle && liveCandle.seriesType === chartSeries ? liveCandle.bar : null}
                  markers={chartMarkers}
                  dailyLevels={dailyLevels}
                  seriesType={chartSeries}
                  onChangeSeries={handleChangeSeries}
                  strategy={strategy}
                  sensex={sensex}
                />
                <ExecutionLogPanel logs={logs} />
              </div>

              <div className="space-y-6 lg:col-span-4">
                <StrategyStatusPanel
                  strategy={strategy}
                  busy={busy}
                  onStart={() => void runAction(() => api.startStrategy())}
                  onStopEntries={() => void runAction(() => api.stopStrategy())}
                  onEmergencyStop={() => void runAction(() => api.emergencyStop())}
                  onReconcile={() => void runAction(() => api.reconcileBroker())}
                  onApproveSignal={(id) => void runAction(() => api.approveManualSignal(id))}
                />
                <LivePositionPanel
                  strategy={strategy}
                  busy={busy}
                  onClosePosition={(id) => void runAction(() => api.closePosition(id))}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'strategy' && <StrategyPage />}
        {activeTab === 'calendar' && <TradeCalendarPage />}
        {activeTab === 'trades' && <TradeHistoryPage trades={trades} onRefresh={() => void loadAll()} />}
        {activeTab === 'orders' && <OrderBookPage orders={orders} onRefresh={() => void loadAll()} />}
        {activeTab === 'settings' && (
          <SettingsPage config={config} zebu={zebuStatus} onConfigUpdated={(c) => setConfig(c)} />
        )}
        {activeTab === 'zebu' && (
          <ZebuAccountPage status={zebuStatus} onStatusChange={(s) => setZebuStatus(s)} />
        )}
      </main>
    </div>
  );
}
