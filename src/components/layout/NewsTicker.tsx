import React from 'react';
import { useGame } from '../../context/GameContext';
import { Radio, AlertTriangle, Globe, Activity } from 'lucide-react';
import { Flag } from '../common/Flag';
import { soundManager } from '../../utils/audio';

export const NewsTicker: React.FC = () => {
  const { state, setSelectedTargetCountry } = useGame();
  const latestNews = state.newsFeed.slice(0, 15);

  if (latestNews.length === 0) return null;

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'Urgente':
      case 'Guerra':
        return <span className="bg-rose-950/90 text-rose-300 border border-rose-500/40 text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase">URGENTE</span>;
      case 'MERCADO':
      case 'Economia':
        return <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase">MERCADO</span>;
      case 'Diplomacia':
        return <span className="bg-blue-950/90 text-blue-300 border border-blue-500/40 text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase">DIPLOMACIA</span>;
      case 'Defesa':
      case 'Militar':
        return <span className="bg-amber-950/90 text-amber-300 border border-amber-500/40 text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase">DEFESA</span>;
      default:
        return <span className="bg-[#182233] text-slate-300 border border-[#232f42] text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase">GLOBAL</span>;
    }
  };

  return (
    <div className="bg-[#0b1019] border-b border-[#232f42] text-xs text-slate-300 flex items-center h-8 px-3 overflow-hidden shadow-inner select-none">
      <div className="flex items-center gap-1.5 font-bold text-slate-200 bg-[#121824] px-2.5 py-0.5 rounded-lg border border-[#232f42] shrink-0 uppercase tracking-wider mr-3 text-[10px] shadow-sm">
        <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
        <span className="font-mono text-cyan-300">WIRE TELEX</span>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <div className="whitespace-nowrap flex items-center gap-8 animate-ticker hover:[animation-play-state:paused] cursor-default">
          {latestNews.map((item, idx) => {
            const isUrgent = item.category === 'Urgente' || item.category === 'Guerra' || item.importance === 'Crítica' || item.importance === 'Alta';
            const country = item.countryId ? state.countries[item.countryId] : null;

            return (
              <span
                key={item.id || idx}
                onClick={() => {
                  if (country) {
                    soundManager.playClick();
                    setSelectedTargetCountry(country);
                  }
                }}
                className={`inline-flex items-center gap-2 transition-colors duration-150 ${country ? 'cursor-pointer hover:text-white group' : ''}`}
              >
                {getCategoryBadge(item.category)}

                {item.countryId ? (
                  <Flag countryId={item.countryId} countryName={country?.name} size="xs" />
                ) : isUrgent ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                ) : (
                  <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                )}

                <span className={isUrgent ? 'text-rose-200 font-semibold group-hover:underline' : 'text-slate-300 group-hover:underline'}>
                  {item.headline}
                </span>
                <span className="text-slate-600 font-mono text-[10px] ml-2 select-none">///</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

