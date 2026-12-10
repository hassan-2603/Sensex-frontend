import { FormEvent, useState } from 'react';
import { CheckCircle2, KeyRound, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { ZebuStatus } from '../types/trading';

interface ZebuAccountPageProps {
  status: ZebuStatus | null;
  onStatusChange: (status: ZebuStatus) => void;
}

export function ZebuAccountPage({ status, onStatusChange }: ZebuAccountPageProps) {
  const [clientId, setClientId] = useState('');
  const [password, setPassword] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [vendorCode, setVendorCode] = useState('');
  const [totpMode, setTotpMode] = useState<'SECRET' | 'MANUAL_OTP'>('SECRET');
  const [totpSecret, setTotpSecret] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleConnect = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const updated = await api.connectZebu({
        clientId,
        password,
        apiKey,
        vendorCode,
        totpMode,
        ...(totpMode === 'SECRET' ? { totpSecret } : { totpCode }),
      });
      onStatusChange(updated);
      setPassword('');
      setApiKey('');
      setTotpSecret('');
      setTotpCode('');
      setSuccess('Zebu MYNT account authenticated and verified. Credentials encrypted at rest on server.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);
    setError(null);
    try {
      const updated = await api.disconnectZebu();
      onStatusChange(updated);
      setSuccess('Disconnected from Zebu MYNT.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Disconnect failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshMargin = async () => {
    setLoading(true);
    try {
      const res = await api.refreshMargin();
      onStatusChange(res.status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh margin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-7">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-blue-400" />
          <div>
            <h2 className="text-base font-semibold text-slate-100">Zebu MYNT API Authentication (Noren QuickAuth)</h2>
            <p className="text-xs text-slate-400">
              Credentials are transmitted over HTTPS to your backend, hashed via SHA-256 for QuickAuth, and encrypted at rest using AES-256-GCM. Never stored in browser storage.
            </p>
          </div>
        </div>

        {error && <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">{error}</div>}
        {success && <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">{success}</div>}

        <form onSubmit={handleConnect} className="mt-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-slate-300">Client ID / Client Code</label>
              <input
                required
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="e.g. Z56004"
                autoComplete="off"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-300">Vendor Code (vc)</label>
              <input
                required
                value={vendorCode}
                onChange={(e) => setVendorCode(e.target.value)}
                placeholder="e.g. Z56004_U"
                autoComplete="off"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-300">Trading Password</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-300">Base API Key / App Key</label>
              <input
                required
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter Zebu MYNT API Key"
                autoComplete="off"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-medium text-slate-200">TOTP Authentication Method</span>
              <div className="flex gap-1 rounded-md border border-slate-700 bg-slate-900 p-0.5">
                <button
                  type="button"
                  onClick={() => setTotpMode('SECRET')}
                  className={`rounded px-2.5 py-1 text-[11px] font-medium ${
                    totpMode === 'SECRET' ? 'bg-blue-600 text-white' : 'text-slate-400'
                  }`}
                >
                  TOTP Secret (Auto-Reauth)
                </button>
                <button
                  type="button"
                  onClick={() => setTotpMode('MANUAL_OTP')}
                  className={`rounded px-2.5 py-1 text-[11px] font-medium ${
                    totpMode === 'MANUAL_OTP' ? 'bg-blue-600 text-white' : 'text-slate-400'
                  }`}
                >
                  6-Digit Current TOTP
                </button>
              </div>
            </div>

            {totpMode === 'SECRET' ? (
              <div>
                <input
                  required
                  type="password"
                  value={totpSecret}
                  onChange={(e) => setTotpSecret(e.target.value)}
                  placeholder="Enter Base32 TOTP Secret Key (NOT the 6-digit code)"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-blue-500 focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-slate-400">
                  RFC 6238 compliant TOTP generator runs strictly on the backend, enabling safe unattended session recovery after server restarts.
                </p>
              </div>
            ) : (
              <div>
                <input
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  maxLength={6}
                  placeholder="6-digit TOTP from authenticator app"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Connect & Verify Zebu Account'}
            </button>
            {status?.connectionStatus === 'CONNECTED' && (
              <button
                type="button"
                disabled={loading}
                onClick={handleDisconnect}
                className="flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                <LogOut className="h-3.5 w-3.5" />
                Disconnect
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-100">Verified Account Profile</h3>
          </div>
          {status?.connectionStatus === 'CONNECTED' && (
            <button
              onClick={handleRefreshMargin}
              disabled={loading}
              className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-slate-700"
            >
              <RefreshCw className="h-3 w-3" />
              Refresh Margin
            </button>
          )}
        </div>

        <div className="mt-4 space-y-2.5 text-xs">
          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">Zebu Connection</span>
            <span
              className={`font-semibold ${
                status?.connectionStatus === 'CONNECTED' ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {status?.connectionStatus ?? 'DISCONNECTED'}
            </span>
          </div>
          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">Client ID (Masked)</span>
            <span className="font-mono text-slate-100">{status?.clientIdMasked ?? '—'}</span>
          </div>
          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">Account ID (Masked)</span>
            <span className="font-mono text-slate-100">{status?.accountId ?? '—'}</span>
          </div>
          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">Broker Name</span>
            <span className="text-slate-100">{status?.brokerName ?? '—'}</span>
          </div>
          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">Enabled Exchanges</span>
            <span className="font-mono text-slate-100">
              {status?.enabledExchanges.length ? status.enabledExchanges.join(', ') : '—'}
            </span>
          </div>
          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">BFO (BSE F&O) Enabled</span>
            <span className={status?.bfoEnabled ? 'text-emerald-400' : 'text-amber-300'}>
              {status?.bfoEnabled ? 'YES (Verified)' : 'NOT VERIFIED'}
            </span>
          </div>
          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">Available Products</span>
            <span className="font-mono text-slate-100">
              {status?.availableProductTypes.length ? status.availableProductTypes.join(', ') : '—'}
            </span>
          </div>
          <div className="flex justify-between border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">Available Margin</span>
            <span className="font-mono font-semibold text-emerald-300">
              {status?.availableMargin ? `₹${Number(status.availableMargin).toLocaleString('en-IN')}` : '—'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Last Verified</span>
            <span className="font-mono text-slate-300">
              {status?.lastVerifiedAt ? new Date(status.lastVerifiedAt).toLocaleString() : '—'}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-[11px] text-slate-400">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
          <span>
            Note: Zebu MYNT enforces static IP whitelisting on API accounts. Ensure your server&apos;s outbound static IPv4 is registered in your MYNT profile settings.
          </span>
        </div>
      </div>
    </div>
  );
}
