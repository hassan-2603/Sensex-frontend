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
  const connectedCount = zebuStatus?.connectedCount ?? (connStatus === 'CONNECTED' ? 1 : 0);
  const totalSlots = zebuStatus?.accounts?.length ?? 4;
  const rawMode = strategy?.tradingMode ?? 'LIVE_AUTO';
  const mode = rawMode === 'PAPER' ? 'LIVE_AUTO' : rawMode;

  const modeColor =
    mode === 'LIVE_AUTO'
      ? 'bg-red-50 text-red-700 border-red-200'
      : 'bg-slate-50 text-[#0f172a] border-slate-200';

  const zebuColor =
    connectedCount > 0 || connStatus === 'CONNECTED'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : 'bg-red-50 text-red-700 border-red-200';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#f4f7fb]/90 backdrop-blur-md">
      <div className="mx-auto max-w-[1600px] px-5 py-3.5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-3 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.06)]">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2.5">
              <div className="pill-navy-teal flex h-9 w-9 items-center justify-center rounded-xl text-[#5eead4] shadow-sm">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight text-[#0f172a]">SENSEX Momentum</div>
                <div className="text-[11px] font-medium text-slate-500">Zebu MYNT Options Terminal</div>
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/80 p-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectTab(item.id)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'pill-navy-teal text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-[#0f172a]'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#5eead4]' : 'text-slate-500'}`} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${modeColor}`}>
              MODE: {mode.replace('_', ' ')}
            </span>
            <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${zebuColor}`}>
              {zebuStatus?.accounts ? `Zebu: ${connectedCount}/${totalSlots} LIVE` : `Zebu: ${connStatus.replace('_', ' ')}`}
            </span>
            <span
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                wsConnected
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${wsConnected ? 'bg-emerald-600' : 'bg-red-600'}`} />
              {wsConnected ? 'Server WS' : 'WS Offline'}
            </span>
            {strategy?.serverTimeIst && (
              <span className="hidden rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 xl:inline-block">
                IST {strategy.serverTimeIst.slice(11, 19)}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
