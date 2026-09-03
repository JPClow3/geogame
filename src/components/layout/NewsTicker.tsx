import React from 'react';
import { useGame } from '../../context/GameContext';
import { Radio, AlertTriangle, Globe } from 'lucide-react';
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
        return <span className="bg-rose-950/90 text-rose-300 border border-rose-500/40 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase">URGENTE</span>;
      case 'MERCADO':
      case 'Economia':
        return <span className="bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase">MERCADO</span>;
      case 'Diplomacia':
        return <span className="bg-blue-950/90 text-blue-300 border border-blue-500/40 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase">DIPLOMACIA</span>;
      case 'Defesa':
      case 'Militar':
        return <span className="bg-amber-950/90 text-amber-300 border border-amber-500/40 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase">DEFESA</span>;
      default:
        return <span className="bg-[#182233] text-slate-300 border border-[#232f42] text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase">GLOBAL</span>;
    }
  };

  const renderItem = (itemId: string | undefined, idx: number, hiddenFromAT: boolean) => {
    const item = latestNews[idx];
    const isUrgent = item.category === 'Urgente' || item.category === 'Guerra' || item.importance === 'Crítica' || item.importance === 'Alta';
    const country = item.countryId ? state.countries[item.countryId] : null;

    return (
      <span
        key={`${item.id || idx}-${itemId}`}
        aria-hidden={hiddenFromAT || undefined}
        className="inline-flex items-center gap-2 shrink-0"
      >
        {country ? (
          <button
            type="button"
            tabIndex={hiddenFromAT ? -1 : 0}
            onClick={() => {
              soundManager.playClick();
              setSelectedTargetCountry(country);
            }}
            title={country ? `Abrir dossiê de ${country.name}` : undefined}
            className="inline-flex items-center gap-2 rounded-md px-1 py-0.5 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400 cursor-pointer"
          >
            {getCategoryBadge(item.category)}
            <Flag countryId={item.countryId!} countryName={country?.name} size="xs" />
            <span className={isUrgent ? 'text-rose-200 font-semibold hover:underline' : 'text-slate-300 hover:underline'}>
              {item.headline}
            </span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-2 px-1 py-0.5">
            {getCategoryBadge(item.category)}
            {isUrgent ? (
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" aria-hidden="true" />
            ) : (
              <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            )}
            <span className={isUrgent ? 'text-rose-200 font-semibold' : 'text-slate-300'}>
              {item.headline}
            </span>
          </span>
        )}
        <span className="text-slate-600 font-mono text-[10px] ml-4 mr-4 select-none" aria-hidden="true">///</span>
      </span>
    );
  };

  return (
    <div className="bg-[#0b1019] border-b border-[#232f42] text-xs text-slate-300 flex items-center h-9 px-3 overflow-hidden shadow-inner select-none">
      <div className="flex items-center gap-1.5 font-bold text-slate-200 bg-[#121824] px-2.5 py-1 rounded-lg border border-[#232f42] shrink-0 uppercase tracking-wider mr-3 text-[10px] shadow-sm">
        <Radio className="w-3 h-3 text-cyan-400 animate-pulse" aria-hidden="true" />
        <span className="font-mono text-cyan-300">WIRE TELEX</span>
        <span className="sr-only">— últimas notícias. Passe o mouse ou foque para pausar a rolagem.</span>
      </div>

      {/* Marquee contínuo: conteúdo duplicado 2x para loop sem saltos (translateX 0 → -50%) */}
      <div className="ticker-viewport flex-1 overflow-hidden relative" role="marquee" aria-label="Últimas notícias do mundo">
        <div className="animate-ticker items-center">
          <div className="inline-flex items-center">
            {latestNews.map((_, idx) => renderItem('a', idx, false))}
          </div>
          <div className="inline-flex items-center" aria-hidden="true">
            {latestNews.map((_, idx) => renderItem('b', idx, true))}
          </div>
        </div>
      </div>
    </div>
  );
};
