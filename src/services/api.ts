import {
  AllocationMode,
  CalendarDayDetail,
  CalendarMonthEntry,
  CandlePoint,
  CapitalConfigResponse,
  CapitalPreview,
  ChartMarker,
  DailyChartLevel,
  ExecutionLogEntry,
  LiveSensexSnapshot,
  MultiStrikeConfigResponse,
  OrderRecord,
  StrategyConfig,
  StrategySnapshot,
  TradeRecord,
  ZebuStatus,
} from '../types/trading';

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
const API_KEY = import.meta.env.VITE_API_KEY ?? '';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const fullUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;
  const res = await fetch(fullUrl, {
    headers: {
      'Content-Type': 'application/json',
      ...(API_KEY ? { 'x-api-key': API_KEY } : {}),
      ...(options?.headers ?? {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Zebu Account (4 Parallel Accounts)
  getZebuStatus: (slot?: number) =>
    request<ZebuStatus>(slot ? `/api/zebu/status?slot=${slot}` : '/api/zebu/status'),
  connectZebu: (payload: {
    accountSlot?: number;
    clientId: string;
    password: string;
    apiKey: string;
    vendorCode: string;
    totpMode: 'SECRET' | 'MANUAL_OTP';
    totpSecret?: string;
    totpCode?: string;
    imei?: string;
  }) => request<ZebuStatus>('/api/zebu/connect', { method: 'POST', body: JSON.stringify(payload) }),
  connectZebuOAuth: (payload: {
    accountSlot?: number;
    clientId: string;
    oauthClientId: string;
    apiSecret: string;
    authCode: string;
  }) => request<ZebuStatus>('/api/zebu/oauth/connect', { method: 'POST', body: JSON.stringify(payload) }),
  disconnectZebu: (accountSlot?: number) =>
    request<ZebuStatus>('/api/zebu/disconnect', {
      method: 'POST',
      body: JSON.stringify(accountSlot ? { accountSlot } : {}),
    }),
  refreshMargin: (accountSlot?: number) =>
    request<{ availableMargin: string | null; status: ZebuStatus }>('/api/zebu/refresh-margin', {
      method: 'POST',
      body: JSON.stringify(accountSlot ? { accountSlot } : {}),
    }),
  toggleZebuAccount: (accountSlot: number, executionEnabled: boolean) =>
    request<ZebuStatus>('/api/zebu/toggle', {
      method: 'POST',
      body: JSON.stringify({ accountSlot, executionEnabled }),
    }),

  // Market Data
  getSensex: () => request<LiveSensexSnapshot>('/api/market/sensex'),
  getCandles: (series: 'ACTUAL_SENSEX' | 'SYNTHETIC_SENSEX') =>
    request<{ series: string; candles: CandlePoint[]; markers?: ChartMarker[]; dailyLevels?: DailyChartLevel[] }>(`/api/market/candles?series=${series}`),
  getOptionChain: () => request<{ count: number; lastRefreshedAt: string | null; contracts: Array<Record<string, unknown>> }>('/api/market/option-chain'),

  // Strategy
  getStrategyStatus: () => request<StrategySnapshot>('/api/strategy/status'),
  getStrategyConfig: () => request<StrategyConfig>('/api/strategy/config'),
  updateStrategyConfig: (payload: Record<string, unknown>) =>
    request<StrategyConfig>('/api/strategy/config', { method: 'PUT', body: JSON.stringify(payload) }),
  startStrategy: () => request<StrategySnapshot>('/api/strategy/start', { method: 'POST' }),
  stopStrategy: () => request<StrategySnapshot>('/api/strategy/stop', { method: 'POST' }),
  approveManualSignal: (signalId: string) =>
    request<StrategySnapshot>(`/api/strategy/signals/${signalId}/approve`, { method: 'POST' }),

  // Execution & Logs
  getOrders: () => request<{ orders: OrderRecord[] }>('/api/orders'),
  getTrades: () => request<{ trades: TradeRecord[] }>('/api/trades'),
  getLogs: () => request<{ logs: ExecutionLogEntry[] }>('/api/logs'),
  closePosition: (positionId?: string) =>
    request<{ closed: boolean; snapshot: StrategySnapshot }>('/api/positions/close', {
      method: 'POST',
      body: JSON.stringify({ positionId }),
    }),
  emergencyStop: () => request<{ stopped: boolean; snapshot: StrategySnapshot }>('/api/emergency-stop', { method: 'POST' }),
  reconcileBroker: () => request<Record<string, unknown>>('/api/reconcile', { method: 'POST' }),

  // Capital Allocation
  getCapitalConfig: () => request<CapitalConfigResponse>('/api/capital/config'),
  saveCapitalConfig: (payload: {
    allocationMode: AllocationMode;
    capitalPercentage: number;
    fixedLots?: number | null;
    paperStartingCap?: number;
    isConfirmed: boolean;
  }) => request<CapitalConfigResponse['config']>('/api/capital/config', { method: 'PUT', body: JSON.stringify(payload) }),
  previewCapitalAllocation: (payload: {
    allocationMode: AllocationMode | null;
    capitalPercentage: number | null;
    fixedLots?: number | null;
    paperStartingCap?: number | null;
    optionPremium?: number | null;
    lotSize?: number | null;
  }) => request<CapitalPreview>('/api/capital/preview', { method: 'POST', body: JSON.stringify(payload) }),

  // Trade Calendar
  getCalendarMonth: (month: string) =>
    request<{
      month: string;
      entries: CalendarMonthEntry[];
      overallSummary?: {
        combinedNetPnl: string;
        totalDays: number;
        profitableDays: number;
        losingDays: number;
        noTradeDays: number;
      };
    }>(`/api/calendar/month?month=${encodeURIComponent(month)}`),
  getCalendarDay: (date: string) =>
    request<{ tradingDate: string; exists: boolean; detail: CalendarDayDetail | null }>(`/api/calendar/day/${encodeURIComponent(date)}`),

  // Multi-Strike Capital Distribution
  getMultiStrikeConfig: () => request<MultiStrikeConfigResponse>('/api/multi-strike/config'),
  saveMultiStrikeConfig: (payload: {
    enabled: boolean;
    strikeCount: number;
    capitalPercentage: number;
    isConfirmed?: boolean;
  }) => request<MultiStrikeConfigResponse>('/api/multi-strike/config', { method: 'PUT', body: JSON.stringify(payload) }),
  previewMultiStrike: (payload: {
    strikeCount: number;
    capitalPercentage: number;
    direction?: 'CE' | 'PE';
  }) => request<MultiStrikeConfigResponse>('/api/multi-strike/preview', { method: 'POST', body: JSON.stringify(payload) }),
};
