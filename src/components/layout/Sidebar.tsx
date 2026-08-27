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
  Shield 
} from 'lucide-react';
import { soundManager } from '../../utils/audio';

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
  const tabs: TabItem[] = [
    { id: 'map', label: 'Mapa Global', icon: Map, badge: 'Interativo' },
    { id: 'overview', label: 'Gabinete Executivo', icon: BarChart3 },
    { id: 'economy', label: 'Economia & Orçamento', icon: Landmark },
    { id: 'trade', label: 'Comércio & Recursos', icon: Coins, badge: 'Mercados' },
    { id: 'diplomacy', label: 'Diplomacia & Alianças', icon: Globe2 },
    { id: 'military', label: 'Sala de Guerra & Defesa', icon: ShieldAlert },
    { id: 'politics', label: 'Decretos & Facções', icon: ScrollText },
    { id: 'intel', label: 'Inteligência & Rankings', icon: Radio },
  ];

  const handleTabClick = (tabId: ActiveTab) => {
    soundManager.playClick();
    onTabChange(tabId);
  };

  return (
    <aside className="w-60 bg-[#161b22] border-r border-[#30363d] flex flex-col justify-between py-3 select-none shrink-0">
      <div className="space-y-1 px-2">
        <div className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase px-3 py-1 mb-1 flex items-center justify-between">
          <span>COMANDO ESTRATÉGICO</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
        </div>

        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                isActive
                  ? 'bg-[#21262d] text-white border border-[#484f58] shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d]/50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </div>

              {tab.badge && (
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#30363d] text-slate-300 font-mono">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Rodapé do Sidebar */}
      <div className="px-3 py-2.5 mx-2 rounded-xl bg-[#0d1117] border border-[#30363d] text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5 text-slate-300 font-semibold mb-0.5">
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span>Realpolitik 2026</span>
        </div>
        <p className="text-[10px] leading-tight text-slate-400">
          Simulador Geopolítico e Macroeconômico Soberano.
        </p>
      </div>
    </aside>
  );
};
