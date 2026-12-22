import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, KeyRound, LogOut, Power, RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { ZebuStatus } from '../types/trading';

interface ZebuAccountPageProps {
  status: ZebuStatus | null;
  onStatusChange: (status: ZebuStatus) => void;
}

const SLOTS = [1, 2, 3, 4] as const;

export function ZebuAccountPage({ status, onStatusChange }: ZebuAccountPageProps) {
  const [selectedSlot, setSelectedSlot] = useState<1 | 2 | 3 | 4>(1);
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

  const accountsList: ZebuStatus[] = SLOTS.map((slot) => {
    const found = status?.accounts?.find((a) => a.accountSlot === slot);
    if (found) return found;
    if (slot === 1 && status) {
      return { ...status, accountSlot: 1, accountLabel: status.accountLabel ?? 'Account 1', executionEnabled: status.executionEnabled ?? true };
    }
    return {
      accountSlot: slot,
      accountLabel: `Account ${slot}`,
      executionEnabled: true,
      connectionStatus: 'DISCONNECTED',
      hasStoredCredentials: false,
      clientIdMasked: null,
      accountId: null,
      brokerName: null,
      enabledExchanges: [],
      availableProductTypes: [],
      availableMargin: null,
      totpMode: null,
      authenticatedAt: null,
      lastVerifiedAt: null,
      bfoEnabled: false,
      bseEnabled: false,
    };
  });

  const activeAccount = accountsList[selectedSlot - 1];
  const connectedCount = status?.connectedCount ?? accountsList.filter((a) => a.connectionStatus === 'CONNECTED').length;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const captured = params.get('zebu_code') ?? params.get('code');
    const slotParam = Number(params.get('zebu_slot'));
    if (slotParam >= 1 && slotParam <= 4) {
      setSelectedSlot(slotParam as 1 | 2 | 3 | 4);
    }
    if (captured) {
      const targetSlot = slotParam >= 1 && slotParam <= 4 ? slotParam : selectedSlot;
      setAuthTab('OAUTH');
      setAuthCode(captured);
      setSuccess(
        `Authorization code captured from Zebu MYNT for Account ${targetSlot}! Enter Client ID & API Secret and click Complete OAuth Connection.`
      );
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const handleSelectSlot = (slot: 1 | 2 | 3 | 4) => {
    setSelectedSlot(slot);
    setError(null);
    setSuccess(null);
    setOauthUserId('');
    setOauthClientId('');
    setOauthSecret('');
    setAuthCode('');
    setClientId('');
    setPassword('');
    setApiKey('');
    setVendorCode('');
    setTotpSecret('');
    setTotpCode('');
  };

  const handleOAuthConnect = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const effectiveOAuthClientId = oauthClientId.trim() || `${oauthUserId.trim().toUpperCase()}_U`;
      const updated = await api.connectZebuOAuth({
        accountSlot: selectedSlot,
        clientId: oauthUserId.trim().toUpperCase(),
        oauthClientId: effectiveOAuthClientId,
        apiSecret: oauthSecret.trim(),
        authCode: authCode.trim(),
      });
      onStatusChange(updated);
      setOauthSecret('');
      setAuthCode('');
      setSuccess(`Account ${selectedSlot} Zebu MYNT OAuth 2.0 connected and verified.`);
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
    const url = `https://go.mynt.in/OAuthlogin/authorize/oauth?client_id=${encodeURIComponent(cid)}&state=slot_${selectedSlot}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleConnect = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const updated = await api.connectZebu({
        accountSlot: selectedSlot,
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
      setSuccess(`Account ${selectedSlot} Zebu MYNT account authenticated and verified.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async (slot: 1 | 2 | 3 | 4 = selectedSlot) => {
    setLoading(true);
    setError(null);
    try {
      const updated = await api.disconnectZebu(slot);
      onStatusChange(updated);
      setSuccess(`Account ${slot} disconnected from Zebu MYNT.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Disconnect failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshMargin = async (slot?: 1 | 2 | 3 | 4) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.refreshMargin(slot);
      onStatusChange(res.status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh margin');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleExecution = async (slot: 1 | 2 | 3 | 4, currentEnabled: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const updated = await api.toggleZebuAccount(slot, !currentEnabled);
      onStatusChange(updated);
      setSuccess(`Account ${slot} parallel execution ${!currentEnabled ? 'enabled' : 'paused'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update account state');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Parallel Zebu Account Slots Selector */}
      <div className="surface-card p-5 text-[#0f172a]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">
              Parallel Execution Fleet
            </div>
            <h2 className="text-sm font-bold text-[#0f172a]">
              Four Zebu MYNT Accounts ({connectedCount}/4 Connected)
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {status?.totalAvailableMargin && (
              <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-mono text-xs font-bold text-emerald-700">
                Combined Margin: ₹{Number(status.totalAvailableMargin).toLocaleString('en-IN')}
              </span>
            )}
            <button
              type="button"
              onClick={() => handleRefreshMargin()}
              disabled={loading || connectedCount === 0}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-[#f8fafc] px-3 py-1.5 text-xs font-semibold text-[#0f172a] hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh All Margins
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {accountsList.map((acc) => {
            const slot = (acc.accountSlot ?? 1) as 1 | 2 | 3 | 4;
            const isSelected = slot === selectedSlot;
            const isConnected = acc.connectionStatus === 'CONNECTED';
            const isEnabled = acc.executionEnabled !== false;

            return (
              <div
                key={slot}
                onClick={() => handleSelectSlot(slot)}
                className={`cursor-pointer rounded-xl border p-3.5 transition ${
                  isSelected
                    ? 'border-[#2563eb] bg-blue-50/40 ring-1 ring-[#2563eb]/30'
                    : 'border-slate-200 bg-[#f8fafc] hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0f172a]">Account {slot}</span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      isConnected
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-red-200 bg-red-50 text-red-700'
                    }`}
                  >
                    {isConnected ? 'CONNECTED' : 'OFFLINE'}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="font-mono font-semibold text-slate-600">{acc.clientIdMasked ?? 'Not Configured'}</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {acc.availableMargin ? `₹${Number(acc.availableMargin).toLocaleString('en-IN')}` : '—'}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2">
                  <span className="text-[10px] font-medium text-slate-500">
                    {isSelected ? 'Editing Below' : 'Click to Configure'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleToggleExecution(slot, isEnabled);
                    }}
                    disabled={loading}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold transition ${
                      isEnabled
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                    }`}
                  >
                    <Power className="h-2.5 w-2.5" />
                    {isEnabled ? 'Auto Enabled' : 'Paused'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card p-6 text-[#0f172a] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563eb]">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                  Broker Integration — Account {selectedSlot}
                </div>
                <h2 className="text-base font-bold tracking-tight text-[#0f172a]">
                  Zebu MYNT Connection (Account {selectedSlot})
                </h2>
                <p className="text-xs text-slate-500">
                  Each account authenticates with its own encrypted credentials &amp; session token on your server.
                </p>
              </div>
            </div>

            <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs">
              <button
                type="button"
                onClick={() => setAuthTab('OAUTH')}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  authTab === 'OAUTH' ? 'bg-[#090d16] text-white shadow-sm' : 'text-slate-600 hover:text-[#0f172a]'
                }`}
              >
                OAuth 2.0 (go.mynt.in)
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('QUICKAUTH')}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  authTab === 'QUICKAUTH' ? 'bg-[#090d16] text-white shadow-sm' : 'text-slate-600 hover:text-[#0f172a]'
                }`}
              >
                Legacy QuickAuth
              </button>
            </div>
          </div>

          {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
          {success && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">{success}</div>}

          {authTab === 'OAUTH' ? (
            <form onSubmit={handleOAuthConnect} className="mt-5 space-y-4 text-xs">
              <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5 text-[11px] text-[#0f172a]">
                <div className="font-bold">Zebu MYNT OAuth 2.0 Setup — Account {selectedSlot} (go.mynt.in):</div>
                <div className="mt-1 text-slate-600">
                  1. In <strong>go.mynt.in → API Key</strong> for Account {selectedSlot}, set Redirect URL to:{' '}
                  <code className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[#0f172a]">https://ssx-api.arthnetra.in/api/zebu/oauth/callback</code>
                </div>
                <div className="mt-0.5 text-slate-600">2. Enter Client ID for Account {selectedSlot} and click <strong>Open Zebu MYNT Login</strong> to capture its one-time auth code.</div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Client ID (e.g. Z56004)</label>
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
                    className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 font-mono font-semibold text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">OAuth Client ID / App ID</label>
                  <input
                    required
                    value={oauthClientId}
                    onChange={(e) => setOauthClientId(e.target.value)}
                    placeholder="Z56004_U"
                    autoComplete="off"
                    className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 font-mono font-semibold text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={openZebuOAuthLogin}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2563eb] bg-blue-50 px-4 py-2 font-semibold text-[#2563eb] hover:bg-blue-100"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Step 1: Open Zebu MYNT Login (Acc {selectedSlot})
                </button>
                <span className="text-[11px] text-slate-500">Logs into go.mynt.in and redirects back with your code</span>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">API Secret Code (64-char key from go.mynt.in)</label>
                <input
                  required
                  type="password"
                  value={oauthSecret}
                  onChange={(e) => setOauthSecret(e.target.value)}
                  placeholder="Paste your 64-character Secret Code from go.mynt.in"
                  autoComplete="off"
                  className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 font-mono text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Authorization Code (auto-filled after redirect, or paste manually)</label>
                <input
                  required
                  value={authCode}
                  onChange={(e) => setAuthCode(e.target.value)}
                  placeholder="Paste ?code=... value from redirect URL"
                  autoComplete="off"
                  className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 font-mono text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-[#090d16] px-5 py-2.5 font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-50"
                >
                  {loading ? 'Exchanging Token...' : `Step 2: Connect Account ${selectedSlot} (OAuth)`}
                </button>
                {activeAccount.connectionStatus === 'CONNECTED' && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void handleDisconnect(selectedSlot)}
                    className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 font-semibold text-red-700 hover:bg-red-100"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Disconnect Acc {selectedSlot}
                  </button>
                )}
              </div>
            </form>
          ) : (
            <form onSubmit={handleConnect} className="mt-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Client ID / Client Code</label>
                  <input
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    placeholder="e.g. Z56004"
                    autoComplete="off"
                    className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Vendor Code (vc)</label>
                  <input
                    required
                    value={vendorCode}
                    onChange={(e) => setVendorCode(e.target.value)}
                    placeholder="e.g. Z56004_U"
                    autoComplete="off"
                    className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Trading Password</label>
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">Base API Key / App Key</label>
                  <input
                    required
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter Zebu MYNT API Key"
                    autoComplete="off"
                    className="w-full rounded-xl border border-slate-200 bg-[#f1f5f9] px-3.5 py-2.5 text-[#0f172a] focus:border-[#2563eb] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-semibold text-[#0f172a]">TOTP Authentication Method</span>
                  <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-0.5">
                    <button
                      type="button"
                      onClick={() => setTotpMode('SECRET')}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                        totpMode === 'SECRET' ? 'bg-[#090d16] text-white' : 'text-slate-600'
                      }`}
                    >
                      TOTP Secret
                    </button>
                    <button
                      type="button"
                      onClick={() => setTotpMode('MANUAL_OTP')}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                        totpMode === 'MANUAL_OTP' ? 'bg-[#090d16] text-white' : 'text-slate-600'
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
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
                  />
                ) : (
                  <input
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    maxLength={6}
                    placeholder="6-digit TOTP from authenticator app"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
                  />
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-[#090d16] px-5 py-2.5 font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-50"
                >
                  {loading ? 'Authenticating...' : `Connect & Verify Account ${selectedSlot}`}
                </button>
                {activeAccount.connectionStatus === 'CONNECTED' && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void handleDisconnect(selectedSlot)}
                    className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 font-semibold text-red-700 hover:bg-red-100"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Disconnect Acc {selectedSlot}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        <div className="surface-card p-6 text-[#0f172a] lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-bold text-[#0f172a]">Account {selectedSlot} Verified Profile</h3>
            </div>
            {activeAccount.connectionStatus === 'CONNECTED' && (
              <button
                onClick={() => void handleRefreshMargin(selectedSlot)}
                disabled={loading}
                className="flex items-center gap-1 rounded-xl border border-slate-200 bg-[#f8fafc] px-2.5 py-1.5 text-[11px] font-semibold text-[#0f172a] hover:bg-slate-100"
              >
                <RefreshCw className="h-3 w-3" />
                Refresh Margin
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Account Slot</span>
              <span className="font-mono font-bold text-[#0f172a]">Account {selectedSlot}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Parallel Auto Execution</span>
              <span className={`font-bold ${activeAccount.executionEnabled !== false ? 'text-emerald-600' : 'text-amber-600'}`}>
                {activeAccount.executionEnabled !== false ? 'ENABLED' : 'PAUSED'}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Zebu Connection</span>
              <span className={`font-bold ${activeAccount.connectionStatus === 'CONNECTED' ? 'text-emerald-600' : 'text-red-600'}`}>
                {activeAccount.connectionStatus ?? 'DISCONNECTED'}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Client ID (Masked)</span>
              <span className="font-mono text-[#0f172a]">{activeAccount.clientIdMasked ?? '—'}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Account ID (Masked)</span>
              <span className="font-mono text-[#0f172a]">{activeAccount.accountId ?? '—'}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Broker Name</span>
              <span className="text-[#0f172a]">{activeAccount.brokerName ?? '—'}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Enabled Exchanges</span>
              <span className="font-mono text-[#0f172a]">
                {activeAccount.enabledExchanges.length ? activeAccount.enabledExchanges.join(', ') : '—'}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">BFO (BSE F&amp;O) Enabled</span>
              <span className={activeAccount.bfoEnabled ? 'font-semibold text-emerald-600' : 'text-slate-600'}>
                {activeAccount.bfoEnabled ? 'YES (Verified)' : 'NOT VERIFIED'}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Available Margin</span>
              <span className="font-mono font-bold text-emerald-600">
                {activeAccount.availableMargin ? `₹${Number(activeAccount.availableMargin).toLocaleString('en-IN')}` : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Last Verified</span>
              <span className="font-mono text-[#0f172a]">
                {activeAccount.lastVerifiedAt ? new Date(activeAccount.lastVerifiedAt).toLocaleString() : '—'}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-200 bg-[#f8fafc] p-3 text-[11px] text-slate-600">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563eb]" />
            <span>
              Ensure your server&apos;s static IPv4 (<strong>13.140.252.61</strong>) is registered in your Zebu MYNT API settings for every connected account.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
