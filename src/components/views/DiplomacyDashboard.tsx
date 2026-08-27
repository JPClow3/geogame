import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { 
  Globe2, 
  ShieldAlert, 
  HeartHandshake, 
  Ban, 
  Search, 
  Award, 
  ExternalLink,
  Vote,
  FilePlus,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  Scale,
  History,
  Shield,
  Eye,
  TrendingUp,
  LogOut,
  LogIn
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { Flag } from '../common/Flag';
import { soundManager } from '../../utils/audio';
import { UNResolutionCategory } from '../../types/diplomacy';

export const DiplomacyDashboard: React.FC = () => {
  const { 
    state, 
    setSelectedTargetCountry, 
    voteUNResolution, 
    proposeUNResolution,
    joinAlliance,
    leaveAlliance 
  } = useGame();
  const player = state.countries[state.playerCountryId];
  const [subTab, setSubTab] = useState<'bilateral' | 'un' | 'alliances' | 'sanctions' | 'history'>('bilateral');
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'ALLIES' | 'FRIENDLY' | 'NEUTRAL' | 'HOSTILE'>('ALL');

  // Form de Proposta de Resolução ONU
  const [resTitle, setResTitle] = useState('');
  const [resCategory, setResCategory] = useState<UNResolutionCategory>('Paz');
  const [resDesc, setResDesc] = useState('');
  const [resTargetId, setResTargetId] = useState('RUS');

  if (!player) return null;

  const isP5Member = ['USA', 'RUS', 'CHN', 'GBR', 'FRA'].includes(player.id);
  const allCountries = Object.values(state.countries).filter(c => c.id !== player.id);

  const filteredCountries = allCountries.filter(c => {
    const rel = state.relations[player.id]?.[c.id] ?? 0;
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (filterType === 'ALLIES') return rel >= 50;
    if (filterType === 'FRIENDLY') return rel >= 15 && rel < 50;
    if (filterType === 'NEUTRAL') return rel >= -20 && rel < 15;
    if (filterType === 'HOSTILE') return rel < -20;
    return true;
  });

  const handleSubTab = (tab: 'bilateral' | 'un' | 'alliances' | 'sanctions' | 'history') => {
    soundManager.playClick();
    setSubTab(tab);
  };


  const handleProposeResolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim() || !resDesc.trim()) return;

    proposeUNResolution(
      resTitle,
      resCategory,
      resDesc,
      {
        sanctionTarget: resCategory === 'Sanções',
        forcePeaceTarget: resCategory === 'Paz',
        globalTensionDelta: -5,
      },
      resCategory === 'Sanções' || resCategory === 'Paz' ? resTargetId : undefined
    );

    setResTitle('');
    setResDesc('');
  };

  return (
    <div className="p-5 space-y-6 overflow-y-auto max-h-[calc(100vh-80px)] custom-scrollbar">
      {/* 1. Header Diplomático & Resumo de Prestígio */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400 uppercase font-semibold flex items-center gap-1.5 font-mono">
            <Globe2 className="w-4 h-4 text-blue-400" />
            CHANCELARIA SOBERANA & MINISTÉRIO DAS RELAÇÕES EXTERIORES
          </div>
          <h2 className="text-xl font-bold text-white mt-1 font-sans">
            Corpo Diplomático & Geopolítica Multilateral
          </h2>
          <p className="text-xs text-slate-400">
            Gerencie embaixadas, alianças multilaterais, tratados de comércio, sanções e o Conselho de Segurança da ONU.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#0d1117] px-3.5 py-2 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Prestígio Geopolítico</div>
            <div className="text-base font-mono font-bold text-blue-300">{player.influenceScore} / 100</div>
          </div>
          {isP5Member && (
            <div className="bg-amber-950/80 px-3.5 py-2 rounded-xl border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 font-mono shadow-sm">
              <Award className="w-4 h-4 text-amber-400" />
              <span>MEMBRO PERMANENTE P5 (COM DIREITO A VETO)</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Navegação por Sub-abas */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#30363d] pb-2">
        <button
          onClick={() => handleSubTab('bilateral')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
            subTab === 'bilateral'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#161b22]'
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          <span>Relações Bilaterais</span>
        </button>

        <button
          onClick={() => handleSubTab('un')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
            subTab === 'un'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#161b22]'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>Conselho da ONU & Tratados ({(state.unResolutions || []).length})</span>
        </button>

        <button
          onClick={() => handleSubTab('alliances')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
            subTab === 'alliances'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#161b22]'
          }`}
        >
          <Globe2 className="w-4 h-4" />
          <span>Blocos & Alianças ({Object.keys(state.alliances || {}).length})</span>
        </button>

        <button
          onClick={() => handleSubTab('sanctions')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
            subTab === 'sanctions'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#161b22]'
          }`}
        >
          <Ban className="w-4 h-4" />
          <span>Sanções Internacionais ({player.sanctionsImposedOn.length})</span>
        </button>

        <button
          onClick={() => handleSubTab('history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
            subTab === 'history'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#161b22]'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Histórico Diplomático ({(state.diplomaticLog || []).length})</span>
        </button>
      </div>

      {/* 3. Sub-Aba: Relações Bilaterais */}
      {subTab === 'bilateral' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#161b22] p-3 rounded-xl border border-[#30363d]">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filtrar por país ou código ISO..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl pl-10 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs">
              {(['ALL', 'ALLIES', 'FRIENDLY', 'NEUTRAL', 'HOSTILE'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => {
                    soundManager.playClick();
                    setFilterType(f);
                  }}
                  className={`px-3 py-1 rounded-lg font-semibold transition ${
                    filterType === f
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d]'
                  }`}
                >
                  {f === 'ALL' ? 'Todos' : f === 'ALLIES' ? 'Aliados' : f === 'FRIENDLY' ? 'Amigáveis' : f === 'NEUTRAL' ? 'Neutros' : 'Hostis'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCountries.map(c => {
              const score = state.relations[player.id]?.[c.id] ?? 0;
              const isAtWar = player.atWarWith?.includes(c.id);
              const scoreColor = score >= 50 ? 'text-emerald-400' : score >= 15 ? 'text-blue-300' : score >= -20 ? 'text-slate-300' : score >= -60 ? 'text-amber-400' : 'text-rose-500';
              const bilateral = state.bilateralRelations?.[player.id]?.[c.id];
              const treaties = bilateral?.treaties || [];
              const tradeVol = bilateral?.tradeVolume ?? 10;
              const intelLvl = bilateral?.intelNetworkLevel ?? 25;
              const grievances = bilateral?.historicalGrievances || [];

              return (
                <div
                  key={c.id}
                  className="bg-[#161b22] p-4 rounded-xl border border-[#30363d] hover:border-slate-500 transition shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <Flag countryId={c.id} countryName={c.name} size="md" />
                        <div>
                          <div className="font-bold text-xs text-white">{c.name}</div>
                          <div className="text-[10px] text-slate-400">{c.regimeType} • {c.id}</div>
                        </div>
                      </div>
                      <span className={`text-xs font-mono font-bold ${scoreColor}`}>
                        {isAtWar ? 'EM GUERRA' : `${score > 0 ? `+${score}` : score} pts`}
                      </span>
                    </div>

                    {/* Tratados Ativos & Badges */}
                    <div className="flex flex-wrap gap-1 mb-2">
                      {treaties.map(t => (
                        <span key={t} className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/40">
                          {t === 'FTA' ? 'TLC / Livre Comércio' : t === 'DEFENSE_PACT' ? 'Pacto Defensivo' : 'Não-Agressão'}
                        </span>
                      ))}
                      {bilateral?.embargo && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/40">
                          EMBARGO ATIVO
                        </span>
                      )}
                      {grievances.length > 0 && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/40" title={grievances.join('\n')}>
                          {grievances.length} Queixa(s)
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 text-[11px] text-slate-400 my-2 bg-[#0d1117] p-2 rounded-lg border border-[#21262d]">
                      <div className="flex justify-between">
                        <span>Fluxo Comercial:</span>
                        <span className="font-mono text-slate-200 flex items-center gap-1">
                          <TrendingUp className="w-3 h-3 text-emerald-400" />
                          ${tradeVol}B / ano
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Rede de Inteligência:</span>
                        <span className="font-mono text-slate-200 flex items-center gap-1">
                          <Eye className="w-3 h-3 text-indigo-400" />
                          {intelLvl}% HUMINT
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>PIB Nominal:</span>
                        <span className="font-mono text-slate-200">{formatCurrency(c.gdp)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      soundManager.playClick();
                      setSelectedTargetCountry(c);
                    }}
                    className="w-full mt-2 py-1.5 rounded-lg bg-[#21262d] hover:bg-[#30363d] text-slate-200 border border-[#30363d] font-semibold text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <span>Abrir Dossiê & Ações</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Sub-Aba: CONSELHO DE SEGURANÇA DA ONU & RESOLUÇÕES */}
      {subTab === 'un' && (
        <div className="space-y-6">
          {/* Banner do Conselho de Segurança */}
          <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider font-mono">
                <Scale className="w-4 h-4" />
                CONSELHO DE SEGURANÇA & ASSEMBLEIA GERAL DA ONU
              </div>
              <h3 className="text-base font-bold text-white">Governança Global e Direito Internacional</h3>
              <p className="text-xs text-slate-400 max-w-2xl">
                Proponha e vote resoluções vinculantes. Os 5 Membros Permanentes (P5: EUA, Rússia, China, Reino Unido e França) possuem poder de veto soberano. Países votam autonomamente com base em seus interesses nacionais e alianças.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-semibold mr-1">Membros P5:</span>
              {['USA', 'RUS', 'CHN', 'GBR', 'FRA'].map(p5Id => (
                <div key={p5Id} className="flex items-center gap-1 bg-[#0d1117] px-2 py-1 rounded-lg border border-[#30363d] text-[11px] font-mono font-bold text-slate-200">
                  <Flag countryId={p5Id} countryName={p5Id} size="xs" />
                  <span>{p5Id}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Coluna Esquerda: Lista de Resoluções Ativas e Votação (7 Colunas) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Vote className="w-4 h-4 text-blue-400" />
                  Resoluções em Pauta no Conselho
                </h3>
                <span className="text-[11px] font-mono text-slate-400">{(state.unResolutions || []).length} resoluções</span>
              </div>

              <div className="space-y-3">
                {(state.unResolutions || []).map(res => {
                  const hasVotedFor = res.votesFor.includes(player.id);
                  const hasVotedAgainst = res.votesAgainst.includes(player.id);
                  const hasAbstained = res.votesAbstain.includes(player.id);
                  const isVetoed = res.status === 'vetoed';
                  const isPassed = res.status === 'passed';
                  const isVoting = res.status === 'voting';

                  return (
                    <div
                      key={res.id}
                      className={`bg-[#161b22] p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${
                        isPassed
                          ? 'border-emerald-500/50 bg-emerald-950/10'
                          : isVetoed
                          ? 'border-rose-600/50 bg-rose-950/10'
                          : 'border-[#30363d]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-[#0d1117] text-blue-300 border border-[#30363d]">
                            {res.category}
                          </span>

                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold font-mono border ${
                            isPassed
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                              : isVetoed
                              ? 'bg-rose-950 text-rose-300 border-rose-500/40'
                              : 'bg-amber-950 text-amber-300 border-amber-500/40 animate-pulse'
                          }`}>
                            {isPassed ? 'APROVADA & EM VIGOR' : isVetoed ? 'VETADA PELO P5' : 'EM VOTAÇÃO'}
                          </span>
                        </div>

                        <h4 className="font-bold text-xs text-white leading-snug">{res.title}</h4>
                        <p className="text-xs text-slate-300 leading-relaxed mt-1">{res.description}</p>
                        
                        <div className="text-[11px] text-slate-400 mt-2 bg-[#0d1117] p-2.5 rounded-xl border border-[#21262d]">
                          <strong className="text-slate-300">Efeitos:</strong> {res.effectDescription}
                        </div>
                      </div>

                      {/* Placar de Votos com Lista de Países */}
                      <div className="space-y-2 border-t border-[#21262d] pt-2">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <div className="flex items-center gap-3">
                            <span className="text-emerald-400 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> A Favor: {res.votesFor.length}
                            </span>
                            <span className="text-rose-400 font-bold flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" /> Contra: {res.votesAgainst.length}
                            </span>
                            <span className="text-slate-400 font-bold">
                              Abstenções: {res.votesAbstain.length}
                            </span>
                          </div>
                          {res.p5VetoedBy && (
                            <span className="text-rose-400 font-bold flex items-center gap-1">
                              <AlertOctagon className="w-3.5 h-3.5" /> Vetado por {res.p5VetoedBy}
                            </span>
                          )}
                        </div>

                        {/* Breakdown dos Votantes */}
                        <div className="flex flex-wrap gap-1 pt-1">
                          {res.votesFor.slice(0, 8).map(vId => (
                            <span key={vId} className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                              ✓ {vId}
                            </span>
                          ))}
                          {res.votesAgainst.slice(0, 8).map(vId => (
                            <span key={vId} className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-500/30">
                              ✗ {vId}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Botões de Votação (Se estiver em votação) */}
                      {isVoting && (
                        <div className="flex items-center gap-2 pt-1 border-t border-[#21262d]">
                          <button
                            onClick={() => voteUNResolution(res.id, 'FOR')}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition ${
                              hasVotedFor ? 'bg-emerald-600 text-white' : 'bg-[#0d1117] hover:bg-[#21262d] text-emerald-300 border border-emerald-500/30'
                            }`}
                          >
                            Votar A Favor
                          </button>
                          <button
                            onClick={() => voteUNResolution(res.id, 'AGAINST')}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition ${
                              hasVotedAgainst ? 'bg-rose-600 text-white' : 'bg-[#0d1117] hover:bg-[#21262d] text-rose-300 border border-rose-500/30'
                            }`}
                          >
                            Votar Contra
                          </button>
                          <button
                            onClick={() => voteUNResolution(res.id, 'ABSTAIN')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                              hasAbstained ? 'bg-slate-600 text-white' : 'bg-[#0d1117] hover:bg-[#21262d] text-slate-400 border border-[#30363d]'
                            }`}
                          >
                            Abster-se
                          </button>
                          {isP5Member && (
                            <button
                              onClick={() => voteUNResolution(res.id, 'VETO')}
                              className="px-3 py-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-200 border border-rose-500/50 text-xs font-bold font-mono transition"
                              title="Usar Prerrogativa de Veto Absoluto do Conselho de Segurança"
                            >
                              VETO P5
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Coluna Direita: Formulário de Nova Resolução (5 Colunas) */}
            <div className="lg:col-span-5 bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm space-y-4">
              <div className="border-b border-[#30363d] pb-3">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FilePlus className="w-4 h-4 text-blue-400" />
                  Apresentar Nova Resolução à ONU
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Proponha um texto diplomático para votação no Conselho de Segurança da ONU.
                </p>
              </div>

              <form onSubmit={handleProposeResolution} className="space-y-3.5 text-xs">
                <div>
                  <label className="text-slate-300 font-medium block mb-1">Categoria:</label>
                  <select
                    value={resCategory}
                    onChange={e => setResCategory(e.target.value as UNResolutionCategory)}
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  >
                    <option value="Paz">Paz & Cessar-Fogo Imediato</option>
                    <option value="Sanções">Sanções Econômicas Coletivas</option>
                    <option value="Clima">Transição Climática & Sustentabilidade</option>
                    <option value="Não-Proliferação">Não-Proliferação & Desarmamento</option>
                    <option value="Comércio">Segurança Marítima & Comércio Global</option>
                  </select>
                </div>

                {(resCategory === 'Sanções' || resCategory === 'Paz') && (
                  <div>
                    <label className="text-slate-300 font-medium block mb-1">País-Alvo:</label>
                    <select
                      value={resTargetId}
                      onChange={e => setResTargetId(e.target.value)}
                      className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                    >
                      {allCountries.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-slate-300 font-medium block mb-1">Título da Resolução:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Resolução sobre Proteção de Silos e Corredores de Grãos..."
                    value={resTitle}
                    onChange={e => setResTitle(e.target.value)}
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-medium block mb-1">Texto e Justificativa Diplomática:</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Descreva a urgência e os compromissos exigidos dos estados-membros..."
                    value={resDesc}
                    onChange={e => setResDesc(e.target.value)}
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-md transition active:scale-95"
                >
                  Protocolar no Conselho de Segurança
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 5. Sub-Aba: Blocos & Alianças */}
      {subTab === 'alliances' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.values(state.alliances).map(a => {
            const isMember = player.alliances.includes(a.id);
            const leaderId = a.leaderId || a.members[0];
            const leaderCountry = state.countries[leaderId];

            return (
              <div
                key={a.id}
                className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#30363d]">
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <span>{a.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded font-mono font-bold" style={{ backgroundColor: `${a.color}25`, color: a.color }}>
                          {a.acronym}
                        </span>
                      </h3>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 uppercase font-semibold mt-0.5">
                        <span>Tipo: {a.type}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-slate-300">
                          <Shield className="w-3 h-3 text-amber-400" />
                          Líder: {leaderCountry?.name || leaderId}
                        </span>
                      </div>
                    </div>

                    {isMember ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold font-mono">
                        ESTADO MEMBRO
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 text-[11px] font-bold font-mono">
                        NÃO MEMBRO
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 my-3 leading-relaxed">
                    {a.description}
                  </p>

                  {/* Vantagens Estruturais do Bloco */}
                  <div className="bg-[#0d1117] p-2.5 rounded-xl border border-[#21262d] mb-3 text-[11px]">
                    <span className="text-slate-400 font-semibold block mb-1">Vantagens & Benefícios do Bloco:</span>
                    <span className="text-slate-200">
                      {a.type === 'Econômico' 
                        ? `Integração tarifária e bônus de crescimento de até +${(0.05 * Math.min(6, a.members.length)).toFixed(2)}% no PIB.`
                        : a.type === 'Militar'
                        ? 'Garantia mútua de Segurança Coletiva (Art. 5º) e bônus de +5 de Prontidão Militar.'
                        : 'Estabilidade de preços nos mercados energéticos e coordenação de exportação.'}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] text-slate-400 font-semibold uppercase">Países Membros ({a.members.length}):</div>
                    <div className="flex flex-wrap gap-1.5">
                      {a.members.map(mId => {
                        const mCountry = state.countries[mId];
                        return (
                          <span
                            key={mId}
                            onClick={() => {
                              soundManager.playClick();
                              if (mCountry) setSelectedTargetCountry(mCountry);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#0d1117] hover:bg-[#21262d] text-slate-200 text-[11px] font-medium cursor-pointer transition border border-[#30363d] flex items-center gap-1.5"
                          >
                            <Flag countryId={mId} countryName={mCountry?.name} size="xs" />
                            <span>{mCountry?.name || mId}</span>
                            {mId === leaderId && <span className="text-[9px] text-amber-400 font-bold">★</span>}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Botões de Ação de Aliança */}
                <div className="mt-4 pt-3 border-t border-[#30363d] flex gap-2">
                  {isMember ? (
                    <button
                      onClick={() => leaveAlliance(a.id)}
                      className="w-full py-2 rounded-xl bg-rose-950 hover:bg-rose-900 text-rose-200 border border-rose-500/40 text-xs font-bold font-mono transition flex items-center justify-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Formalizar Saída do Bloco</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => joinAlliance(a.id)}
                      className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold font-mono shadow-md transition flex items-center justify-center gap-1.5"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Solicitar Adesão ao Bloco</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. Sub-Aba: Sanções */}
      {subTab === 'sanctions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
              <Ban className="w-4 h-4 text-amber-400" />
              Sanções Decretadas pelo seu Governo
            </h3>
            {player.sanctionsImposedOn.length > 0 ? (
              <div className="space-y-2">
                {player.sanctionsImposedOn.map(sId => {
                  const sCountry = state.countries[sId];
                  return (
                    <div key={sId} className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Flag countryId={sId} countryName={sCountry?.name} size="md" />
                        <div>
                          <div className="font-bold text-xs text-white">{sCountry?.name || sId}</div>
                          <div className="text-[10px] text-slate-400">Embargo financeiro e tecnológico ativo</div>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          soundManager.playClick();
                          if (sCountry) setSelectedTargetCountry(sCountry);
                        }}
                        className="px-3 py-1 rounded-lg bg-[#21262d] text-xs font-semibold text-slate-200 hover:text-white"
                      >
                        Gerenciar
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Nenhum país sancionado no momento.</p>
            )}
          </div>

          <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Sanções Estrangeiras contra sua Nação
            </h3>
            {player.sanctionsSufferedFrom.length > 0 ? (
              <div className="space-y-2">
                {player.sanctionsSufferedFrom.map(sId => {
                  const sCountry = state.countries[sId];
                  return (
                    <div key={sId} className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Flag countryId={sId} countryName={sCountry?.name} size="md" />
                        <div>
                          <div className="font-bold text-xs text-white">{sCountry?.name || sId}</div>
                          <div className="text-[10px] text-rose-400">Restringe exportações e investimentos</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Sua nação não sofre sanções internacionais atualmente.</p>
            )}
          </div>
        </div>
      )}

      {/* 7. Sub-Aba: Histórico Diplomático */}
      {subTab === 'history' && (
        <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#30363d] pb-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <History className="w-4 h-4 text-blue-400" />
                Registro Oficial de Atos e Tratados Diplomáticos
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Histórico cronológico completo de acordos bilaterais, tratados multilaterais, queixas diplomáticas e ações de inteligência.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {(state.diplomaticLog || []).length} registros
            </span>
          </div>

          {(state.diplomaticLog || []).length > 0 ? (
            <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
              {(state.diplomaticLog || []).map(entry => {
                const actor = state.countries[entry.actorId];
                const target = entry.targetId ? state.countries[entry.targetId] : undefined;

                return (
                  <div
                    key={entry.id}
                    className="bg-[#0d1117] p-3 rounded-xl border border-[#21262d] flex items-center justify-between gap-4 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 min-w-[90px]">
                        <Flag countryId={entry.actorId} countryName={actor?.name} size="sm" />
                        <span className="font-mono font-bold text-slate-300">{actor?.id || entry.actorId}</span>
                        {target && (
                          <>
                            <span className="text-slate-500">→</span>
                            <Flag countryId={target.id} countryName={target.name} size="sm" />
                            <span className="font-mono font-bold text-slate-300">{target.id}</span>
                          </>
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#161b22] text-blue-300 border border-[#30363d]">
                            {entry.action}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">{entry.date}</span>
                        </div>
                        <p className="text-xs text-slate-200 leading-snug">{entry.details}</p>
                      </div>
                    </div>

                    {entry.impact !== 0 && (
                      <div className={`font-mono font-bold text-xs px-2 py-1 rounded ${
                        entry.impact > 0 ? 'text-emerald-400 bg-emerald-950/40' : 'text-rose-400 bg-rose-950/40'
                      }`}>
                        {entry.impact > 0 ? `+${entry.impact}` : entry.impact}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 italic text-xs">
              Nenhum ato diplomático registrado até o momento.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

