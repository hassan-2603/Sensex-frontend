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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl border border-red-300 bg-white p-6 text-black shadow-2xl">
        <div className="flex items-center gap-2.5 text-red-600">
          <ShieldAlert className="h-6 w-6" />
          <h3 className="text-base font-bold text-black">Confirm LIVE AUTO Trading Mode</h3>
        </div>
        <p className="mt-2 text-xs text-neutral-700">
          Enabling LIVE AUTO MODE grants this backend server permission to automatically place real-money BUY and SELL orders on your Zebu MYNT account without per-order prompts.
        </p>

        <div className="mt-4 space-y-2 rounded-lg border border-sky-200 bg-[#f0f9ff] p-3.5 text-xs">
          <div className="flex justify-between"><span className="text-neutral-700">Account ID:</span><span className="font-mono font-semibold text-black">{zebu?.accountId ?? 'Unverified'}</span></div>
          <div className="flex justify-between"><span className="text-neutral-700">Strategy:</span><span className="font-semibold text-black">{config.name}</span></div>
          <div className="flex justify-between"><span className="text-neutral-700">Instrument:</span><span className="font-mono text-black">BFO SENSEX Weekly ATM CE/PE</span></div>
          <div className="flex justify-between"><span className="text-neutral-700">Verified Lot Size:</span><span className="font-mono text-black">{verifiedLotSize} units/lot</span></div>
          <div className="flex justify-between"><span className="text-neutral-700">Session / Rules:</span><span className="text-black">09:20–12:00 Signal | 50% SL | 30% BE | 15:15 Exit</span></div>
          <div className="flex justify-between"><span className="text-neutral-700">Permissions:</span><span className="font-semibold text-red-600">Automatic Entry & Exit Orders</span></div>
        </div>

        <div className="mt-5 flex justify-end gap-2.5 text-xs">
          <button
            onClick={onCancel}
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2 font-medium text-black hover:bg-neutral-100"
          >
            Cancel (Stay Safe)
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700"
          >
            I Understand — Enable LIVE AUTO
          </button>
        </div>
      </div>
    </div>
  );
}
