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
  const [verifiedLotSize, setVerifiedLotSize] = useState(20);
  const [lotSizeConfirmed, setLotSizeConfirmed] = useState(false);

  const [showLiveConfirm, setShowLiveConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!config) return;
    setTradingMode(config.tradingMode);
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

      <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-6 text-black">
        <h2 className="text-base font-semibold text-black">Strategy Configuration</h2>
        <p className="mt-1 text-xs text-neutral-700">
          Application defaults to PAPER MODE. Switching to LIVE AUTO MODE requires verified Zebu authentication, BFO segment approval, confirmed parity strike policy, and explicit modal confirmation.
        </p>

        {error && <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
        {message && <div className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-700">{message}</div>}

        <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-black">Trading Mode</label>
            <select
              value={tradingMode}
              onChange={(e) => setTradingMode(e.target.value as TradingMode)}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-black"
            >
              <option value="PAPER">PAPER MODE (Simulated fills using live option LTP)</option>
              <option value="LIVE_MANUAL">LIVE MANUAL MODE (Signal requires manual approval)</option>
              <option value="LIVE_AUTO">LIVE AUTO MODE (Automated real Zebu execution)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-black">Confirmed Exchange Lot Size</label>
            <input
              type="number"
              min={1}
              value={verifiedLotSize}
              onChange={(e) => setVerifiedLotSize(Number(e.target.value))}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-black"
            />
            <label className="mt-1.5 flex items-center gap-2 text-[11px] text-neutral-800">
              <input
                type="checkbox"
                checked={lotSizeConfirmed}
                onChange={(e) => setLotSizeConfirmed(e.target.checked)}
              />
              I confirm this lot size matches Zebu&apos;s current BFO SENSEX master
            </label>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-sky-200 bg-white p-4 text-xs">
          <div className="flex items-center gap-2 font-semibold text-black">
            <ShieldAlert className="h-4 w-4 text-black" />
            Synthetic Parity Strike Policy (Required Before LIVE AUTO)
          </div>
          <p className="mt-1 text-neutral-700">
            Synthetic SENSEX = Call Premium − Put Premium + Strike. Choose how the parity strike is maintained during the 09:15–12:00 session:
          </p>
          <div className="mt-3 space-y-2">
            <label className="flex items-start gap-2 text-black">
              <input
                type="radio"
                checked={parityStrikePolicy === 'FIXED_0915_ATM'}
                onChange={() => setParityStrikePolicy('FIXED_0915_ATM')}
              />
              <span>
                <strong>FIXED_0915_ATM (Recommended):</strong> Locks the nearest 100-point ATM strike at 09:15 for the session so synthetic candles remain continuous without strike-switch jumps.
              </span>
            </label>
            <label className="flex items-start gap-2 text-black">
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

          <label className="mt-3 flex items-center gap-2 font-semibold text-black">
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
            className="flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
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
