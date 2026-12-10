import { ExecutionLogEntry } from '../types/trading';

interface ExecutionLogPanelProps {
  logs: ExecutionLogEntry[];
}

export function ExecutionLogPanel({ logs }: ExecutionLogPanelProps) {
  const badgeColor = (level: ExecutionLogEntry['level']) => {
    switch (level) {
      case 'SUCCESS':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'WARNING':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'ERROR':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
      case 'CRITICAL':
        return 'bg-red-600/25 text-red-200 border-red-500';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-100">Execution & Audit Log</h3>
        <span className="text-[11px] text-slate-400">{logs.length} events</span>
      </div>
      <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1 font-mono text-xs">
        {logs.length === 0 ? (
          <div className="py-6 text-center text-slate-500">No execution events recorded yet.</div>
        ) : (
          logs.map((entry, idx) => (
            <div
              key={entry.id ?? `${entry.createdAt}-${idx}`}
              className="flex items-start gap-2 rounded-md border border-slate-800/80 bg-slate-900/60 px-2.5 py-1.5"
            >
              <span className="shrink-0 text-[11px] text-slate-500">
                {new Date(entry.createdAt).toLocaleTimeString()}
              </span>
              <span className={`shrink-0 rounded border px-1.5 py-0.2 text-[10px] font-semibold ${badgeColor(entry.level)}`}>
                {entry.level}
              </span>
              <span className="shrink-0 text-[11px] text-sky-400">[{entry.category}]</span>
              <span className="text-slate-200">{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
