import { ShieldAlert } from 'lucide-react';
import { StrategyConfig, ZebuStatus } from '../types/trading';

interface LiveAutoConfirmModalProps {
  open: boolean;
  config: StrategyConfig | null;
  zebu: ZebuStatus | null;
  verifiedLotSize: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LiveAutoConfirmModal({
  open,
  config,
  zebu,
  verifiedLotSize,
  onCancel,
  onConfirm,
}: LiveAutoConfirmModalProps) {
  if (!open || !config) return null;

  const totalQty = config.numberOfLots * verifiedLotSize;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl border border-rose-500/50 bg-[#111827] p-6 shadow-2xl">
        <div className="flex items-center gap-2.5 text-rose-400">
          <ShieldAlert className="h-6 w-6" />
          <h3 className="text-base font-bold text-slate-100">Confirm LIVE AUTO Trading Mode</h3>
        </div>
        <p className="mt-2 text-xs text-slate-300">
          Enabling LIVE AUTO MODE grants this backend server permission to automatically place real-money BUY and SELL orders on your Zebu MYNT account without per-order prompts.
        </p>

        <div className="mt-4 space-y-2 rounded-lg border border-slate-800 bg-slate-900/80 p-3.5 text-xs">
          <div className="flex justify-between"><span className="text-slate-400">Account ID:</span><span className="font-mono text-slate-100">{zebu?.accountId ?? 'Unverified'}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Strategy:</span><span className="font-semibold text-slate-100">{config.name}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Instrument:</span><span className="font-mono text-slate-100">BFO SENSEX Weekly ATM CE/PE</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Verified Lot Size:</span><span className="font-mono text-slate-100">{verifiedLotSize} units/lot</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Order Size:</span><span className="font-mono text-slate-100">{config.numberOfLots} lot(s) = {totalQty} units</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Max Quantity Limit:</span><span className="font-mono text-slate-100">{config.maxQuantityLimit} units</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Max Daily Loss Limit:</span><span className="font-mono text-rose-300">₹{config.maxDailyLossLimit}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Max Order Value Limit:</span><span className="font-mono text-slate-100">₹{config.maxOrderValueLimit}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Session / Rules:</span><span className="text-slate-100">09:20–12:00 Signal | 50% SL | 30% BE | 15:15 Exit</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Permissions:</span><span className="font-semibold text-rose-300">Automatic Entry & Exit Orders</span></div>
        </div>

        <div className="mt-5 flex justify-end gap-2.5 text-xs">
          <button
            onClick={onCancel}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 font-medium text-slate-200 hover:bg-slate-700"
          >
            Cancel (Stay Safe)
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-rose-600 px-4 py-2 font-bold text-white hover:bg-rose-500"
          >
            I Understand — Enable LIVE AUTO
          </button>
        </div>
      </div>
    </div>
  );
}
