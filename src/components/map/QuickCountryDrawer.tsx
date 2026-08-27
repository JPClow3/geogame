import React from 'react';
import { useGame } from '../../context/GameContext';
import { Country } from '../../types/country';
import { 
  X, 
  HeartHandshake, 
  DollarSign, 
  Users, 
  Swords, 
  Maximize2, 
  Ban, 
  ExternalLink 
} from 'lucide-react';
import { formatCurrency, formatPopulation } from '../../utils/formatters';
import { Flag } from '../common/Flag';
import { soundManager } from '../../utils/audio';


interface QuickCountryDrawerProps {
  country: Country;
  onClose: () => void;
  onOpenFullModal: () => void;
}

export const QuickCountryDrawer: React.FC<QuickCountryDrawerProps> = ({
  country,
  onClose,
  onOpenFullModal,
}) => {
  const { state, triggerDiplomaticAction } = useGame();
  const player = state.countries[state.playerCountryId];
  const isSelf = country.id === player?.id;

  const currentRelation = state.relations[player?.id || '']?.[country.id] ?? 0;
  const isSanctioned = player?.sanctionsImposedOn?.includes(country.id);
  const isAtWar = player?.atWarWith?.includes(country.id);

  const getRelationBadge = (score: number) => {
    if (score >= 60) return { label: 'Aliado', color: 'text-emerald-400 bg-emerald-950/80 border-emerald-500/40' };
    if (score >= 20) return { label: 'Amigável', color: 'text-blue-400 bg-blue-950/80 border-blue-500/40' };
    if (score >= -20) return { label: 'Neutro', color: 'text-slate-300 bg-[#21262d] border-[#30363d]' };
    if (score >= -60) return { label: 'Tenso', color: 'text-amber-400 bg-amber-950/80 border-amber-500/40' };
    return { label: 'Hostil', color: 'text-rose-400 bg-rose-950/80 border-rose-500/40' };
  };

  const relBadge = getRelationBadge(currentRelation);

  const handleAction = (action: any) => {
    soundManager.playClick();
    triggerDiplomaticAction(action, country.id);
  };

  return (
    <div className="absolute top-4 right-4 bottom-4 w-80 md:w-96 bg-[#161b22]/95 backdrop-blur-md border border-[#30363d] rounded-2xl shadow-2xl z-30 flex flex-col justify-between overflow-hidden animate-in slide-in-from-right-10 duration-200">
      {/* Header do Drawer */}
      <div className="bg-[#0d1117] p-4 border-b border-[#30363d] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Flag countryId={country.id} countryName={country.name} size="lg" className="shadow-md" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base text-white">{country.name}</h3>
              <span className="text-[10px] px-2 py-0.2 rounded-full bg-[#21262d] text-slate-300 font-mono">
                {country.id}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-none mt-0.5">{country.capital} • {country.regimeType}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onOpenFullModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#21262d] transition"
            title="Expandir Dossiê Completo"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#21262d] transition"
            title="Fechar Painel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Conteúdo Rolável do Drawer */}
      <div className="p-4 space-y-4 overflow-y-auto flex-1 custom-scrollbar text-xs">
        {/* Relação Bilateral */}
        {!isSelf && (
          <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d]">
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="text-slate-400 font-medium">Relação com seu Governo:</span>
              <span className={`px-2 py-0.2 rounded-full font-bold border ${relBadge.color}`}>
                {relBadge.label} ({currentRelation > 0 ? `+${currentRelation}` : currentRelation})
              </span>
            </div>
            <div className="w-full bg-[#21262d] h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  currentRelation >= 0 ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
                style={{ width: `${Math.max(5, ((currentRelation + 100) / 200) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Estatísticas Rápidas */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[#0d1117] p-2.5 rounded-xl border border-[#30363d]">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">PIB Nominal</span>
            <span className="text-sm font-mono font-bold text-emerald-400">{formatCurrency(country.gdp)}</span>
          </div>
          <div className="bg-[#0d1117] p-2.5 rounded-xl border border-[#30363d]">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">População</span>
            <span className="text-sm font-mono font-bold text-slate-200">{formatPopulation(country.population)}</span>
          </div>
          <div className="bg-[#0d1117] p-2.5 rounded-xl border border-[#30363d]">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Forças Ativas</span>
            <span className="text-sm font-mono font-bold text-rose-400">{country.armedForces?.activePersonnel?.toLocaleString()}</span>
          </div>
          <div className="bg-[#0d1117] p-2.5 rounded-xl border border-[#30363d]">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Poder Nuclear</span>
            <span className="text-sm font-mono font-bold text-amber-400">
              {country.armedForces?.nuclearWarheads > 0 ? `${country.armedForces.nuclearWarheads} ogivas` : 'Nenhum'}
            </span>
          </div>
        </div>

        {/* Alianças */}
        {country.alliances && country.alliances.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Alianças & Blocos:</span>
            <div className="flex flex-wrap gap-1.5">
              {country.alliances.map(aId => {
                const alliance = state.alliances[aId];
                return (
                  <span
                    key={aId}
                    className="px-2 py-0.5 rounded text-[10px] font-bold border font-mono"
                    style={{ backgroundColor: `${alliance?.color || '#3b82f6'}20`, borderColor: alliance?.color || '#3b82f6', color: alliance?.color || '#3b82f6' }}
                  >
                    {alliance?.acronym || aId}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Ações Rápidas de Chancelaria */}
        {!isSelf && (
          <div className="space-y-2 pt-2 border-t border-[#30363d]">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Ações Diplomáticas Imediatas:</span>
            
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleAction('IMPROVE_RELATIONS')}
                className="p-2 rounded-xl bg-[#0d1117] hover:bg-[#21262d] text-emerald-300 border border-[#30363d] font-semibold text-[11px] transition text-left flex items-center gap-1.5"
              >
                <HeartHandshake className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">Missão ($0.5B)</span>
              </button>

              <button
                onClick={() => handleAction('SIGN_FTA')}
                className="p-2 rounded-xl bg-[#0d1117] hover:bg-[#21262d] text-blue-300 border border-[#30363d] font-semibold text-[11px] transition text-left flex items-center gap-1.5"
              >
                <DollarSign className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span className="truncate">Livre Comércio</span>
              </button>

              <button
                onClick={() => handleAction(isSanctioned ? 'LIFT_SANCTION' : 'SANCTION')}
                className="p-2 rounded-xl bg-[#0d1117] hover:bg-[#21262d] text-amber-300 border border-[#30363d] font-semibold text-[11px] transition text-left flex items-center gap-1.5"
              >
                <Ban className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{isSanctioned ? 'Tirar Sanção' : 'Sancionar'}</span>
              </button>

              <button
                onClick={() => handleAction('FOREIGN_AID')}
                className="p-2 rounded-xl bg-[#0d1117] hover:bg-[#21262d] text-indigo-300 border border-[#30363d] font-semibold text-[11px] transition text-left flex items-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">Ajuda ($2B)</span>
              </button>
            </div>

            <button
              onClick={() => handleAction(isAtWar ? 'OFFER_PEACE' : 'DECLARE_WAR')}
              className={`w-full py-2 px-3 rounded-xl font-bold text-xs uppercase tracking-wider transition border flex items-center justify-center gap-2 ${
                isAtWar
                  ? 'bg-emerald-800 hover:bg-emerald-700 text-white border-emerald-400/40'
                  : 'bg-rose-950 hover:bg-rose-900 text-rose-300 border-rose-500/40'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>{isAtWar ? 'Cessar-Fogo' : 'Declarar Guerra'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Footer do Drawer */}
      <div className="p-3 bg-[#0d1117] border-t border-[#30363d]">
        <button
          onClick={onOpenFullModal}
          className="w-full py-2 rounded-xl bg-[#21262d] hover:bg-[#30363d] text-slate-200 hover:text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 border border-[#30363d]"
        >
          <span>Ver Dossiê Estratégico Completo</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
