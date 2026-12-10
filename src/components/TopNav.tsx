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
  const rawMode = strategy?.tradingMode ?? 'LIVE_AUTO';
  const mode = rawMode === 'PAPER' ? 'LIVE_AUTO' : rawMode;

  const modeColor =
    mode === 'LIVE_AUTO'
      ? 'bg-red-50 text-red-700 border-red-300'
      : 'bg-white text-black border-neutral-300';

  const zebuColor =
    connStatus === 'CONNECTED'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
      : 'bg-red-50 text-red-700 border-red-300';

  return (
    <header className="sticky top-0 z-30 border-b border-sky-200 bg-[#f0f9ff]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-300 bg-white text-black">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-wide text-black">SENSEX Momentum</div>
              <div className="text-[11px] text-neutral-700">Zebu MYNT Options Terminal</div>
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
                      ? 'bg-black text-white'
                      : 'text-black hover:bg-white'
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
          <span className={`rounded-full border px-2.5 py-1 font-semibold ${zebuColor}`}>
            Zebu: {connStatus.replace('_', ' ')}
          </span>
          <span
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
              wsConnected
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-red-300 bg-red-50 text-red-700'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${wsConnected ? 'bg-emerald-600' : 'bg-red-600'}`} />
            {wsConnected ? 'Server WS' : 'WS Offline'}
          </span>
          {strategy?.serverTimeIst && (
            <span className="hidden rounded-md border border-neutral-300 bg-white px-2.5 py-1 font-mono text-[11px] text-black xl:inline-block">
              IST {strategy.serverTimeIst.slice(11, 19)}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
