import { ExecutionLogEntry } from '../types/trading';

interface ExecutionLogPanelProps {
  logs: ExecutionLogEntry[];
}

export function ExecutionLogPanel({ logs }: ExecutionLogPanelProps) {
  const badgeColor = (level: ExecutionLogEntry['level']) => {
    switch (level) {
      case 'SUCCESS':
        return 'bg-emerald-50 text-emerald-700 border-emerald-300';
      case 'WARNING':
        return 'bg-neutral-100 text-black border-neutral-400';
      case 'ERROR':
      case 'CRITICAL':
        return 'bg-red-50 text-red-700 border-red-300';
      default:
        return 'bg-white text-black border-neutral-300';
    }
  };

  return (
    <div className="rounded-xl border border-sky-200/80 bg-[#f0f9ff] p-4 text-black">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-black">Execution & Audit Log</h3>
        <span className="text-[11px] text-neutral-700">{logs.length} events</span>
      </div>
      <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1 font-mono text-xs">
        {logs.length === 0 ? (
          <div className="py-6 text-center text-neutral-600">No execution events recorded yet.</div>
        ) : (
          logs.map((entry, idx) => (
            <div
              key={entry.id ?? `${entry.createdAt}-${idx}`}
              className="flex items-start gap-2 rounded-md border border-sky-200 bg-white px-2.5 py-1.5"
            >
              <span className="shrink-0 text-[11px] text-neutral-600">
                {new Date(entry.createdAt).toLocaleTimeString()}
              </span>
              <span className={`shrink-0 rounded border px-1.5 py-0.2 text-[10px] font-semibold ${badgeColor(entry.level)}`}>
                {entry.level}
              </span>
              <span className="shrink-0 text-[11px] font-semibold text-black">[{entry.category}]</span>
              <span className="text-black">{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
