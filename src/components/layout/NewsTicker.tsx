import React from 'react';
import { useGame } from '../../context/GameContext';
import { Radio, AlertTriangle, Globe } from 'lucide-react';
import { Flag } from '../common/Flag';

export const NewsTicker: React.FC = () => {
  const { state, setSelectedTargetCountry } = useGame();
  const latestNews = state.newsFeed.slice(0, 12);

  if (latestNews.length === 0) return null;

  return (
    <div className="bg-[#0e131b] border-b border-[#262c36] text-xs text-slate-300 flex items-center h-8 px-3 overflow-hidden shadow-inner select-none">
      <div className="flex items-center gap-1.5 font-bold text-slate-200 bg-[#1c2331] px-2.5 py-0.5 rounded-md border border-[#303c50] shrink-0 uppercase tracking-wider mr-3 text-[10px]">
        <Radio className="w-3 h-3 text-blue-400 animate-pulse" />
        <span>WIRE GLOBAL</span>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <div className="whitespace-nowrap flex items-center gap-8 animate-ticker hover:[animation-play-state:paused]">
          {latestNews.map((item, idx) => {
            const isUrgent = item.category === 'Urgente' || item.category === 'Guerra' || item.importance === 'Crítica';
            const country = item.countryId ? state.countries[item.countryId] : null;

            return (
              <span
                key={item.id || idx}
                onClick={() => country && setSelectedTargetCountry(country)}
                className={`inline-flex items-center gap-2 transition ${country ? 'cursor-pointer hover:text-white' : ''}`}
              >
                {item.countryId ? (
                  <Flag countryId={item.countryId} countryName={country?.name} size="xs" />
                ) : isUrgent ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 inline" />
                ) : (
                  <Globe className="w-3.5 h-3.5 text-slate-500 inline" />
                )}

                <span className={isUrgent ? 'text-rose-300 font-semibold' : 'text-slate-300'}>
                  {item.headline}
                </span>
                <span className="text-slate-600 font-mono text-[10px] ml-2">///</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
