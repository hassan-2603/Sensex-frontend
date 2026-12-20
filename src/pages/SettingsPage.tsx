import { useEffect, useState } from 'react';
import { Save, ShieldAlert } from 'lucide-react';
import { CapitalAllocationPanel } from '../components/CapitalAllocationPanel';
import { LiveAutoConfirmModal } from '../components/LiveAutoConfirmModal';
import { MultiStrikePanel } from '../components/MultiStrikePanel';
import { api } from '../services/api';
import { StrategyConfig, TradingMode, ZebuStatus } from '../types/trading';

interface SettingsPageProps {
  config: StrategyConfig | null;
  zebu: ZebuStatus | null;
  onConfigUpdated: (config: StrategyConfig) => void;
}

export function SettingsPage({ config, zebu, onConfigUpdated }: SettingsPageProps) {
  const [tradingMode, setTradingMode] = useState<TradingMode>('LIVE_AUTO');
  const [parityStrikePolicy, setParityStrikePolicy] = useState<'FIXED_0915_ATM' | 'DYNAMIC_ATM_PER_MINUTE'>('FIXED_0915_ATM');
  const [parityPolicyConfirmed, setParityPolicyConfirmed] = useState(false);
  const [verifiedLotSize, setVerifiedLotSize] = useState(20);
  const [lotSizeConfirmed, setLotSizeConfirmed] = useState(false);

  const [showLiveConfirm, setShowLiveConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!config) return;
    setTradingMode(config.tradingMode === 'PAPER' ? 'LIVE_AUTO' : config.tradingMode);
    setParityStrikePolicy(config.parityStrikePolicy);
    setParityPolicyConfirmed(config.parityPolicyConfirmed);
    setVerifiedLotSize(config.confirmedLotSize ?? 20);
    setLotSizeConfirmed(config.lotSizeConfirmed);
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
      <CapitalAllocationPanel zebuConnected={zebu?.connectionStatus === 'CONNECTED'} />
      <MultiStrikePanel />

      <div className="surface-card p-6 text-[#0f172a]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0f172a]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Execution Controls</div>
            <h2 className="text-base font-bold tracking-tight text-[#0f172a]">Strategy Configuration</h2>
            <p className="text-xs text-slate-500">
              Confirm your exchange lot size and Synthetic Parity Strike Policy, then save to activate automated trading.
            </p>
          </div>
        </div>

        {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
        {message && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">{message}</div>}

        <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Trading Mode</label>
            <select
              value={tradingMode}
              onChange={(e) => setTradingMode(e.target.value as TradingMode)}
              className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 font-medium text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
            >
              <option value="LIVE_AUTO">LIVE AUTO MODE (Automated real Zebu execution)</option>
              <option value="LIVE_MANUAL">LIVE MANUAL MODE (Signal requires manual approval)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Confirmed Exchange Lot Size</label>
            <input
              type="number"
              min={1}
              value={verifiedLotSize}
              onChange={(e) => setVerifiedLotSize(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 font-mono font-semibold text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
            />
            <label className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-600">
              <input
                type="checkbox"
                checked={lotSizeConfirmed}
                onChange={(e) => setLotSizeConfirmed(e.target.checked)}
              />
              I confirm this lot size matches Zebu&apos;s current BFO SENSEX master
            </label>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-[#f8fafc] p-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#0f172a]">
            <ShieldAlert className="h-4 w-4 text-[#2563eb]" />
            Synthetic Parity Strike Policy (Required Before LIVE AUTO)
          </div>
          <p className="mt-1 text-slate-600">
            Synthetic SENSEX = Call Premium − Put Premium + Strike. Choose how the parity strike is maintained during the 09:15–12:00 session:
          </p>
          <div className="mt-3 space-y-2">
            <label className="flex items-start gap-2 text-[#0f172a]">
              <input
                type="radio"
                checked={parityStrikePolicy === 'FIXED_0915_ATM'}
                onChange={() => setParityStrikePolicy('FIXED_0915_ATM')}
              />
              <span>
                <strong>FIXED_0915_ATM (Recommended):</strong> Locks the nearest 100-point ATM strike at 09:15 for the session so synthetic candles remain continuous without strike-switch jumps.
              </span>
            </label>
            <label className="flex items-start gap-2 text-[#0f172a]">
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

          <label className="mt-3 flex items-center gap-2 font-semibold text-[#0f172a]">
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
            className="flex items-center gap-2 rounded-xl bg-[#090d16] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </div>

      <LiveAutoConfirmModal
        open={showLiveConfirm}
        config={config}
        zebu={zebu}
        verifiedLotSize={verifiedLotSize}
        onCancel={() => setShowLiveConfirm(false)}
        onConfirm={() => void saveConfig(true)}
      />
    </div>
  );
}
