import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, KeyRound, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { ZebuStatus } from '../types/trading';

interface ZebuAccountPageProps {
  status: ZebuStatus | null;
  onStatusChange: (status: ZebuStatus) => void;
}

export function ZebuAccountPage({ status, onStatusChange }: ZebuAccountPageProps) {
  const [authTab, setAuthTab] = useState<'OAUTH' | 'QUICKAUTH'>('OAUTH');

  const [oauthUserId, setOauthUserId] = useState('');
  const [oauthClientId, setOauthClientId] = useState('');
  const [oauthSecret, setOauthSecret] = useState('');
  const [authCode, setAuthCode] = useState('');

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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const captured = params.get('zebu_code') ?? params.get('code');
    if (captured) {
      setAuthTab('OAUTH');
      setAuthCode(captured);
      setSuccess('Authorization code captured from Zebu MYNT! Enter your Client ID & API Secret and click Complete OAuth Connection.');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const handleOAuthConnect = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const effectiveOAuthClientId = oauthClientId.trim() || `${oauthUserId.trim().toUpperCase()}_U`;
      const updated = await api.connectZebuOAuth({
        clientId: oauthUserId.trim().toUpperCase(),
        oauthClientId: effectiveOAuthClientId,
        apiSecret: oauthSecret.trim(),
        authCode: authCode.trim(),
      });
      onStatusChange(updated);
      setOauthSecret('');
      setAuthCode('');
      setSuccess('Zebu MYNT OAuth 2.0 connected and verified.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OAuth authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const openZebuOAuthLogin = () => {
    const cid = oauthClientId.trim() || (oauthUserId.trim() ? `${oauthUserId.trim().toUpperCase()}_U` : '');
    if (!cid) {
      setError('Enter your Client ID (e.g. Z56004) or OAuth Client ID (e.g. Z56004_U) first.');
      return;
    }
    setError(null);
    const url = `https://go.mynt.in/OAuthlogin/authorize/oauth?client_id=${encodeURIComponent(cid)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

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
      setSuccess('Zebu MYNT account authenticated and verified.');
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
      <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-6 text-black lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-black" />
            <div>
              <h2 className="text-base font-bold text-black">Zebu MYNT Account Connection</h2>
              <p className="text-xs text-neutral-700">
                Tokens and secrets are encrypted at rest on your server with AES-256-GCM. Never stored in browser storage.
              </p>
            </div>
          </div>

          <div className="flex gap-1 rounded-lg border border-neutral-300 bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => setAuthTab('OAUTH')}
              className={`rounded-md px-3 py-1 font-medium transition ${
                authTab === 'OAUTH' ? 'bg-black text-white' : 'text-black hover:bg-neutral-100'
              }`}
            >
              OAuth 2.0 (go.mynt.in)
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('QUICKAUTH')}
              className={`rounded-md px-3 py-1 font-medium transition ${
                authTab === 'QUICKAUTH' ? 'bg-black text-white' : 'text-black hover:bg-neutral-100'
              }`}
            >
              Legacy QuickAuth
            </button>
          </div>
        </div>

        {error && <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
        {success && <div className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-700">{success}</div>}

        {authTab === 'OAUTH' ? (
          <form onSubmit={handleOAuthConnect} className="mt-5 space-y-4 text-xs">
            <div className="rounded-lg border border-sky-200 bg-white p-3 text-[11px] text-black">
              <div className="font-semibold">Zebu MYNT OAuth 2.0 Setup (go.mynt.in):</div>
              <div className="mt-1">
                1. In <strong>go.mynt.in → API Key</strong>, set Redirect URL to:{' '}
                <code className="rounded border border-neutral-300 bg-[#f0f9ff] px-1.5 py-0.5 text-black">https://ssx-api.arthnetra.in/api/zebu/oauth/callback</code>
              </div>
              <div className="mt-0.5">2. Enter your Client ID below and click <strong>Open Zebu MYNT Login</strong> to get your one-time auth code.</div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-black">Client ID (e.g. Z56004)</label>
                <input
                  required
                  value={oauthUserId}
                  onChange={(e) => {
                    const v = e.target.value.toUpperCase();
                    setOauthUserId(v);
                    if (!oauthClientId || oauthClientId === `${oauthUserId}_U`) {
                      setOauthClientId(v ? `${v}_U` : '');
                    }
                  }}
                  placeholder="Z56004"
                  autoComplete="off"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-black focus:border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-black">OAuth Client ID / App ID</label>
                <input
                  required
                  value={oauthClientId}
                  onChange={(e) => setOauthClientId(e.target.value)}
                  placeholder="Z56004_U"
                  autoComplete="off"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-black focus:border-black focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openZebuOAuthLogin}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black bg-white px-4 py-2 font-semibold text-black hover:bg-neutral-100"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Step 1: Open Zebu MYNT Login
              </button>
              <span className="text-[11px] text-neutral-700">Logs into go.mynt.in and redirects back with your code</span>
            </div>

            <div>
              <label className="mb-1 block font-medium text-black">API Secret Code (64-char key from go.mynt.in)</label>
              <input
                required
                type="password"
                value={oauthSecret}
                onChange={(e) => setOauthSecret(e.target.value)}
                placeholder="Paste your 64-character Secret Code from go.mynt.in"
                autoComplete="off"
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-black focus:border-black focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-black">Authorization Code (auto-filled after redirect, or paste manually)</label>
              <input
                required
                value={authCode}
                onChange={(e) => setAuthCode(e.target.value)}
                placeholder="Paste ?code=... value from redirect URL"
                autoComplete="off"
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-black focus:border-black focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-black px-5 py-2.5 font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
              >
                {loading ? 'Exchanging Token...' : 'Step 2: Complete OAuth Connection'}
              </button>
              {status?.connectionStatus === 'CONNECTED' && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDisconnect}
                  className="flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 font-semibold text-red-700 hover:bg-red-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Disconnect
                </button>
              )}
            </div>
          </form>
        ) : (
          <form onSubmit={handleConnect} className="mt-5 space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-black">Client ID / Client Code</label>
                <input
                  required
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder="e.g. Z56004"
                  autoComplete="off"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-black focus:border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-black">Vendor Code (vc)</label>
                <input
                  required
                  value={vendorCode}
                  onChange={(e) => setVendorCode(e.target.value)}
                  placeholder="e.g. Z56004_U"
                  autoComplete="off"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-black focus:border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-black">Trading Password</label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-black focus:border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-black">Base API Key / App Key</label>
                <input
                  required
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter Zebu MYNT API Key"
                  autoComplete="off"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-black focus:border-black focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium text-black">TOTP Authentication Method</span>
                <div className="flex gap-1 rounded-md border border-neutral-300 bg-[#f0f9ff] p-0.5">
                  <button
                    type="button"
                    onClick={() => setTotpMode('SECRET')}
                    className={`rounded px-2.5 py-1 text-[11px] font-medium ${
                      totpMode === 'SECRET' ? 'bg-black text-white' : 'text-black'
                    }`}
                  >
                    TOTP Secret
                  </button>
                  <button
                    type="button"
                    onClick={() => setTotpMode('MANUAL_OTP')}
                    className={`rounded px-2.5 py-1 text-[11px] font-medium ${
                      totpMode === 'MANUAL_OTP' ? 'bg-black text-white' : 'text-black'
                    }`}
                  >
                    6-Digit TOTP
                  </button>
                </div>
              </div>

              {totpMode === 'SECRET' ? (
                <input
                  required
                  type="password"
                  value={totpSecret}
                  onChange={(e) => setTotpSecret(e.target.value)}
                  placeholder="Enter Base32 TOTP Secret Key (NOT the 6-digit code)"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-black focus:border-black focus:outline-none"
                />
              ) : (
                <input
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  maxLength={6}
                  placeholder="6-digit TOTP from authenticator app"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-black focus:border-black focus:outline-none"
                />
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-black px-5 py-2.5 font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Connect & Verify Zebu Account'}
              </button>
              {status?.connectionStatus === 'CONNECTED' && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDisconnect}
                  className="flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 font-semibold text-red-700 hover:bg-red-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Disconnect
                </button>
              )}
            </div>
          </form>
        )}
      </div>

      <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-6 text-black lg:col-span-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-700" />
            <h3 className="text-sm font-bold text-black">Verified Account Profile</h3>
          </div>
          {status?.connectionStatus === 'CONNECTED' && (
            <button
              onClick={handleRefreshMargin}
              disabled={loading}
              className="flex items-center gap-1 rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-[11px] font-medium text-black hover:bg-neutral-100"
            >
              <RefreshCw className="h-3 w-3" />
              Refresh Margin
            </button>
          )}
        </div>

        <div className="mt-4 space-y-2.5 text-xs">
          <div className="flex justify-between border-b border-sky-200 pb-2">
            <span className="text-neutral-700">Zebu Connection</span>
            <span className={`font-bold ${status?.connectionStatus === 'CONNECTED' ? 'text-emerald-700' : 'text-red-600'}`}>
              {status?.connectionStatus ?? 'DISCONNECTED'}
            </span>
          </div>
          <div className="flex justify-between border-b border-sky-200 pb-2">
            <span className="text-neutral-700">Client ID (Masked)</span>
            <span className="font-mono text-black">{status?.clientIdMasked ?? '—'}</span>
          </div>
          <div className="flex justify-between border-b border-sky-200 pb-2">
            <span className="text-neutral-700">Account ID (Masked)</span>
            <span className="font-mono text-black">{status?.accountId ?? '—'}</span>
          </div>
          <div className="flex justify-between border-b border-sky-200 pb-2">
            <span className="text-neutral-700">Broker Name</span>
            <span className="text-black">{status?.brokerName ?? '—'}</span>
          </div>
          <div className="flex justify-between border-b border-sky-200 pb-2">
            <span className="text-neutral-700">Enabled Exchanges</span>
            <span className="font-mono text-black">
              {status?.enabledExchanges.length ? status.enabledExchanges.join(', ') : '—'}
            </span>
          </div>
          <div className="flex justify-between border-b border-sky-200 pb-2">
            <span className="text-neutral-700">BFO (BSE F&O) Enabled</span>
            <span className={status?.bfoEnabled ? 'font-semibold text-emerald-700' : 'text-neutral-700'}>
              {status?.bfoEnabled ? 'YES (Verified)' : 'NOT VERIFIED'}
            </span>
          </div>
          <div className="flex justify-between border-b border-sky-200 pb-2">
            <span className="text-neutral-700">Available Margin</span>
            <span className="font-mono font-bold text-emerald-700">
              {status?.availableMargin ? `₹${Number(status.availableMargin).toLocaleString('en-IN')}` : '—'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-700">Last Verified</span>
            <span className="font-mono text-black">
              {status?.lastVerifiedAt ? new Date(status.lastVerifiedAt).toLocaleString() : '—'}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-lg border border-sky-200 bg-white p-3 text-[11px] text-neutral-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-black" />
          <span>
            Ensure your server&apos;s static IPv4 (<strong>13.140.252.61</strong>) is registered in your Zebu MYNT API settings.
          </span>
        </div>
      </div>
    </div>
  );
}
