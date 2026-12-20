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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-[#0f172a] shadow-2xl">
        <div className="flex items-center gap-2.5 text-red-600">
          <ShieldAlert className="h-6 w-6" />
          <h3 className="text-base font-bold text-[#0f172a]">Confirm LIVE AUTO Trading Mode</h3>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          Enabling LIVE AUTO MODE grants this backend server permission to automatically place real-money BUY and SELL orders on your Zebu MYNT account without per-order prompts.
        </p>

        <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5 text-xs">
          <div className="flex justify-between"><span className="text-slate-500">Account ID:</span><span className="font-mono font-semibold text-[#0f172a]">{zebu?.accountId ?? 'Unverified'}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Strategy:</span><span className="font-semibold text-[#0f172a]">{config.name}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Instrument:</span><span className="font-mono text-[#0f172a]">BFO SENSEX Weekly ATM CE/PE</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Verified Lot Size:</span><span className="font-mono text-[#0f172a]">{verifiedLotSize} units/lot</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Session / Rules:</span><span className="text-[#0f172a]">09:20–12:00 Signal | 50% SL | 30% BE | 15:15 Exit</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Permissions:</span><span className="font-semibold text-red-600">Automatic Entry &amp; Exit Orders</span></div>
        </div>

        <div className="mt-5 flex justify-end gap-2.5 text-xs">
          <button
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-2 font-semibold text-[#0f172a] hover:bg-slate-100"
          >
            Cancel (Stay Safe)
          </button>
          <button
            onClick={onConfirm}
            className="rounded-xl bg-red-600 px-4 py-2 font-bold text-white shadow-sm hover:bg-red-700"
          >
            I Understand — Enable LIVE AUTO
          </button>
        </div>
      </div>
    </div>
  );
}
