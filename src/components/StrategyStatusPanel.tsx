import { AlertTriangle, CheckCircle2, OctagonAlert, PauseCircle, PlayCircle, RefreshCw } from 'lucide-react';
import { StrategySnapshot } from '../types/trading';

interface StrategyStatusPanelProps {
  strategy: StrategySnapshot | null;
  onStart: () => void;
  onStopEntries: () => void;
  onEmergencyStop: () => void;
  onReconcile: () => void;
  onApproveSignal: (signalId: string) => void;
  busy: boolean;
}

export function StrategyStatusPanel({
  strategy,
  onStart,
  onStopEntries,
  onEmergencyStop,
  onReconcile,
  onApproveSignal,
  busy,
}: StrategyStatusPanelProps) {
  return (
    <div className="surface-card p-6 text-[#0f172a]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Execution Guard</div>
          <h3 className="mt-0.5 text-base font-bold tracking-tight text-[#0f172a]">Strategy Control &amp; Safety</h3>
        </div>
        <span className="rounded-lg border border-slate-200 bg-[#f8fafc] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0f172a]">
          {strategy?.status ?? 'LOADING'}
        </span>
      </div>

      {strategy?.reconciliationRequired && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <div className="font-semibold">RECONCILIATION REQUIRED — New Entries Frozen</div>
            <div className="mt-0.5">{strategy.reconciliationMessage}</div>
          </div>
        </div>
      )}

      {strategy?.pendingManualSignal && (
        <div className="mt-3 rounded-xl border border-[#2563eb] bg-blue-50/40 p-3.5 text-xs text-[#0f172a]">
          <div className="font-bold">
            LIVE MANUAL APPROVAL REQUIRED — {strategy.pendingManualSignal.signalType} Signal Detected
          </div>
          <div className="mt-1 text-slate-600">
            Contract: {strategy.pendingManualSignal.tradingSymbol ?? `ATM ${strategy.pendingManualSignal.atmStrike}`} | Synthetic Close:{' '}
            {strategy.pendingManualSignal.candleCloseSynthetic}
          </div>
          <button
            disabled={busy}
            onClick={() => onApproveSignal(strategy.pendingManualSignal!.id)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Approve &amp; Submit Live Order
          </button>
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
        <button
          disabled={busy}
          onClick={onStart}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
        >
          <PlayCircle className="h-4 w-4" />
          Enable Entries
        </button>

        <button
          disabled={busy}
          onClick={onStopEntries}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-3 font-semibold text-[#0f172a] hover:bg-slate-100 disabled:opacity-50"
        >
          <PauseCircle className="h-4 w-4 text-slate-600" />
          Disable New Entries
        </button>

        <button
          disabled={busy}
          onClick={onReconcile}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-3 font-semibold text-[#0f172a] hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw className="h-3.5 w-3.5 text-slate-600" />
          Reconcile Broker
        </button>

        <button
          disabled={busy}
          onClick={onEmergencyStop}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-3 font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
        >
          <OctagonAlert className="h-4 w-4" />
          EMERGENCY STOP
        </button>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
        Emergency STOP halts all new entries immediately without cancelling protective SL monitoring on an open position. Use Close Position to exit an open contract.
      </p>
    </div>
  );
}
