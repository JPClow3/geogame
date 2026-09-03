import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { 
  ScrollText, 
  Users, 
  Scale, 
  CheckCircle2, 
  AlertCircle,
  ShieldAlert,
  Landmark,
  Ban
} from 'lucide-react';
import { soundManager } from '../../utils/audio';

export const PoliticsDashboard: React.FC = () => {
  const { state, togglePolicy } = useGame();
  const player = state.countries[state.playerCountryId];
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'ACTIVE' | 'AVAILABLE' | 'LOCKED'>('ALL');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);

  if (!player) return null;

  const handleToggle = (policyId: string) => {
    const res = togglePolicy(policyId);
    setFeedback(res);
    setTimeout(() => setFeedback(null), 4000);
  };

  const filteredPolicies = state.policies.filter(p => {
    const isActive = player.activePolicies.includes(p.id);
    const hasStability = (player.stability || 0) >= (p.requiredStability || 0);
    const isBlockedByIncompatible = (p.incompatibleWith || []).some(id => player.activePolicies.includes(id));
    const isAvailable = !isActive && hasStability && !isBlockedByIncompatible;
    const isLocked = !isActive && (!hasStability || isBlockedByIncompatible);

    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchesStatus = 
      selectedStatus === 'ALL' ? true :
      selectedStatus === 'ACTIVE' ? isActive :
      selectedStatus === 'AVAILABLE' ? isAvailable :
      isLocked;

    return matchesSearch && matchesCat && matchesStatus;
  });

  const categories = [
    { id: 'ALL', label: 'Todas as Categorias' },
    { id: 'Economia', label: 'Economia' },
    { id: 'Defesa', label: 'Defesa' },
    { id: 'Sociedade', label: 'Sociedade' },
    { id: 'Energia', label: 'Energia' },
    { id: 'Governança', label: 'Governança' },
  ];

  const regimeBadgeColor = 
    player.regimeType === 'Democracia' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
    player.regimeType === 'Semi-Democracia' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' :
    player.regimeType === 'Junta Militar' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
    player.regimeType === 'Autocracia' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
    'bg-purple-500/20 text-purple-300 border-purple-500/40';

  return (
    <div className="p-5 space-y-6 h-full overflow-y-auto custom-scrollbar">
      {/* 1. Header do Gabinete de Governança */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-blue-400 uppercase font-semibold flex items-center gap-1.5">
            <ScrollText className="w-4 h-4 text-blue-400" />
            PODER EXECUTIVO • LEGISLAÇÃO & COALIZÕES POLÍTICAS
          </div>
          <h2 className="text-xl font-bold text-white mt-1 flex items-center gap-2.5">
            Gabinete de Governança, Decretos & Reformas
            <span className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${regimeBadgeColor} flex items-center gap-1`}>
              <Landmark className="w-3 h-3" />
              {player.regimeType}
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Promulgue decretos nacionais, aprove reformas estruturantes e equilibre o apoio das facções de poder.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#0d1117] px-3.5 py-2 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Aprovação Geral</div>
            <div className="text-base font-mono font-bold text-indigo-300">{player.approvalRating}%</div>
          </div>
          <div className="bg-[#0d1117] px-3.5 py-2 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Estabilidade</div>
            <div className={`text-base font-mono font-bold ${player.stability >= 60 ? 'text-emerald-300' : player.stability >= 30 ? 'text-amber-300' : 'text-rose-400'}`}>
              {player.stability}%
            </div>
          </div>
          {typeof player.electionInMonths === 'number' && (
            <div className="bg-[#0d1117] px-3.5 py-2 rounded-xl border border-[#30363d] text-right">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Eleições Gerais Em</div>
              <div className="text-base font-mono font-bold text-blue-300">{player.electionInMonths} meses</div>
            </div>
          )}
        </div>
      </div>

      {/* Alerta de Eleições Próximas */}
      {typeof player.electionInMonths === 'number' && player.electionInMonths <= 12 && (
        <div className={`p-4 rounded-xl border flex items-center justify-between gap-3 shadow-md ${
          player.electionInMonths <= 3 && player.approvalRating < 50
            ? 'bg-rose-950/40 border-rose-500/50 text-rose-200 animate-pulse'
            : player.electionInMonths <= 6
              ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
              : 'bg-blue-950/40 border-blue-500/40 text-blue-200'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${
              player.approvalRating < 50 ? 'bg-rose-900/60 border-rose-500/40 text-rose-300' : 'bg-blue-900/60 border-blue-500/40 text-blue-300'
            }`}>
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-xs flex items-center gap-2">
                <span>CONTAGEM REGRESSIVA: ELEIÇÕES GERAIS EM {player.electionInMonths} {player.electionInMonths === 1 ? 'MÊS' : 'MESES'}</span>
                <span className="font-mono text-[10px] px-2 py-0.2 rounded bg-black/40 border border-current">
                  Aprovação Atual: {player.approvalRating}%
                </span>
              </div>
              <p className="text-[11px] opacity-90 mt-0.5">
                {player.approvalRating >= 50
                  ? `Seu governo possui aprovação majoritária (${player.approvalRating}%). A tendência eleitoral aponta para uma reeleição confortável caso a estabilidade e a economia permaneçam firmes.`
                  : `ATENÇÃO: Sua aprovação popular está abaixo de 50% (${player.approvalRating}%). Há alto risco de derrota eleitoral e perda do mandato presidencial se não promulgar medidas de alívio social.`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Alerta de Instabilidade / Risco de Golpe */}
      {player.stability <= 30 && (
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/60 text-rose-200 flex items-center gap-3 shadow-md animate-pulse">
          <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
          <div>
            <h4 className="font-bold text-xs uppercase">Alerta de Segurança Constitucional (Estabilidade: {player.stability}%)</h4>
            <p className="text-[11px] opacity-90 mt-0.5">
              A estabilidade do país está em zona de colapso. Riscos imediatos de greve geral, convulsão civil ou intervenção militar (Coup d'État). Revogue leis impopulares ou amplie investimentos sociais.
            </p>
          </div>
        </div>
      )}

      {/* Feedback Toast */}
      {feedback && (
        <div className={`p-3.5 rounded-xl flex items-start gap-2.5 text-xs font-semibold border ${
          feedback.success ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' : 'bg-rose-950/80 text-rose-300 border-rose-500/40'
        }`}>
          {feedback.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{feedback.message}</span>
        </div>
      )}


      {/* 2. Facções Nacionais de Poder */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm">
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-400" />
          Satisfação & Influência das Facções Nacionais
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(player.factions).map(([key, f]) => {
            const approvalColor = f.approval >= 65 ? 'text-emerald-400' : f.approval >= 40 ? 'text-amber-400' : 'text-rose-400';
            const barBg = f.approval >= 65 ? 'bg-emerald-500' : f.approval >= 40 ? 'bg-amber-500' : 'bg-rose-500';

            return (
              <div key={key} className="bg-[#0d1117] p-3.5 rounded-xl border border-[#30363d] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-slate-200">{f.name}</span>
                    <span className={`font-mono font-bold ${approvalColor}`}>{f.approval}%</span>
                  </div>
                  <div className="w-full bg-[#21262d] h-2 rounded-full overflow-hidden mb-2">
                    <div className={`h-full ${barBg} transition-all duration-300`} style={{ width: `${f.approval}%` }} />
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">{f.description}</p>
                </div>

                <div className="mt-2 pt-2 border-t border-[#21262d] flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>Peso no Governo:</span>
                  <strong className="text-indigo-300">{f.influence}%</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Catálogo de Leis & Decretos Nacionais */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Catálogo de Leis, Reformas & Decretos Presidenciais
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Buscar decreto..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-[#0d1117] border border-[#30363d] rounded-lg px-2.5 py-1 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />

            <div className="flex flex-wrap gap-1.5">
              {categories.map(c => (
                <button
                  key={c.id}
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedCategory(c.id);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    selectedCategory === c.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Filtros por Status (Todas, Em Vigor, Disponíveis, Bloqueadas) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#232f42] pt-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] text-slate-400 font-semibold mr-1">Status:</span>
            {[
              { id: 'ALL', label: `Todas (${state.policies.length})` },
              { id: 'ACTIVE', label: `Em Vigor (${player.activePolicies.length})` },
              { id: 'AVAILABLE', label: 'Disponíveis para Promulgar' },
              { id: 'LOCKED', label: 'Bloqueadas / Incompatíveis' },
            ].map(st => (
              <button
                key={st.id}
                onClick={() => {
                  soundManager.playClick();
                  setSelectedStatus(st.id as any);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                  selectedStatus === st.id
                    ? 'bg-blue-600 text-white border-blue-400 shadow-sm shadow-blue-950'
                    : 'bg-[#0d1117] text-slate-400 border-[#30363d] hover:bg-[#21262d] hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <span className="text-[11px] font-mono text-slate-400">
            Exibindo: <strong className="text-white">{filteredPolicies.length}</strong> de {state.policies.length} decretos
          </span>
        </div>


        {/* Grid de Políticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredPolicies.map(policy => {
            const isEnacted = player.activePolicies.includes(policy.id);

            // Incompatibilidade
            const activeIncompatibleId = (policy.incompatibleWith || []).find(incId => player.activePolicies.includes(incId));
            const activeIncompatiblePolicy = activeIncompatibleId ? state.policies.find(p => p.id === activeIncompatibleId) : undefined;

            // Requisito de estabilidade
            const hasStabilityRequirement = typeof policy.requiredStability === 'number';
            const meetsStability = !hasStabilityRequirement || player.stability >= policy.requiredStability!;

            return (
              <div
                key={policy.id}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                  isEnacted
                    ? 'bg-blue-950/20 border-blue-500/40 shadow-sm'
                    : 'bg-[#0d1117] border-[#30363d] hover:border-slate-500'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-xs text-white flex items-center gap-1.5">
                      {policy.name}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#21262d] text-slate-300 font-mono">
                      {policy.category}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 mb-2 leading-relaxed">
                    {policy.description}
                  </p>

                  <p className="text-[10px] text-slate-400 italic mb-2.5">
                    "{policy.lore}"
                  </p>

                  {/* Requisitos e Incompatibilidades */}
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {hasStabilityRequirement && (
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono flex items-center gap-1 border ${
                        meetsStability 
                          ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30' 
                          : 'bg-rose-950/60 text-rose-300 border-rose-500/40 font-bold'
                      }`}>
                        <ShieldAlert className="w-2.5 h-2.5" />
                        Estabilidade mín: {policy.requiredStability}%
                      </span>
                    )}

                    {activeIncompatiblePolicy && !isEnacted && (
                      <span className="text-[9px] px-2 py-0.5 rounded-full font-mono flex items-center gap-1 border bg-amber-950/60 text-amber-300 border-amber-500/40 font-bold">
                        <Ban className="w-2.5 h-2.5" />
                        Conflito: {activeIncompatiblePolicy.name}
                      </span>
                    )}
                  </div>

                  {/* Efeitos previstos */}
                  <div className="bg-[#161b22] p-2 rounded-lg border border-[#30363d] text-[10px] text-slate-300 space-y-0.5 mb-3 font-mono">
                    {policy.effects.gdpGrowthDelta && (
                      <div className="text-emerald-400">
                        PIB: {policy.effects.gdpGrowthDelta > 0 ? `+${policy.effects.gdpGrowthDelta}%` : `${policy.effects.gdpGrowthDelta}%`}
                      </div>
                    )}
                    {policy.effects.stabilityDelta && (
                      <div className="text-blue-300">
                        Estabilidade: {policy.effects.stabilityDelta > 0 ? `+${policy.effects.stabilityDelta}` : policy.effects.stabilityDelta} pts
                      </div>
                    )}
                    {policy.effects.corruptionDelta && (
                      <div className="text-indigo-300">
                        Corrupção: {policy.effects.corruptionDelta > 0 ? `+${policy.effects.corruptionDelta}` : policy.effects.corruptionDelta} pts
                      </div>
                    )}
                    {policy.effects.pressFreedomDelta && (
                      <div className="text-cyan-300">
                        Imprensa: {policy.effects.pressFreedomDelta > 0 ? `+${policy.effects.pressFreedomDelta}` : policy.effects.pressFreedomDelta} pts
                      </div>
                    )}
                    {policy.effects.civilLibertiesDelta && (
                      <div className="text-purple-300">
                        Libertades Civis: {policy.effects.civilLibertiesDelta > 0 ? `+${policy.effects.civilLibertiesDelta}` : policy.effects.civilLibertiesDelta} pts
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#21262d]">
                  <div className="text-[10px] text-slate-400 font-mono">
                    Custo: ${policy.upfrontCost}B (Recorrente: ${policy.annualCost}B/ano)
                  </div>

                  <button
                    onClick={() => handleToggle(policy.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase transition ${
                      isEnacted
                        ? 'bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-500/40'
                        : (!meetsStability || activeIncompatiblePolicy)
                          ? 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
                          : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm active:scale-95'
                    }`}
                  >
                    {isEnacted ? 'Revogar Lei' : 'Promulgar'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

