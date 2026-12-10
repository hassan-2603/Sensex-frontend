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
    <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-4 text-black">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-black">Strategy Control & Safety</h3>
        <span className="rounded-md border border-neutral-300 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-black">
          {strategy?.status ?? 'LOADING'}
        </span>
      </div>

      {strategy?.reconciliationRequired && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <div className="font-semibold">RECONCILIATION REQUIRED — New Entries Frozen</div>
            <div className="mt-0.5">{strategy.reconciliationMessage}</div>
          </div>
        </div>
      )}

      {strategy?.pendingManualSignal && (
        <div className="mt-3 rounded-lg border border-neutral-400 bg-white p-3 text-xs text-black">
          <div className="font-semibold">
            LIVE MANUAL APPROVAL REQUIRED — {strategy.pendingManualSignal.signalType} Signal Detected
          </div>
          <div className="mt-1 text-neutral-700">
            Contract: {strategy.pendingManualSignal.tradingSymbol ?? `ATM ${strategy.pendingManualSignal.atmStrike}`} | Synthetic Close:{' '}
            {strategy.pendingManualSignal.candleCloseSynthetic}
          </div>
          <button
            disabled={busy}
            onClick={() => onApproveSignal(strategy.pendingManualSignal!.id)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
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
          className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-700 px-3 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          <PlayCircle className="h-4 w-4" />
          Enable Entries
        </button>

        <button
          disabled={busy}
          onClick={onStopEntries}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-neutral-400 bg-white px-3 py-2 font-semibold text-black hover:bg-neutral-100 disabled:opacity-50"
        >
          <PauseCircle className="h-4 w-4" />
          Disable New Entries
        </button>

        <button
          disabled={busy}
          onClick={onReconcile}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-neutral-400 bg-white px-3 py-2 font-medium text-black hover:bg-neutral-100 disabled:opacity-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reconcile Broker
        </button>

        <button
          disabled={busy}
          onClick={onEmergencyStop}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-red-700 bg-red-600 px-3 py-2 font-bold text-white hover:bg-red-700 disabled:opacity-50"
        >
          <OctagonAlert className="h-4 w-4" />
          EMERGENCY STOP
        </button>
      </div>

      <p className="mt-3 text-[11px] text-neutral-700">
        Emergency STOP halts all new entries immediately without cancelling protective SL monitoring on an open position. Use Close Position to exit an open contract.
      </p>
    </div>
  );
}
