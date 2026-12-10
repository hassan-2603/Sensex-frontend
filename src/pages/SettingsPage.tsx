import { useEffect, useState } from 'react';
import { Save, ShieldAlert } from 'lucide-react';
import { CapitalAllocationPanel } from '../components/CapitalAllocationPanel';
import { LiveAutoConfirmModal } from '../components/LiveAutoConfirmModal';
import { api } from '../services/api';
import { StrategyConfig, TradingMode, ZebuStatus } from '../types/trading';

interface SettingsPageProps {
  config: StrategyConfig | null;
  zebu: ZebuStatus | null;
  onConfigUpdated: (config: StrategyConfig) => void;
}

export function SettingsPage({ config, zebu, onConfigUpdated }: SettingsPageProps) {
  const [tradingMode, setTradingMode] = useState<TradingMode>('PAPER');
  const [parityStrikePolicy, setParityStrikePolicy] = useState<'FIXED_0915_ATM' | 'DYNAMIC_ATM_PER_MINUTE'>('FIXED_0915_ATM');
  const [parityPolicyConfirmed, setParityPolicyConfirmed] = useState(false);
  const [numberOfLots, setNumberOfLots] = useState(1);
  const [verifiedLotSize, setVerifiedLotSize] = useState(20);
  const [lotSizeConfirmed, setLotSizeConfirmed] = useState(false);
  const [maxQuantityLimit, setMaxQuantityLimit] = useState(200);
  const [maxDailyLossLimit, setMaxDailyLossLimit] = useState(10000);
  const [maxOrderValueLimit, setMaxOrderValueLimit] = useState(250000);
  const [productType, setProductType] = useState<'M' | 'I'>('M');
  const [executionOrderPolicy, setExecutionOrderPolicy] = useState<'MARKETABLE_LIMIT_WITH_MARKET_FALLBACK' | 'MARKET_ONLY' | 'LIMIT_ONLY'>('MARKETABLE_LIMIT_WITH_MARKET_FALLBACK');
  const [marketableLimitBufferPct, setMarketableLimitBufferPct] = useState(1.0);

  const [showLiveConfirm, setShowLiveConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!config) return;
    setTradingMode(config.tradingMode);
    setParityStrikePolicy(config.parityStrikePolicy);
    setParityPolicyConfirmed(config.parityPolicyConfirmed);
    setNumberOfLots(config.numberOfLots);
    setVerifiedLotSize(config.confirmedLotSize ?? 20);
    setLotSizeConfirmed(config.lotSizeConfirmed);
    setMaxQuantityLimit(config.maxQuantityLimit);
    setMaxDailyLossLimit(Number(config.maxDailyLossLimit));
    setMaxOrderValueLimit(Number(config.maxOrderValueLimit));
    setProductType(config.productType);
    setExecutionOrderPolicy(config.executionOrderPolicy);
    setMarketableLimitBufferPct(Number(config.marketableLimitBufferPct));
  }, [config]);

  const saveConfig = async (liveAutoExplicitConfirm = false) => {
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      const updated = await api.updateStrategyConfig({
        tradingMode,
        parityStrikePolicy,
        parityPolicyConfirmed,
        lotSizeConfirmed,
        confirmedLotSize: verifiedLotSize,
        numberOfLots,
        maxQuantityLimit,
        maxDailyLossLimit,
        maxOrderValueLimit,
        productType,
        executionOrderPolicy,
        marketableLimitBufferPct,
        liveAutoExplicitConfirm,
      });
      onConfigUpdated(updated);
      setMessage('Configuration saved successfully.');
      setShowLiveConfirm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveClick = () => {
    if (tradingMode === 'LIVE_AUTO' && config?.tradingMode !== 'LIVE_AUTO') {
      setShowLiveConfirm(true);
      return;
    }
    void saveConfig(tradingMode === 'LIVE_AUTO');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <CapitalAllocationPanel verifiedLotSize={verifiedLotSize} isPaperMode={tradingMode === 'PAPER'} />

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-6">
        <h2 className="text-base font-semibold text-slate-100">Strategy & Risk Configuration</h2>
        <p className="mt-1 text-xs text-slate-400">
          Application defaults to PAPER MODE. Switching to LIVE AUTO MODE requires verified Zebu authentication, BFO segment approval, confirmed parity strike policy, and explicit modal confirmation.
        </p>

        {error && <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">{error}</div>}
        {message && <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">{message}</div>}

        <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-slate-300">Trading Mode</label>
            <select
              value={tradingMode}
              onChange={(e) => setTradingMode(e.target.value as TradingMode)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
            >
              <option value="PAPER">PAPER MODE (Simulated fills using live option LTP)</option>
              <option value="LIVE_MANUAL">LIVE MANUAL MODE (Signal requires manual approval)</option>
              <option value="LIVE_AUTO">LIVE AUTO MODE (Automated real Zebu execution)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Product Type</label>
            <select
              value={productType}
              onChange={(e) => setProductType(e.target.value as 'M' | 'I')}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
            >
              <option value="M">NRML / Margin (M)</option>
              <option value="I">MIS / Intraday (I)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Number of Lots (Default: 1)</label>
            <input
              type="number"
              min={1}
              max={100}
              value={numberOfLots}
              onChange={(e) => setNumberOfLots(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100"
            />
            <div className="mt-1 text-[11px] text-sky-300">
              Order Quantity = {numberOfLots} lot(s) × {verifiedLotSize} units/lot ={' '}
              <span className="font-bold">{numberOfLots * verifiedLotSize} total units</span>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Confirmed Exchange Lot Size</label>
            <input
              type="number"
              min={1}
              value={verifiedLotSize}
              onChange={(e) => setVerifiedLotSize(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100"
            />
            <label className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-300">
              <input
                type="checkbox"
                checked={lotSizeConfirmed}
                onChange={(e) => setLotSizeConfirmed(e.target.checked)}
              />
              I confirm this lot size matches Zebu&apos;s current BFO SENSEX master
            </label>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Max Quantity Limit (Units)</label>
            <input
              type="number"
              min={1}
              value={maxQuantityLimit}
              onChange={(e) => setMaxQuantityLimit(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Max Daily Loss Limit (₹)</label>
            <input
              type="number"
              min={100}
              value={maxDailyLossLimit}
              onChange={(e) => setMaxDailyLossLimit(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Max Order Value Limit (₹)</label>
            <input
              type="number"
              min={1000}
              value={maxOrderValueLimit}
              onChange={(e) => setMaxOrderValueLimit(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Execution Order Policy</label>
            <select
              value={executionOrderPolicy}
              onChange={(e) =>
                setExecutionOrderPolicy(
                  e.target.value as 'MARKETABLE_LIMIT_WITH_MARKET_FALLBACK' | 'MARKET_ONLY' | 'LIMIT_ONLY'
                )
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100"
            >
              <option value="MARKETABLE_LIMIT_WITH_MARKET_FALLBACK">Marketable Limit (Recommended)</option>
              <option value="MARKET_ONLY">Market Order Only</option>
              <option value="LIMIT_ONLY">Limit Order Only</option>
            </select>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-violet-500/30 bg-violet-500/10 p-4 text-xs">
          <div className="flex items-center gap-2 font-semibold text-violet-200">
            <ShieldAlert className="h-4 w-4" />
            Synthetic Parity Strike Policy (Required Before LIVE AUTO)
          </div>
          <p className="mt-1 text-slate-300">
            Synthetic SENSEX = Call Premium − Put Premium + Strike. Choose how the parity strike is maintained during the 09:15–12:00 session:
          </p>
          <div className="mt-3 space-y-2">
            <label className="flex items-start gap-2 text-slate-200">
              <input
                type="radio"
                checked={parityStrikePolicy === 'FIXED_0915_ATM'}
                onChange={() => setParityStrikePolicy('FIXED_0915_ATM')}
              />
              <span>
                <strong>FIXED_0915_ATM (Recommended):</strong> Locks the nearest 100-point ATM strike at 09:15 for the session so synthetic candles remain continuous without strike-switch jumps.
              </span>
            </label>
            <label className="flex items-start gap-2 text-slate-200">
              <input
                type="radio"
                checked={parityStrikePolicy === 'DYNAMIC_ATM_PER_MINUTE'}
                onChange={() => setParityStrikePolicy('DYNAMIC_ATM_PER_MINUTE')}
              />
              <span>
                <strong>DYNAMIC_ATM_PER_MINUTE:</strong> Dynamically switches the parity strike to the nearest 100-point ATM strike whenever SENSEX spot moves.
              </span>
            </label>
          </div>

          <label className="mt-3 flex items-center gap-2 font-semibold text-violet-200">
            <input
              type="checkbox"
              checked={parityPolicyConfirmed}
              onChange={(e) => setParityPolicyConfirmed(e.target.checked)}
            />
            I have reviewed and explicitly confirm the selected Synthetic Parity Strike Policy.
          </label>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            disabled={saving}
            onClick={handleSaveClick}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </div>

      <LiveAutoConfirmModal
        open={showLiveConfirm}
        config={
          config
            ? {
                ...config,
                numberOfLots,
                maxQuantityLimit,
                maxDailyLossLimit: String(maxDailyLossLimit),
                maxOrderValueLimit: String(maxOrderValueLimit),
              }
            : null
        }
        zebu={zebu}
        verifiedLotSize={verifiedLotSize}
        onCancel={() => setShowLiveConfirm(false)}
        onConfirm={() => void saveConfig(true)}
      />
    </div>
  );
}
