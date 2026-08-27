import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { Country } from '../../types/country';
import { DiplomaticActionType } from '../../types/diplomacy';
import { 
  X, 
  Globe2, 
  DollarSign, 
  Users, 
  ShieldAlert, 
  Swords, 
  HeartHandshake, 
  Zap, 
  Ban, 
  HandCoins, 
  Radiation,
  CheckCircle2,
  AlertCircle,
  Eye,
  TrendingUp,
  Shield,
  FileText
} from 'lucide-react';
import { formatCurrency, formatPopulation } from '../../utils/formatters';
import { Flag } from '../common/Flag';

interface CountryModalProps {
  country: Country;
  onClose: () => void;
}

export const CountryModal: React.FC<CountryModalProps> = ({ country, onClose }) => {
  const { state, triggerDiplomaticAction } = useGame();
  const player = state.countries[state.playerCountryId];
  const isSelf = country.id === player?.id;

  const currentRelation = state.relations[player?.id || '']?.[country.id] ?? 0;
  const isSanctionedByMe = player?.sanctionsImposedOn?.includes(country.id);
  const isAtWar = player?.atWarWith?.includes(country.id);

  const bilateral = state.bilateralRelations?.[player?.id || '']?.[country.id];
  const treaties = bilateral?.treaties || [];
  const hasFTA = treaties.includes('FTA');
  const hasDefensePact = treaties.includes('DEFENSE_PACT');
  const hasNonAggression = treaties.includes('NON_AGGRESSION');
  const intelLevel = bilateral?.intelNetworkLevel ?? 25;
  const tradeVolume = bilateral?.tradeVolume ?? 10;
  const grievances = bilateral?.historicalGrievances || [];

  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const handleAction = (action: DiplomaticActionType) => {
    const result = triggerDiplomaticAction(action, country.id);
    setFeedback(result);
    setTimeout(() => setFeedback(null), 5000);
  };

  const getRelationBadge = (score: number) => {
    if (score >= 60) return { label: 'Aliado Estratégico', color: 'text-emerald-400 bg-emerald-950/80 border-emerald-500/40' };
    if (score >= 20) return { label: 'Relações Amigáveis', color: 'text-blue-400 bg-blue-950/80 border-blue-500/40' };
    if (score >= -20) return { label: 'Neutralidade', color: 'text-slate-300 bg-[#21262d] border-[#30363d]' };
    if (score >= -60) return { label: 'Tensão Diplomática', color: 'text-amber-400 bg-amber-950/80 border-amber-500/40' };
    return { label: 'Inimigo Hostil / Guerra', color: 'text-rose-400 bg-rose-950/80 border-rose-500/40' };
  };

  const relBadge = getRelationBadge(currentRelation);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header do Dossiê */}
        <div className="bg-[#0d1117] p-5 border-b border-[#30363d] flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <Flag countryId={country.id} countryName={country.name} size="xl" className="shadow-md" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white font-sans">{country.name}</h2>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#21262d] text-slate-300 border border-[#30363d] font-mono font-semibold">
                  {country.id}
                </span>
                {country.unVetoPower && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/40 font-semibold" title="Membro Permanente com Poder de Veto no Conselho de Segurança da ONU">
                    VETO ONU
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{country.formalName}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#21262d] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div className={`mx-5 mt-4 p-3 rounded-xl flex items-start gap-2.5 text-xs font-medium border ${
            feedback.success ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' : 'bg-rose-950/80 text-rose-300 border-rose-500/40'
          }`}>
            {feedback.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Corpo do Dossiê */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
          {/* 1. Barra de Relações Bilaterais & Tratados Ativos */}
          {!isSelf && (
            <div className="bg-[#0d1117] p-3.5 rounded-xl border border-[#30363d] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 text-blue-400" />
                  Relação Bilateral com seu Governo:
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${relBadge.color}`}>
                  {relBadge.label} ({currentRelation > 0 ? `+${currentRelation}` : currentRelation})
                </span>
              </div>

              <div className="w-full bg-[#21262d] h-2.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    currentRelation >= 0 ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.max(5, ((currentRelation + 100) / 200) * 100)}%` }}
                />
              </div>

              {/* Badges de Tratados e Inteligência Bilateral */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#21262d] text-[11px]">
                <div className="flex flex-wrap gap-1.5">
                  {treaties.map(t => (
                    <span key={t} className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/40 font-mono font-bold text-[10px]">
                      {t === 'FTA' ? 'TLC / Livre Comércio' : t === 'DEFENSE_PACT' ? 'Pacto de Defesa Mútua' : 'Não-Agressão'}
                    </span>
                  ))}
                  {bilateral?.embargo && (
                    <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/40 font-mono font-bold text-[10px]">
                      EMBARGO ATIVO
                    </span>
                  )}
                  {treaties.length === 0 && !bilateral?.embargo && (
                    <span className="text-slate-400 italic text-[11px]">Nenhum tratado bilateral ativo.</span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-slate-300 font-mono text-[10px]">
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    Fluxo: ${tradeVolume}B/ano
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-indigo-400" />
                    Rede HUMINT: {intelLevel}%
                  </span>
                </div>
              </div>

              {/* Queixas Históricas */}
              {grievances.length > 0 && (
                <div className="bg-amber-950/30 p-2 rounded-lg border border-amber-500/30 text-[11px]">
                  <span className="font-bold text-amber-300 block mb-0.5">Queixas Históricas ({grievances.length}):</span>
                  <ul className="list-disc list-inside space-y-0.5 text-amber-200/80">
                    {grievances.map((g, idx) => (
                      <li key={idx}>{g}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* 2. Grid de Informações Estratégicas */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d]">
              <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                <Users className="w-3 h-3 text-blue-400" /> População
              </div>
              <div className="text-sm font-mono font-bold text-slate-200 mt-1">
                {formatPopulation(country.population)}
              </div>
              <div className="text-[10px] text-slate-400">IDH: {country.hdi}</div>
            </div>

            <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d]">
              <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-emerald-400" /> PIB Nominal
              </div>
              <div className="text-sm font-mono font-bold text-slate-200 mt-1">
                {formatCurrency(country.gdp)}
              </div>
              <div className="text-[10px] text-emerald-400">PIB/Cap: ${country.gdpPerCapita?.toLocaleString()}</div>
            </div>

            <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d]">
              <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                <Swords className="w-3 h-3 text-rose-400" /> Efetivo Ativo
              </div>
              <div className="text-sm font-mono font-bold text-slate-200 mt-1">
                {country.armedForces?.activePersonnel?.toLocaleString() || 'N/D'}
              </div>
              <div className="text-[10px] text-slate-400">{country.armedForces?.armyDivisions || 0} Divisões</div>
            </div>

            <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d]">
              <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                <Radiation className="w-3 h-3 text-amber-400" /> Poder Nuclear
              </div>
              <div className="text-sm font-mono font-bold text-slate-200 mt-1">
                {country.armedForces?.nuclearWarheads > 0 ? `${country.armedForces.nuclearWarheads} Ogivas` : 'Nenhuma'}
              </div>
              <div className="text-[10px] text-slate-400">{country.armedForces?.nuclearStatus}</div>
            </div>
          </div>

          {/* 3. Alianças e Blocos */}
          <div className="bg-[#0d1117] p-3.5 rounded-xl border border-[#30363d]">
            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Globe2 className="w-3.5 h-3.5 text-blue-400" />
              Alianças & Tratados Internacionais
            </div>
            <div className="flex flex-wrap gap-2">
              {country.alliances && country.alliances.length > 0 ? (
                country.alliances.map(aId => {
                  const alliance = state.alliances[aId];
                  return (
                    <span
                      key={aId}
                      className="px-2.5 py-1 rounded-md text-xs font-bold border flex items-center gap-1.5"
                      style={{ backgroundColor: `${alliance?.color || '#3b82f6'}20`, borderColor: alliance?.color || '#3b82f6', color: alliance?.color || '#3b82f6' }}
                    >
                      <span>{alliance?.name || aId}</span>
                    </span>
                  );
                })
              ) : (
                <span className="text-xs text-slate-400 italic">País Não-Alinhado / Independente</span>
              )}
            </div>
          </div>

          {/* 4. Perfil de Recursos Estratégicos & Balança */}
          {country.resourceProfiles && (
            <div className="bg-[#0d1117] p-3.5 rounded-xl border border-[#30363d] space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  Matriz de Recursos & Commodities Críticas
                </span>
                <span className={`text-[10px] font-mono font-bold ${(country.tradeBalanceMonthly ?? 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  Saldo: {(country.tradeBalanceMonthly ?? 0) >= 0 ? `+$${country.tradeBalanceMonthly}B` : `-$${Math.abs(country.tradeBalanceMonthly ?? 0)}B`}/mês
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                {Object.entries(country.resourceProfiles).slice(0, 6).map(([cId, prof]) => (
                  <div key={cId} className="bg-[#161b22] p-2 rounded-lg border border-[#21262d] flex justify-between items-center">
                    <span className="text-slate-300 capitalize">{cId}:</span>
                    <span className={`font-mono font-bold ${prof.exportSurplus >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {prof.exportSurplus >= 0 ? `+${prof.exportSurplus}` : prof.exportSurplus} un
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. Ações Bilaterais Disponíveis */}
          {!isSelf && (
            <div className="space-y-2.5">
              <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                Ações Governamentais, Tratados & Inteligência
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleAction('IMPROVE_RELATIONS')}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#0d1117] hover:bg-[#21262d] text-emerald-300 border border-[#30363d] hover:border-emerald-500/40 font-semibold text-xs transition active:scale-95 text-left"
                >
                  <HeartHandshake className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div>Missão Diplomática</div>
                    <div className="text-[10px] text-slate-400 font-normal">Custo: $0.5B • Eleva afinidade</div>
                  </div>
                </button>

                {/* Botão Dinâmico de TLC: Assinar vs Revogar */}
                {hasFTA ? (
                  <button
                    onClick={() => handleAction('CANCEL_FTA')}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 border border-amber-500/40 font-semibold text-xs transition active:scale-95 text-left"
                  >
                    <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <div>Revogar Tratado de Livre Comércio</div>
                      <div className="text-[10px] text-amber-400/80 font-normal">Cancela TLC • -15 Relação • Reverte bônus</div>
                    </div>
                  </button>
                ) : (
                  <button
                    onClick={() => handleAction('SIGN_FTA')}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#0d1117] hover:bg-[#21262d] text-blue-300 border border-[#30363d] hover:border-blue-500/40 font-semibold text-xs transition active:scale-95 text-left"
                  >
                    <HandCoins className="w-4 h-4 text-blue-400 shrink-0" />
                    <div>
                      <div>Tratado de Livre Comércio (TLC)</div>
                      <div className="text-[10px] text-slate-400 font-normal">Impulsiona PIB de ambos (+0.3%)</div>
                    </div>
                  </button>
                )}

                <button
                  onClick={() => handleAction('DEFENSE_PACT')}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border font-semibold text-xs transition active:scale-95 text-left ${
                    hasDefensePact
                      ? 'bg-indigo-950/40 text-indigo-300 border-indigo-500/50'
                      : 'bg-[#0d1117] hover:bg-[#21262d] text-indigo-300 border-[#30363d] hover:border-indigo-500/40'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4 text-indigo-400 shrink-0" />
                  <div>
                    <div>{hasDefensePact ? 'Pacto Defensivo em Vigor' : 'Pacto de Assistência Militar'}</div>
                    <div className="text-[10px] text-slate-400 font-normal">
                      {hasDefensePact ? 'Segurança mútua ativa' : 'Exige afinidade superior (+55)'}
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleAction('NON_AGGRESSION')}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border font-semibold text-xs transition active:scale-95 text-left ${
                    hasNonAggression
                      ? 'bg-cyan-950/40 text-cyan-300 border-cyan-500/50'
                      : 'bg-[#0d1117] hover:bg-[#21262d] text-cyan-300 border-[#30363d] hover:border-cyan-500/40'
                  }`}
                >
                  <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div>
                    <div>{hasNonAggression ? 'Tratado de Não-Agressão Ativo' : 'Tratado de Não-Agressão'}</div>
                    <div className="text-[10px] text-slate-400 font-normal">
                      {hasNonAggression ? 'Compromisso mútuo de paz' : 'Garante desmilitarização fronteiriça'}
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleAction('COVERT_ESPIONAGE')}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#0d1117] hover:bg-[#21262d] text-sky-300 border border-[#30363d] hover:border-sky-500/40 font-semibold text-xs transition active:scale-95 text-left"
                >
                  <Eye className="w-4 h-4 text-sky-400 shrink-0" />
                  <div>
                    <div>Espionagem Clandestina (HUMINT)</div>
                    <div className="text-[10px] text-slate-400 font-normal">Custo: $0.8B • Infiltra rede de agentes</div>
                  </div>
                </button>

                <button
                  onClick={() => handleAction('COVERT_CYBER')}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#0d1117] hover:bg-[#21262d] text-purple-300 border border-[#30363d] font-semibold text-xs transition active:scale-95 text-left"
                >
                  <Zap className="w-4 h-4 text-purple-400 shrink-0" />
                  <div>
                    <div>Ataque Cibernético Secreto</div>
                    <div className="text-[10px] text-slate-400 font-normal">Desestabiliza infraestrutura do rival</div>
                  </div>
                </button>

                <button
                  onClick={() => handleAction(isSanctionedByMe ? 'LIFT_SANCTION' : 'SANCTION')}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl font-semibold text-xs transition active:scale-95 text-left border ${
                    isSanctionedByMe
                      ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/60'
                      : 'bg-amber-950/40 text-amber-300 border-amber-500/40 hover:bg-amber-900/50'
                  }`}
                >
                  <Ban className="w-4 h-4 shrink-0" />
                  <div>
                    <div>{isSanctionedByMe ? 'Revogar Sanções Econômicas' : 'Impor Sanções & Embargo'}</div>
                    <div className="text-[10px] text-slate-400 font-normal">
                      {isSanctionedByMe ? 'Restaura comércio normal' : 'Pressiona economia e PIB do alvo'}
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleAction('FOREIGN_AID')}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#0d1117] hover:bg-[#21262d] text-slate-200 border border-[#30363d] font-semibold text-xs transition active:scale-95 text-left"
                >
                  <DollarSign className="w-4 h-4 text-blue-400 shrink-0" />
                  <div>
                    <div>Assistência Internacional ($2B)</div>
                    <div className="text-[10px] text-slate-400 font-normal">Eleva prestígio global e relações</div>
                  </div>
                </button>

                <button
                  onClick={() => handleAction(isAtWar ? 'OFFER_PEACE' : 'DECLARE_WAR')}
                  className={`col-span-1 sm:col-span-2 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition active:scale-95 border shadow-md ${
                    isAtWar
                      ? 'bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-400/40'
                      : 'bg-rose-950 hover:bg-rose-900 text-rose-300 border-rose-500/40'
                  }`}
                >
                  <Swords className="w-4 h-4 shrink-0" />
                  <span>{isAtWar ? 'Propor Tratado de Paz e Cessar-Fogo' : 'Declarar Guerra & Intervenção Armada'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

