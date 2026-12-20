import { useCallback, useEffect, useState } from 'react';
import { Lock, Save, Wallet } from 'lucide-react';
import { api } from '../services/api';
import { AllocationMode, CapitalConfigResponse } from '../types/trading';

interface CapitalAllocationPanelProps {
  zebuConnected: boolean;
}

export function CapitalAllocationPanel({ zebuConnected }: CapitalAllocationPanelProps) {
  const [data, setData] = useState<CapitalConfigResponse | null>(null);
  const [allocationMode, setAllocationMode] = useState<AllocationMode | null>(null);
  const [capitalPercentage, setCapitalPercentage] = useState<number>(20);
  const [fixedLots, setFixedLots] = useState<number>(1);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    try {
      const res = await api.getCapitalConfig();
      setData(res);
      setAllocationMode(res.config.allocationMode);
      if (res.config.capitalPercentage) setCapitalPercentage(Number(res.config.capitalPercentage));
      if (res.config.fixedLots) setFixedLots(res.config.fixedLots);
      setIsConfirmed(res.config.isConfirmed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load capital config');
    }
  }, []);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const handleSave = async () => {
    if (!allocationMode) {
      setError('Select either FIXED LOTS or FIXED PREMIUM before saving.');
      return;
    }
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await api.saveCapitalConfig({
        allocationMode,
        capitalPercentage,
        fixedLots: allocationMode === 'FIXED_LOTS' ? fixedLots : null,
        isConfirmed,
      });
      await loadConfig();
      setMessage('Trade allocation configuration saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save allocation configuration');
    } finally {
      setSaving(false);
    }
  };

  const locked = Boolean(data?.config.lockedForSession);
  const liveBalance = zebuConnected && data?.funds.source === 'ZEBU_LIVE' ? data.funds.availableFunds : null;

  return (
    <div className="surface-card p-6 text-[#0f172a]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Settings</div>
            <h2 className="text-base font-bold tracking-tight text-[#0f172a]">Trade Allocation Mode</h2>
            <p className="text-xs text-slate-500">
              Select and confirm your allocation mode before starting automation.
            </p>
          </div>
        </div>
        {liveBalance ? (
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Zebu Available Balance: ₹{Number(liveBalance).toLocaleString('en-IN')}
          </span>
        ) : (
          <span className="rounded-full border border-slate-200 bg-[#f8fafc] px-3 py-1 text-xs font-medium text-slate-600">
            Connect Zebu account for live balance
          </span>
        )}
      </div>

      {locked && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <Lock className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Allocation configuration is <strong>LOCKED</strong> for active session ({data?.config.lockedTradingDate}). Stop automation first to modify.
          </span>
        </div>
      )}

      {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
      {message && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">{message}</div>}

      {/* Two selectable cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          disabled={locked}
          onClick={() => {
            setAllocationMode('FIXED_LOTS');
            setIsConfirmed(false);
          }}
          className={`rounded-2xl border p-4 text-left transition ${
            allocationMode === 'FIXED_LOTS'
              ? 'border-2 border-[#2563eb] bg-white ring-4 ring-blue-500/10'
              : 'border-slate-200 bg-[#f8fafc] hover:border-slate-300'
          } disabled:opacity-60`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0f172a]">FIXED LOTS</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide ${
                allocationMode === 'FIXED_LOTS'
                  ? 'bg-[#2563eb] text-white'
                  : 'border border-slate-200 bg-white text-slate-600'
              }`}
            >
              EXACT QUANTITY
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Purchase the exact number of lots specified by you, subject to the capital allocation limit.
          </p>
        </button>

        <button
          type="button"
          disabled={locked}
          onClick={() => {
            setAllocationMode('FIXED_PREMIUM');
            setIsConfirmed(false);
          }}
          className={`rounded-2xl border p-4 text-left transition ${
            allocationMode === 'FIXED_PREMIUM'
              ? 'border-2 border-[#2563eb] bg-white ring-4 ring-blue-500/10'
              : 'border-slate-200 bg-[#f8fafc] hover:border-slate-300'
          } disabled:opacity-60`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0f172a]">FIXED PREMIUM</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide ${
                allocationMode === 'FIXED_PREMIUM'
                  ? 'bg-[#2563eb] text-white'
                  : 'border border-slate-200 bg-white text-slate-600'
              }`}
            >
              AUTO MAX LOTS
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Automatically purchase the maximum affordable whole number of lots using your configured capital percentage.
          </p>
        </button>
      </div>

      {/* Conditional Configuration Fields */}
      {allocationMode && (
        <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Capital Used Per Trade (%)</label>
            <input
              type="number"
              min={1}
              max={100}
              step={0.5}
              disabled={locked}
              value={capitalPercentage}
              onChange={(e) => {
                setCapitalPercentage(Number(e.target.value));
                setIsConfirmed(false);
              }}
              className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 font-mono font-semibold text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none disabled:opacity-60"
            />
          </div>

          {allocationMode === 'FIXED_LOTS' && (
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Number of Lots (Exact)</label>
              <input
                type="number"
                min={1}
                step={1}
                disabled={locked}
                value={fixedLots}
                onChange={(e) => {
                  setFixedLots(Math.floor(Number(e.target.value)));
                  setIsConfirmed(false);
                }}
                className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 font-mono font-semibold text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>
          )}
        </div>
      )}

      {/* Confirmation & Save */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            disabled={locked || !allocationMode}
            checked={isConfirmed}
            onChange={(e) => setIsConfirmed(e.target.checked)}
          />
          I confirm this allocation mode and capital percentage for the trading session.
        </label>

        <button
          type="button"
          disabled={saving || locked || !allocationMode}
          onClick={() => void handleSave()}
          className="flex items-center gap-1.5 rounded-xl bg-[#090d16] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Allocation Mode'}
        </button>
      </div>
    </div>
  );
}
