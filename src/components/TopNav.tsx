import { Activity, BookOpen, CalendarDays, History, LayoutDashboard, Link2, Settings, ShieldAlert } from 'lucide-react';
import { NavTab, StrategySnapshot, ZebuStatus } from '../types/trading';

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  zebuStatus: ZebuStatus | null;
  strategy: StrategySnapshot | null;
  wsConnected: boolean;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'strategy', label: 'Strategy', icon: Activity },
  { id: 'calendar', label: 'Trade Calendar', icon: CalendarDays },
  { id: 'trades', label: 'Trade History', icon: History },
  { id: 'orders', label: 'Order Book', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'zebu', label: 'Zebu Account', icon: Link2 },
];

export function TopNav({ activeTab, onSelectTab, zebuStatus, strategy, wsConnected }: TopNavProps) {
  const connStatus = zebuStatus?.connectionStatus ?? 'DISCONNECTED';
  const mode = strategy?.tradingMode ?? 'PAPER';

  const modeColor =
    mode === 'LIVE_AUTO'
      ? 'bg-red-500/20 text-red-300 border-red-500/40'
      : mode === 'LIVE_MANUAL'
        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
        : 'bg-sky-500/20 text-sky-300 border-sky-500/40';

  const zebuColor =
    connStatus === 'CONNECTED'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
      : connStatus === 'AUTHENTICATION_REQUIRED'
        ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
        : 'bg-rose-500/15 text-rose-300 border-rose-500/40';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0d1320]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/40">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-wide text-slate-100">SENSEX Momentum</div>
              <div className="text-[11px] text-slate-400">Zebu MYNT Options Terminal</div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/40'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 text-xs">
          <span className={`rounded-full border px-2.5 py-1 font-semibold ${modeColor}`}>
            MODE: {mode.replace('_', ' ')}
          </span>
          <span className={`rounded-full border px-2.5 py-1 font-medium ${zebuColor}`}>
            Zebu: {connStatus.replace('_', ' ')}
          </span>
          <span
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
              wsConnected
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${wsConnected ? 'bg-emerald-400' : 'bg-rose-400'}`} />
            {wsConnected ? 'Server WS' : 'WS Offline'}
          </span>
          {strategy?.serverTimeIst && (
            <span className="hidden rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-300 xl:inline-block">
              IST {strategy.serverTimeIst.slice(11, 19)}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
