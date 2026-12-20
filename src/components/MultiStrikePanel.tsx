import { useCallback, useEffect, useState } from 'react';
import { Layers, Save } from 'lucide-react';
import { api } from '../services/api';
import { MultiStrikeConfigResponse } from '../types/trading';

const STRIKE_OPTIONS = [1, 2, 3, 5, 7, 9, 11] as const;

export function MultiStrikePanel() {
  const [data, setData] = useState<MultiStrikeConfigResponse | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [strikeCount, setStrikeCount] = useState<number>(1);
  const [capitalPercentage, setCapitalPercentage] = useState<number>(30);
  const [direction, setDirection] = useState<'CE' | 'PE'>('CE');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadInitial = useCallback(async () => {
    try {
      const res = await api.getMultiStrikeConfig();
      setData(res);
      setEnabled(res.savedConfig.enabled);
      setStrikeCount(res.savedConfig.strikeCount);
      setCapitalPercentage(Number(res.savedConfig.capitalPercentage));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load multi-strike configuration');
    }
  }, []);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    if (!data || capitalPercentage <= 0 || capitalPercentage > 100) return;
    const timer = window.setTimeout(async () => {
      try {
        const res = await api.previewMultiStrike({ strikeCount, capitalPercentage, direction });
        setData(res);
      } catch {
        // ignore transient preview error
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [strikeCount, capitalPercentage, direction]);

  const handleSave = async () => {
    if (capitalPercentage <= 0 || capitalPercentage > 100) {
      setError('Capital percentage must be between 0.01% and 100%.');
      return;
    }
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await api.saveMultiStrikeConfig({
        enabled,
        strikeCount,
        capitalPercentage,
        isConfirmed: true,
      });
      setData(updated);
      setMessage('Multi-Strike Capital Distribution settings saved to PostgreSQL.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save multi-strike settings');
    } finally {
      setSaving(false);
    }
  };

  const preview = data?.preview;
  const saved = data?.savedConfig;

  return (
    <div className="surface-card p-6 text-[#0f172a]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563eb]">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Multi-Strike Engine</div>
            <h2 className="text-base font-bold tracking-tight text-[#0f172a]">Multi-Strike Capital Distribution</h2>
            <p className="text-xs text-slate-500">
              Equally divides available trade capital across 1, 2, 3, 5, 7, 9, or 11 consecutive ATM/OTM/ITM SENSEX options in the signal direction.
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-2 text-xs font-semibold text-[#0f172a]">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
          Enable Multi-Strike Distribution
        </label>
      </div>

      {/* Currently Saved Configuration Banner */}
      {saved && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-2.5 text-xs">
          <div>
            <span className="font-semibold text-slate-600">Saved Configuration:</span>{' '}
            <span className="font-mono font-semibold text-[#0f172a]">
              {saved.enabled ? `ACTIVE — ${saved.strikeCount} Strike(s) @ ${saved.capitalPercentage}%` : 'DISABLED (Standard 1-Strike ATM)'}
            </span>
          </div>
          {saved.confirmedAt && (
            <span className="text-[11px] text-slate-500">
              Saved {new Date(saved.confirmedAt).toLocaleString()}
            </span>
          )}
        </div>
      )}

      {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
      {message && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">{message}</div>}

      {/* A. Capital Allocation Controls */}
      <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Capital Used Per Trade (%)</label>
          <input
            type="number"
            min={1}
            max={100}
            step={0.5}
            value={capitalPercentage}
            onChange={(e) => setCapitalPercentage(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 font-mono font-semibold text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5">
          <div className="text-[10px] font-semibold uppercase tracking-[0.05em] text-slate-500">Live Zebu Account Balance</div>
          <div className="mt-1 font-mono text-sm font-bold text-[#0f172a]">
            {preview?.accountBalance ? `₹${Number(preview.accountBalance).toLocaleString('en-IN')}` : '— (Connect Zebu)'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5">
          <div className="text-[10px] font-semibold uppercase tracking-[0.05em] text-slate-500">Calculated Trade Capital ({capitalPercentage}%)</div>
          <div className="mt-1 font-mono text-sm font-bold text-emerald-600">
            {preview?.availableTradeCapital ? `₹${Number(preview.availableTradeCapital).toLocaleString('en-IN')}` : '—'}
          </div>
        </div>
      </div>

      {/* B. Number of Strikes Selector */}
      <div className="mt-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Number of Strikes</span>
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-[11px]">
            <button
              type="button"
              onClick={() => setDirection('CE')}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${direction === 'CE' ? 'bg-[#090d16] text-white' : 'text-slate-600'}`}
            >
              Preview CE
            </button>
            <button
              type="button"
              onClick={() => setDirection('PE')}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${direction === 'PE' ? 'bg-[#090d16] text-white' : 'text-slate-600'}`}
            >
              Preview PE
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {STRIKE_OPTIONS.map((count) => {
            const active = strikeCount === count;
            return (
              <button
                key={count}
                type="button"
                onClick={() => setStrikeCount(count)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-[#2563eb] bg-[#2563eb] text-white shadow-sm'
                    : 'border-slate-200 bg-[#f8fafc] text-[#0f172a] hover:border-slate-300'
                }`}
              >
                {count} {count === 1 ? 'Strike' : 'Strikes'}
              </button>
            );
          })}
        </div>
      </div>

      {/* C. Live Equal-Capital Allocation Preview */}
      {preview && (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-[#f8fafc] p-4 text-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-bold text-[#0f172a]">Live Allocation Preview — {preview.patternLabel}</span>
              <div className="text-[11px] text-slate-600">
                Equal Intended Capital Per Option:{' '}
                <strong className="font-mono text-[#0f172a]">
                  {preview.intendedCapitalPerOption
                    ? `₹${Number(preview.intendedCapitalPerOption).toLocaleString('en-IN')}`
                    : '—'}
                </strong>{' '}
                ({preview.intendedSharePct}% each)
              </div>
            </div>
            {preview.totalExecutableCapital && (
              <div className="text-right font-mono text-[11px]">
                <div>Total Executable: <strong className="text-emerald-600">₹{Number(preview.totalExecutableCapital).toLocaleString('en-IN')}</strong></div>
                <div>Total Unused: <strong className="text-slate-600">₹{Number(preview.totalUnusedCapital ?? 0).toLocaleString('en-IN')}</strong></div>
              </div>
            )}
          </div>

          {preview.warning && (
            <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900">
              {preview.warning}
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-[11px]">
              <thead className="border-b border-slate-200 bg-[#f8fafc] uppercase text-slate-500">
                <tr>
                  <th className="px-2.5 py-2">Position</th>
                  <th className="px-2.5 py-2">Share</th>
                  <th className="px-2.5 py-2">Intended Capital</th>
                  <th className="px-2.5 py-2">Contract</th>
                  <th className="px-2.5 py-2">Live LTP</th>
                  <th className="px-2.5 py-2">Est. Lots (Qty)</th>
                  <th className="px-2.5 py-2">Executable Cap</th>
                  <th className="px-2.5 py-2">Unused</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[#0f172a]">
                {preview.rows.map((row) => (
                  <tr key={row.roleLabel}>
                    <td className="px-2.5 py-2 font-sans font-semibold">{row.roleLabel}</td>
                    <td className="px-2.5 py-2">{row.sharePct}%</td>
                    <td className="px-2.5 py-2">
                      {row.intendedCapital ? `₹${Number(row.intendedCapital).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="px-2.5 py-2">{row.tradingSymbol ?? '—'}</td>
                    <td className="px-2.5 py-2">{row.livePremium ? `₹${row.livePremium}` : '—'}</td>
                    <td className="px-2.5 py-2">
                      {row.executableLots !== null ? `${row.executableLots} (${row.executableQuantity})` : '—'}
                    </td>
                    <td className="px-2.5 py-2 text-emerald-600">
                      {row.actualExecutableCapital ? `₹${Number(row.actualExecutableCapital).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="px-2.5 py-2 text-slate-500">
                      {row.unusedCapital ? `₹${Number(row.unusedCapital).toLocaleString('en-IN')}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* D. Save Button */}
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="flex items-center gap-2 rounded-xl bg-[#090d16] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Multi-Strike Settings'}
        </button>
      </div>
    </div>
  );
}
