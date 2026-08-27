import React from 'react';
import { 
  Map, 
  BarChart3, 
  Landmark, 
  Coins,
  Globe2, 
  ShieldAlert, 
  ScrollText, 
  Radio, 
  Shield,
  Activity
} from 'lucide-react';
import { soundManager } from '../../utils/audio';
import { useGame } from '../../context/GameContext';

export type ActiveTab = 'map' | 'overview' | 'economy' | 'trade' | 'diplomacy' | 'military' | 'politics' | 'intel';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

interface TabItem {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const { activeAlerts } = useGame();

  const tabs: TabItem[] = [
    { id: 'map', label: 'Mapa Global', icon: Map, badge: 'HUD' },
    { id: 'overview', label: 'Gabinete Executivo', icon: BarChart3 },
    { id: 'economy', label: 'Economia & Orçamento', icon: Landmark },
    { id: 'trade', label: 'Comércio & Recursos', icon: Coins, badge: 'Mercados' },
    { id: 'diplomacy', label: 'Diplomacia & Alianças', icon: Globe2 },
    { id: 'military', label: 'Sala de Guerra & Defesa', icon: ShieldAlert },
    { id: 'politics', label: 'Decretos & Facções', icon: ScrollText },
    { id: 'intel', label: 'Inteligência & Rankings', icon: Radio },
  ];

  const getAlertBadgeForTab = (tabId: ActiveTab) => {
    const tabAlerts = (activeAlerts || []).filter(a => a.targetTab === tabId);
    if (tabAlerts.length === 0) return null;

    const hasCrit = tabAlerts.some(a => a.severity === 'critical');
    return (
      <span
        className={`px-1.5 py-0.2 rounded-md font-mono text-[9px] font-bold ${
          hasCrit
            ? 'bg-rose-600 text-white animate-pulse shadow-sm shadow-rose-900/50'
            : 'bg-amber-600 text-white'
        }`}
      >
        {tabAlerts.length}
      </span>
    );
  };

  const handleTabClick = (tabId: ActiveTab) => {
    soundManager.playClick();
    onTabChange(tabId);
  };

  return (
    <aside className="w-56 lg:w-60 bg-[#121824] border-r border-[#232f42] flex flex-col justify-between py-3 select-none shrink-0">
      <div className="space-y-1 px-2.5">
        <div className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase px-3 py-1.5 mb-1 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Activity className="w-3 h-3 text-cyan-400" />
            COMANDO ESTRATÉGICO
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
        </div>

        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const alertBadge = getAlertBadgeForTab(tab.id);

          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40 border border-blue-400/40 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#182233] border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{tab.label}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-1">
                {alertBadge}
                {tab.badge && !isActive && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-[#182233] text-slate-300 border border-[#232f42] font-mono">
                    {tab.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Rodapé do Sidebar */}
      <div className="px-3 py-2.5 mx-2.5 rounded-xl bg-[#0d131f] border border-[#232f42] text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5 text-slate-300 font-semibold mb-0.5">
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-mono font-bold">PAX NULLA 2026</span>
        </div>
        <p className="text-[10px] leading-tight text-slate-400">
          Simulador Geopolítico e Macroeconômico Soberano.
        </p>
      </div>
    </aside>
  );
};


