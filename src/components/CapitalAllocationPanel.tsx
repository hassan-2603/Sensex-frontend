import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Lock, Save, Wallet } from 'lucide-react';
import { api } from '../services/api';
import { AllocationMode, CapitalConfigResponse, CapitalPreview } from '../types/trading';

interface CapitalAllocationPanelProps {
  verifiedLotSize: number;
  isPaperMode: boolean;
}

export function CapitalAllocationPanel({ verifiedLotSize, isPaperMode }: CapitalAllocationPanelProps) {
  const [data, setData] = useState<CapitalConfigResponse | null>(null);
  const [allocationMode, setAllocationMode] = useState<AllocationMode | null>(null);
  const [capitalPercentage, setCapitalPercentage] = useState<number>(20);
  const [fixedLots, setFixedLots] = useState<number>(1);
  const [paperStartingCap, setPaperStartingCap] = useState<number>(500000);
  const [previewPremium, setPreviewPremium] = useState<number>(200);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const [preview, setPreview] = useState<CapitalPreview | null>(null);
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
      if (res.config.paperStartingCap) setPaperStartingCap(Number(res.config.paperStartingCap));
      setIsConfirmed(res.config.isConfirmed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load capital config');
    }
  }, []);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      try {
        const p = await api.previewCapitalAllocation({
          allocationMode,
          capitalPercentage,
          fixedLots: allocationMode === 'FIXED_LOTS' ? fixedLots : null,
          paperStartingCap: isPaperMode ? paperStartingCap : null,
          optionPremium: previewPremium > 0 ? previewPremium : null,
          lotSize: verifiedLotSize,
        });
        setPreview(p);
      } catch {
        // ignore transient preview errors
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [allocationMode, capitalPercentage, fixedLots, paperStartingCap, previewPremium, verifiedLotSize, isPaperMode]);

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
        ...(isPaperMode ? { paperStartingCap } : {}),
        isConfirmed,
      });
      await loadConfig();
      setMessage('Trade allocation configuration saved to PostgreSQL.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save allocation configuration');
    } finally {
      setSaving(false);
    }
  };

  const locked = Boolean(data?.config.lockedForSession);

  const statusBadge = () => {
    if (!preview) return null;
    const st = preview.validationStatus;
    const isOk = st === 'ALLOCATION_VALID';
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
          isOk
            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
            : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
        }`}
      >
        {isOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
        {st.replace(/_/g, ' ')}
      </span>
    );
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-emerald-400" />
          <div>
            <h2 className="text-base font-semibold text-slate-100">Trade Allocation Mode & Capital Controls</h2>
            <p className="text-xs text-slate-400">
              Select and confirm your allocation mode before starting automation. Once started, configuration locks for the trading session.
            </p>
          </div>
        </div>
        {statusBadge()}
      </div>

      {locked && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
          <Lock className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Allocation configuration is <strong>LOCKED</strong> for active session ({data?.config.lockedTradingDate}). Stop automation first to modify and re-confirm.
          </span>
        </div>
      )}

      {error && <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">{error}</div>}
      {message && <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">{message}</div>}

      {/* Two clearly separated selectable cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          disabled={locked}
          onClick={() => {
            setAllocationMode('FIXED_LOTS');
            setIsConfirmed(false);
          }}
          className={`rounded-xl border p-4 text-left transition ${
            allocationMode === 'FIXED_LOTS'
              ? 'border-blue-500 bg-blue-600/15 ring-1 ring-blue-500/50'
              : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
          } disabled:opacity-60`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-100">FIXED LOTS</span>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-sky-300">EXACT QUANTITY</span>
          </div>
          <p className="mt-2 text-xs text-slate-300">
            Purchase the exact number of lots specified by the user, subject to the capital allocation limit. If unaffordable, the trade is strictly blocked (never silently reduced).
          </p>
        </button>

        <button
          type="button"
          disabled={locked}
          onClick={() => {
            setAllocationMode('FIXED_PREMIUM');
            setIsConfirmed(false);
          }}
          className={`rounded-xl border p-4 text-left transition ${
            allocationMode === 'FIXED_PREMIUM'
              ? 'border-emerald-500 bg-emerald-600/15 ring-1 ring-emerald-500/50'
              : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
          } disabled:opacity-60`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-100">FIXED PREMIUM</span>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">AUTO MAX LOTS</span>
          </div>
          <p className="mt-2 text-xs text-slate-300">
            Automatically purchase the maximum affordable whole number of lots using the configured capital allocation (including charges). Never rounds upward or exceeds the cap.
          </p>
        </button>
      </div>

      {/* Conditional Configuration Fields */}
      {allocationMode && (
        <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-slate-300">Capital Used Per Trade (%)</label>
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
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100 disabled:opacity-60"
            />
          </div>

          {/* Field 2 shown ONLY in FIXED_LOTS mode */}
          {allocationMode === 'FIXED_LOTS' && (
            <div>
              <label className="mb-1 block font-medium text-slate-300">Number of Lots (Exact)</label>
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
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100 disabled:opacity-60"
              />
            </div>
          )}

          {isPaperMode && (
            <div>
              <label className="mb-1 block font-medium text-slate-300">Paper Starting Capital (₹)</label>
              <input
                type="number"
                min={10000}
                step={10000}
                disabled={locked}
                value={paperStartingCap}
                onChange={(e) => setPaperStartingCap(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100 disabled:opacity-60"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block font-medium text-slate-300">Preview Option Premium (₹)</label>
            <input
              type="number"
              min={1}
              step={0.5}
              value={previewPremium}
              onChange={(e) => setPreviewPremium(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-slate-100"
            />
            <div className="mt-1 text-[11px] text-slate-400">Used for live preview; execution always uses live BFO option LTP.</div>
          </div>
        </div>
      )}

      {/* Live Calculation Preview */}
      {preview && (
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-semibold text-slate-200">Live Capital Allocation Preview</span>
            <span className="font-mono text-[11px] text-slate-400">
              Source: {data?.funds.source === 'ZEBU_LIVE' ? 'Verified Zebu Account' : 'Paper Account'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <div className="text-slate-400">Starting Capital</div>
              <div className="font-mono font-semibold text-slate-100">₹{Number(preview.startingCapital).toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div className="text-slate-400">Available Funds</div>
              <div className="font-mono font-semibold text-slate-100">₹{Number(preview.availableFunds).toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div className="text-slate-400">Allocated Capital ({preview.capitalPercentage}%)</div>
              <div className="font-mono font-semibold text-sky-300">₹{Number(preview.allocatedCapital).toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div className="text-slate-400">Cost Per Lot ({preview.lotSize ?? '—'} qty)</div>
              <div className="font-mono font-semibold text-slate-100">
                {preview.costPerLot ? `₹${Number(preview.costPerLot).toLocaleString('en-IN')}` : '—'}
              </div>
            </div>
            <div>
              <div className="text-slate-400">
                {allocationMode === 'FIXED_LOTS' ? 'Configured Lots' : 'Max Affordable Lots'}
              </div>
              <div className="font-mono text-sm font-bold text-emerald-400">
                {preview.approvedLots} lots ({preview.approvedQuantity} units)
              </div>
            </div>
            <div>
              <div className="text-slate-400">Est. Charges</div>
              <div className="font-mono text-amber-300">₹{preview.estimatedCharges}</div>
            </div>
            <div>
              <div className="text-slate-400">Est. Total Purchase Cost</div>
              <div className="font-mono font-semibold text-slate-100">₹{Number(preview.estimatedTotalCost).toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div className="text-slate-400">Remaining Unallocated</div>
              <div className="font-mono text-slate-300">₹{Number(preview.remainingAllocatedCapital).toLocaleString('en-IN')}</div>
            </div>
          </div>

          {preview.rejectionReason && (
            <div className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-rose-200">
              {preview.rejectionReason}
            </div>
          )}
        </div>
      )}

      {/* Confirmation & Save */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-xs font-medium text-slate-200">
          <input
            type="checkbox"
            disabled={locked || !allocationMode}
            checked={isConfirmed}
            onChange={(e) => setIsConfirmed(e.target.checked)}
          />
          I explicitly confirm this allocation mode and strict capital spending ceiling for the trading session.
        </label>

        <button
          type="button"
          disabled={saving || locked || !allocationMode}
          onClick={() => void handleSave()}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Allocation Mode'}
        </button>
      </div>
    </div>
  );
}
