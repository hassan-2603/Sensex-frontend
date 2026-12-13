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
    <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-6 text-black">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-black" />
          <div>
            <h2 className="text-base font-bold text-black">Multi-Strike Capital Distribution</h2>
            <p className="text-xs text-neutral-700">
              Equally divides available trade capital across 1, 2, 3, 5, 7, 9, or 11 consecutive ATM/OTM/ITM SENSEX options in the signal direction.
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-black">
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
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-white px-3.5 py-2.5 text-xs">
          <div>
            <span className="font-semibold text-black">Saved Configuration:</span>{' '}
            <span className="font-mono text-black">
              {saved.enabled ? `ACTIVE — ${saved.strikeCount} Strike(s) @ ${saved.capitalPercentage}%` : 'DISABLED (Standard 1-Strike ATM)'}
            </span>
          </div>
          {saved.confirmedAt && (
            <span className="text-[11px] text-neutral-600">
              Saved {new Date(saved.confirmedAt).toLocaleString()}
            </span>
          )}
        </div>
      )}

      {error && <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
      {message && <div className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-700">{message}</div>}

      {/* A. Capital Allocation Controls */}
      <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
        <div>
          <label className="mb-1 block font-medium text-black">Capital Used Per Trade (%)</label>
          <input
            type="number"
            min={1}
            max={100}
            step={0.5}
            value={capitalPercentage}
            onChange={(e) => setCapitalPercentage(Number(e.target.value))}
            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-black"
          />
        </div>

        <div className="rounded-lg border border-sky-200 bg-white p-3">
          <div className="text-[11px] text-neutral-600">Live Zebu Account Balance</div>
          <div className="mt-1 font-mono text-sm font-bold text-black">
            {preview?.accountBalance ? `₹${Number(preview.accountBalance).toLocaleString('en-IN')}` : '— (Connect Zebu)'}
          </div>
        </div>

        <div className="rounded-lg border border-sky-200 bg-white p-3">
          <div className="text-[11px] text-neutral-600">Calculated Available Trade Capital ({capitalPercentage}%)</div>
          <div className="mt-1 font-mono text-sm font-bold text-emerald-700">
            {preview?.availableTradeCapital ? `₹${Number(preview.availableTradeCapital).toLocaleString('en-IN')}` : '—'}
          </div>
        </div>
      </div>

      {/* B. Number of Strikes Selector */}
      <div className="mt-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-black">Number of Strikes</span>
          <div className="flex items-center gap-1 rounded-md border border-neutral-300 bg-white p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setDirection('CE')}
              className={`rounded px-2.5 py-0.5 font-semibold ${direction === 'CE' ? 'bg-black text-white' : 'text-black'}`}
            >
              Preview CE
            </button>
            <button
              type="button"
              onClick={() => setDirection('PE')}
              className={`rounded px-2.5 py-0.5 font-semibold ${direction === 'PE' ? 'bg-black text-white' : 'text-black'}`}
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
                className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-black bg-black text-white'
                    : 'border-sky-200 bg-white text-black hover:border-neutral-400'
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
        <div className="mt-5 rounded-xl border border-sky-200 bg-white p-4 text-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-bold text-black">Live Allocation Preview — {preview.patternLabel}</span>
              <div className="text-[11px] text-neutral-700">
                Equal Intended Capital Per Option:{' '}
                <strong className="font-mono text-black">
                  {preview.intendedCapitalPerOption
                    ? `₹${Number(preview.intendedCapitalPerOption).toLocaleString('en-IN')}`
                    : '—'}
                </strong>{' '}
                ({preview.intendedSharePct}% each)
              </div>
            </div>
            {preview.totalExecutableCapital && (
              <div className="text-right font-mono text-[11px]">
                <div>Total Executable: <strong className="text-emerald-700">₹{Number(preview.totalExecutableCapital).toLocaleString('en-IN')}</strong></div>
                <div>Total Unused: <strong className="text-neutral-700">₹{Number(preview.totalUnusedCapital ?? 0).toLocaleString('en-IN')}</strong></div>
              </div>
            )}
          </div>

          {preview.warning && (
            <div className="mb-3 rounded-lg border border-neutral-300 bg-[#f0f9ff] p-2.5 text-[11px] text-black">
              {preview.warning}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="border-b border-sky-200 bg-[#f0f9ff] uppercase text-neutral-700">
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
              <tbody className="divide-y divide-sky-100 font-mono text-black">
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
                    <td className="px-2.5 py-2 text-emerald-700">
                      {row.actualExecutableCapital ? `₹${Number(row.actualExecutableCapital).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="px-2.5 py-2 text-neutral-600">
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
          className="flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Multi-Strike Settings'}
        </button>
      </div>
    </div>
  );
}
