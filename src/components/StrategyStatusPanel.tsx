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
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-100">Strategy Control & Safety</h3>
        <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-300">
          {strategy?.status ?? 'LOADING'}
        </span>
      </div>

      {strategy?.reconciliationRequired && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div>
            <div className="font-semibold">RECONCILIATION REQUIRED — New Entries Frozen</div>
            <div className="mt-0.5 text-rose-300">{strategy.reconciliationMessage}</div>
          </div>
        </div>
      )}

      {strategy?.pendingManualSignal && (
        <div className="mt-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs">
          <div className="font-semibold text-amber-200">
            LIVE MANUAL APPROVAL REQUIRED — {strategy.pendingManualSignal.signalType} Signal Detected
          </div>
          <div className="mt-1 text-amber-300">
            Contract: {strategy.pendingManualSignal.tradingSymbol ?? `ATM ${strategy.pendingManualSignal.atmStrike}`} | Synthetic Close:{' '}
            {strategy.pendingManualSignal.candleCloseSynthetic}
          </div>
          <button
            disabled={busy}
            onClick={() => onApproveSignal(strategy.pendingManualSignal!.id)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Approve & Submit Live Order
          </button>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <button
          disabled={busy}
          onClick={onStart}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-600/20 px-3 py-2 font-semibold text-emerald-300 hover:bg-emerald-600/30 disabled:opacity-50"
        >
          <PlayCircle className="h-4 w-4" />
          Enable Entries
        </button>

        <button
          disabled={busy}
          onClick={onStopEntries}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-600/20 px-3 py-2 font-semibold text-amber-300 hover:bg-amber-600/30 disabled:opacity-50"
        >
          <PauseCircle className="h-4 w-4" />
          Disable New Entries
        </button>

        <button
          disabled={busy}
          onClick={onReconcile}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reconcile Broker
        </button>

        <button
          disabled={busy}
          onClick={onEmergencyStop}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-rose-500 bg-rose-600 px-3 py-2 font-bold text-white hover:bg-rose-500 disabled:opacity-50"
        >
          <OctagonAlert className="h-4 w-4" />
          EMERGENCY STOP
        </button>
      </div>

      <p className="mt-3 text-[11px] text-slate-400">
        Emergency STOP halts all new entries immediately without cancelling protective SL monitoring on an open position. Use the separate Close Position action to exit an open broker contract.
      </p>
    </div>
  );
}
