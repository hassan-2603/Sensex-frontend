import { useEffect, useRef, useState } from 'react';
import { CandlePoint, ExecutionLogEntry, LiveSensexSnapshot, StrategySnapshot, ZebuStatus } from '../types/trading';

interface SocketCallbacks {
  onSensexTick?: (snap: LiveSensexSnapshot) => void;
  onCandleUpdate?: (seriesType: string, bar: CandlePoint) => void;
  onStrategyState?: (state: StrategySnapshot) => void;
  onExecutionLog?: (log: ExecutionLogEntry) => void;
  onZebuStatus?: (status: ZebuStatus) => void;
}

export function resolveTradingWsUrl(): string {
  const configuredWs = import.meta.env.VITE_WS_URL as string | undefined;
  if (configuredWs && configuredWs.trim()) {
    return configuredWs.trim();
  }

  const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '');
  if (apiBase) {
    return `${apiBase.replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:')}/ws`;
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

export function useTradingSocket(callbacks: SocketCallbacks) {
  const [wsConnected, setWsConnected] = useState(false);
  const cbRef = useRef(callbacks);
  cbRef.current = callbacks;

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let unmounted = false;

    const connect = () => {
      const url = resolveTradingWsUrl();
      ws = new WebSocket(url);

      ws.onopen = () => {
        if (!unmounted) setWsConnected(true);
      };

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === 'SENSEX_TICK' || msg.type === 'tick') {
            cbRef.current.onSensexTick?.(msg.data);
          } else if (msg.type === 'CANDLE_UPDATE' || msg.type === 'CANDLE_CLOSED' || msg.type === 'candle') {
            const bar = msg.data ?? msg;
            cbRef.current.onCandleUpdate?.(bar.seriesType ?? 'ACTUAL_SENSEX', bar);
          } else if (msg.type === 'STRATEGY_STATE') {
            cbRef.current.onStrategyState?.(msg.data);
          } else if (msg.type === 'EXECUTION_LOG') {
            cbRef.current.onExecutionLog?.(msg.data);
          } else if (msg.type === 'ZEBU_STATUS') {
            cbRef.current.onZebuStatus?.(msg.data);
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = () => {
        if (!unmounted) {
          setWsConnected(false);
          reconnectTimer = window.setTimeout(connect, 2000);
        }
      };

      ws.onerror = () => {
        ws?.close();
      };
    };

    connect();

    return () => {
      unmounted = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);

  return { wsConnected };
}
