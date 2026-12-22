export type TradingMode = 'PAPER' | 'LIVE_MANUAL' | 'LIVE_AUTO';

export type StrategyStatus =
  | 'WAITING_FOR_MARKET_OPEN'
  | 'WAITING_FOR_SIGNAL'
  | 'CE_SIGNAL_DETECTED'
  | 'PE_SIGNAL_DETECTED'
  | 'CONTRACT_VALIDATION'
  | 'ENTRY_ORDER_PENDING'
  | 'POSITION_OPEN'
  | 'INITIAL_SL_ACTIVE'
  | 'BREAKEVEN_ACTIVE'
  | 'EXIT_ORDER_PENDING'
  | 'TRADE_CLOSED'
  | 'NO_TRADE_TODAY'
  | 'DAILY_TRADE_LIMIT_REACHED'
  | 'BROKER_DISCONNECTED'
  | 'MARKET_DATA_STALE'
  | 'RECONCILIATION_REQUIRED'
  | 'EMERGENCY_STOP';

export interface ZebuStatus {
  accountSlot?: number;
  accountLabel?: string;
  executionEnabled?: boolean;
  connectionStatus: 'CONNECTED' | 'DISCONNECTED' | 'AUTHENTICATION_REQUIRED';
  hasStoredCredentials: boolean;
  clientIdMasked: string | null;
  accountId: string | null;
  brokerName: string | null;
  enabledExchanges: string[];
  availableProductTypes: string[];
  availableMargin: string | null;
  totpMode: string | null;
  authenticatedAt: string | null;
  lastVerifiedAt: string | null;
  bfoEnabled: boolean;
  bseEnabled: boolean;
  connectedCount?: number;
  enabledCount?: number;
  totalAvailableMargin?: string | null;
  accounts?: ZebuStatus[];
}

export interface LiveSensexSnapshot {
  available: boolean;
  exchange: string | null;
  token: string | null;
  tradingSymbol: string | null;
  ltp: string | null;
  open: string | null;
  high: string | null;
  low: string | null;
  prevClose: string | null;
  change: string | null;
  changePct: string | null;
  lastUpdatedAt: string | null;
  marketConnected: boolean;
  feedStale: boolean;
  syntheticSensex: string | null;
  syntheticParityStrike: number | null;
  syntheticParityExpiry: string | null;
  syntheticValid: boolean;
  syntheticReason: string | null;
}

export interface CandlePoint {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
  isComplete?: boolean;
  source?: string;
}

export interface ChartMarker {
  time: number;
  position: 'aboveBar' | 'belowBar';
  color: string;
  shape: 'arrowUp' | 'arrowDown' | 'circle';
  text: string;
}

export interface DailyChartLevel {
  tradingDate: string;
  startTime: number;
  endTime: number;
  openRef: number | null;
  ceTrigger: number;
  peTrigger: number;
  isToday: boolean;
}

export interface StrategySnapshot {
  tradingDate: string;
  serverTimeIst: string;
  status: StrategyStatus;
  tradingMode: TradingMode;
  dailyLocked: boolean;
  reconciliationRequired: boolean;
  reconciliationMessage: string | null;
  emergencyStopActive: boolean;
  newEntriesEnabled: boolean;
  dayOpenSynthetic: string | null;
  dayOpenActualIndex: string | null;
  ceTrigger: string | null;
  peTrigger: string | null;
  parityStrike: number | null;
  parityExpiry: string | null;
  pendingManualSignal: {
    id: string;
    signalType: 'CE' | 'PE';
    atmStrike: number;
    tradingSymbol: string | null;
    candleCloseSynthetic: string;
    detectedAt: string;
  } | null;
  activePosition: {
    id: string;
    accountSlot?: number;
    accountClientId?: string | null;
    tradingSymbol: string;
    exchange: string;
    token: string;
    optionType: 'CE' | 'PE';
    strike: number;
    expiry: string;
    lotSize: number;
    lots: number;
    openQuantity: number;
    averageEntryPrice: string;
    currentOptionLtp: string | null;
    initialStopLoss: string;
    activeStopLoss: string;
    breakevenTriggerPrice: string;
    breakevenActivated: boolean;
    unrealizedPnl: string | null;
    isSimulated: boolean;
  } | null;
  activePositions?: Array<{
    id: string;
    accountSlot?: number;
    accountClientId?: string | null;
    tradingSymbol: string;
    exchange: string;
    token: string;
    optionType: 'CE' | 'PE';
    strike: number;
    expiry: string;
    lotSize: number;
    lots: number;
    openQuantity: number;
    averageEntryPrice: string;
    currentOptionLtp: string | null;
    initialStopLoss: string;
    activeStopLoss: string;
    breakevenTriggerPrice: string;
    breakevenActivated: boolean;
    unrealizedPnl: string | null;
    isSimulated: boolean;
  }>;
  realizedDailyPnl: string;
}

export interface StrategyConfig {
  id: string;
  strategyId: string;
  name: string;
  tradingMode: TradingMode;
  parityStrikePolicy: 'FIXED_0915_ATM' | 'DYNAMIC_ATM_PER_MINUTE';
  parityPolicyConfirmed: boolean;
  lotSizeConfirmed: boolean;
  confirmedLotSize: number | null;
  numberOfLots: number;
  maxQuantityLimit: number;
  maxDailyLossLimit: string;
  maxOrderValueLimit: string;
  productType: 'M' | 'I';
  executionOrderPolicy: 'MARKETABLE_LIMIT_WITH_MARKET_FALLBACK' | 'MARKET_ONLY' | 'LIMIT_ONLY';
  marketableLimitBufferPct: string;
  newEntriesEnabled: boolean;
  emergencyStopActive: boolean;
}

export interface ExecutionLogEntry {
  id?: string;
  tradingDate: string;
  level: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'CRITICAL';
  category: string;
  message: string;
  details?: Record<string, unknown>;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  accountSlot?: number;
  accountClientId?: string | null;
  idempotencyKey: string;
  tradingDate: string;
  tradingMode: TradingMode;
  isSimulated: boolean;
  brokerTradingSymbol: string;
  exchange: string;
  optionType: 'CE' | 'PE';
  strike: number;
  expiry: string;
  transactionType: 'BUY' | 'SELL';
  priceType: string;
  requestedPrice: string | null;
  requestedQuantity: number;
  filledQuantity: number;
  pendingQuantity: number;
  averageFillPrice: string | null;
  brokerOrderId: string | null;
  status: string;
  purpose: string;
  rejectionReason: string | null;
  submittedAt: string;
}

export interface TradeRecord {
  id: string;
  accountSlot?: number;
  accountClientId?: string | null;
  tradingDate: string;
  tradingMode: TradingMode;
  isSimulated: boolean;
  tradingSymbol: string;
  optionType: 'CE' | 'PE';
  strike: number;
  expiry: string;
  lots: number;
  totalEntryQuantity: number;
  averageEntryPrice: string;
  averageExitPrice: string | null;
  initialStopLoss: string;
  breakevenActivated: boolean;
  exitReason: string | null;
  grossPnl: string | null;
  estimatedCharges: string | null;
  netPnl: string | null;
  openedAt: string;
  closedAt: string | null;
}

export type NavTab = 'dashboard' | 'strategy' | 'calendar' | 'trades' | 'orders' | 'settings' | 'zebu';

export type AllocationMode = 'FIXED_LOTS' | 'FIXED_PREMIUM';

export type AllocationValidationStatus =
  | 'ALLOCATION_VALID'
  | 'INSUFFICIENT_CAPITAL'
  | 'INVALID_LOT_COUNT'
  | 'CONTRACT_INFORMATION_UNAVAILABLE'
  | 'BROKER_FUNDS_UNAVAILABLE'
  | 'ALLOCATION_MODE_NOT_SELECTED';

export type CalendarTradeStatus = 'PROFIT' | 'LOSS' | 'NO_TRADE' | 'BLOCKED' | 'PARTIAL_OR_UNRESOLVED';

export interface CapitalConfigResponse {
  config: {
    id: string;
    allocationMode: AllocationMode | null;
    capitalPercentage: string | null;
    fixedLots: number | null;
    paperStartingCap: string;
    isConfirmed: boolean;
    confirmedAt: string | null;
    lockedForSession: boolean;
    lockedTradingDate: string | null;
  };
  funds: {
    verified: boolean;
    startingCapital: string | null;
    availableFunds: string | null;
    existingExposure: string;
    source: 'ZEBU_LIVE' | 'PAPER_SIMULATED';
    reason: string | null;
  };
  todaySnapshot: {
    startingCapital: string;
    availableFunds: string;
    allocatedCapital: string;
    actualCapitalUsed: string;
    remainingCapital: string;
    allocationMode: AllocationMode;
    capitalPercentage: string;
  } | null;
}

export interface CapitalPreview {
  allowed: boolean;
  validationStatus: AllocationValidationStatus;
  rejectionReason: string | null;
  allocationMode: AllocationMode | null;
  startingCapital: string;
  availableFunds: string;
  capitalPercentage: string;
  allocatedCapital: string;
  effectiveSpendingCeiling: string;
  optionPremium: string | null;
  lotSize: number | null;
  costPerLot: string | null;
  requestedLots: number;
  approvedLots: number;
  approvedQuantity: number;
  estimatedOrderValue: string;
  estimatedCharges: string;
  estimatedTotalCost: string;
  remainingAllocatedCapital: string;
  remainingStartingCapital: string;
}

export interface CalendarMonthEntry {
  id: string;
  tradingDate: string;
  strategyStatus: StrategyStatus;
  tradeStatus: CalendarTradeStatus;
  signalDirection: 'CE' | 'PE' | null;
  netPnl: string;
  noTradeReason: string | null;
}

export interface CalendarDayDetail {
  tradingDate: string;
  summary: {
    numberOfTrades: number;
    totalLotsTraded: number;
    capitalAllocated: string | null;
    actualCapitalUsed: string | null;
    grossPnl: string;
    totalCharges: string;
    netPnl: string;
    finalTradeStatus: CalendarTradeStatus;
    noTradeReason: string | null;
  };
  accountInfo: {
    tradingDate: string;
    startingCapital: string | null;
    availableFundsAtStart: string | null;
    allocationMode: string | null;
    capitalPercentage: string | null;
    allocatedCapital: string | null;
    actualFundsCommitted: string | null;
    remainingUnallocatedCapital: string | null;
  };
  strategyInfo: {
    strategyName: string;
    dayOpenReference: string | null;
    ceTrigger: string | null;
    peTrigger: string | null;
    signalTime: string | null;
    signalDirection: 'CE' | 'PE' | null;
    signalCandleClose: string | null;
    selectedAtmStrike: number | null;
    selectedExpiry: string | null;
    selectedContract: string | null;
  };
  executionInfo: {
    orderId: string | null;
    brokerOrderId: string | null;
    requestedLots: number;
    requestedQuantity: number;
    filledLots: number;
    filledQuantity: number;
    entryPremium: string | null;
    averageEntryPrice: string | null;
    entryTimestamp: string | null;
    actualExecutionCharges: string | null;
  };
  riskManagement: {
    initialStopLoss: string | null;
    breakevenPrice: string | null;
    breakevenTimestamp: string | null;
    finalStopLoss: string | null;
    exitTimestamp: string | null;
    exitPremium: string | null;
    exitReason: string | null;
  };
  financialResults: {
    grossPnl: string;
    brokerage: string;
    exchangeCharges: string;
    taxes: string;
    otherCharges: string;
    totalCharges: string;
    netRealizedPnl: string;
    returnOnAllocatedPct: string | null;
    returnOnStartingPct: string | null;
  };
}

export interface MultiStrikeRowPreview {
  role: 'ATM' | 'OTM' | 'ITM';
  roleLabel: string;
  sharePct: string;
  intendedCapital: string | null;
  strike: number | null;
  tradingSymbol: string | null;
  livePremium: string | null;
  lotSize: number | null;
  executableLots: number | null;
  executableQuantity: number | null;
  actualExecutableCapital: string | null;
  unusedCapital: string | null;
}

export interface MultiStrikeConfigResponse {
  savedConfig: {
    enabled: boolean;
    strikeCount: number;
    capitalPercentage: string;
    isConfirmed: boolean;
    confirmedAt: string | null;
  };
  preview: {
    zebuConnected: boolean;
    accountBalance: string | null;
    capitalPercentage: string;
    availableTradeCapital: string | null;
    strikeCount: number;
    patternLabel: string;
    intendedCapitalPerOption: string | null;
    intendedSharePct: string;
    totalExecutableCapital: string | null;
    totalUnusedCapital: string | null;
    warning: string | null;
    rows: MultiStrikeRowPreview[];
  };
}
