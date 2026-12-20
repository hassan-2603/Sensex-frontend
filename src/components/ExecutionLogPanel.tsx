import { ExecutionLogEntry } from '../types/trading';

interface ExecutionLogPanelProps {
  logs: ExecutionLogEntry[];
}

export function ExecutionLogPanel({ logs }: ExecutionLogPanelProps) {
  const badgeColor = (level: ExecutionLogEntry['level']) => {
    switch (level) {
      case 'SUCCESS':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'WARNING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'ERROR':
      case 'CRITICAL':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="surface-card p-6 text-[#0f172a]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500">Live Stream</div>
          <h3 className="mt-0.5 text-base font-bold tracking-tight text-[#0f172a]">Execution &amp; Audit Log</h3>
        </div>
        <span className="rounded-lg border border-slate-200 bg-[#f8fafc] px-2.5 py-1 text-[11px] font-semibold text-slate-600">{logs.length} events</span>
      </div>
      <div className="max-h-80 space-y-2 overflow-y-auto pr-1 font-mono text-xs">
        {logs.length === 0 ? (
          <div className="py-8 text-center font-sans text-slate-500">No execution events recorded yet.</div>
        ) : (
          logs.map((entry, idx) => (
            <div
              key={entry.id ?? `${entry.createdAt}-${idx}`}
              className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-[#f8fafc] px-3.5 py-2.5"
            >
              <span className="shrink-0 text-[11px] text-slate-500">
                {new Date(entry.createdAt).toLocaleTimeString()}
              </span>
              <span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${badgeColor(entry.level)}`}>
                {entry.level}
              </span>
              <span className="shrink-0 text-[11px] font-semibold text-[#0f172a]">[{entry.category}]</span>
              <span className="text-slate-700">{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
