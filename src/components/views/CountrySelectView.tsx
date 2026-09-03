import React, { useState, useMemo } from 'react';
import { useGame } from '../../context/GameContext';
import { 
  Globe2, 
  Shield, 
  DollarSign, 
  Users, 
  Play, 
  Search, 
  Swords, 
  ChevronRight,
  Cpu,
  Wheat,
  ShieldAlert,
  TrendingDown,
  Compass,
  Target,
  Award
} from 'lucide-react';
import { formatCurrency, formatPopulation } from '../../utils/formatters';
import { Flag } from '../common/Flag';
import { soundManager } from '../../utils/audio';
import { SCENARIOS_CATALOG } from '../../data/scenarios';
import { GameDifficulty } from '../../types/game';

const SCENARIO_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe2,
  ShieldAlert,
  Cpu,
  Wheat,
  TrendingDown,
};

const QUICK_START_COUNTRIES = [
  { id: 'BRA', name: 'Brasil', role: 'Potência Regional', tag: 'Agrícola & Mercosul', color: 'border-emerald-500/40 text-emerald-300 bg-emerald-950/40' },
  { id: 'USA', name: 'Estados Unidos', role: 'Superpotência Global', tag: 'Dólar & OTAN', color: 'border-blue-500/40 text-blue-300 bg-blue-950/40' },
  { id: 'CHN', name: 'China', role: 'Gigante Tecnológico', tag: 'Manufatura & BRICS+', color: 'border-amber-500/40 text-amber-300 bg-amber-950/40' },
  { id: 'DEU', name: 'Alemanha', role: 'Motor Industrial', tag: 'Líder da UE', color: 'border-cyan-500/40 text-cyan-300 bg-cyan-950/40' },
];

export const CountrySelectView: React.FC = () => {
  const { state, startGame } = useGame();
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('SCENARIO_2026_DEFAULT');
  const [selectedDifficulty, setSelectedDifficulty] = useState<GameDifficulty>('Normal');
  const [selectedId, setSelectedId] = useState<string>('BRA');
  const [search, setSearch] = useState<string>('');
  const [filterContinent, setFilterContinent] = useState<string>('ALL');

  const currentScenario = SCENARIOS_CATALOG.find(s => s.id === selectedScenarioId) || SCENARIOS_CATALOG[0];
  const countriesList = Object.values(state.countries);

  const filtered = countriesList.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase());
    const matchesContinent = filterContinent === 'ALL' || c.continent.toLowerCase().includes(filterContinent.toLowerCase());
    return matchesSearch && matchesContinent;
  });

  const selectedCountry = state.countries[selectedId] || countriesList[0];

  const countryTraits = useMemo(() => {
    if (!selectedCountry) return [];
    const traits: { label: string; color: string }[] = [];
    if (selectedCountry.armedForces?.nuclearWarheads > 0) {
      traits.push({ label: `Dissuasão Nuclear (${selectedCountry.armedForces.nuclearWarheads} ogivas)`, color: 'text-amber-300 bg-amber-950/80 border-amber-500/40' });
    }
    if (selectedCountry.gdp >= 10000) {
      traits.push({ label: 'Superpotência Econômica', color: 'text-emerald-300 bg-emerald-950/80 border-emerald-500/40' });
    } else if (selectedCountry.gdp >= 2000) {
      traits.push({ label: 'Grande Potência Econômica', color: 'text-emerald-300 bg-emerald-950/80 border-emerald-500/40' });
    }
    if (selectedCountry.unVetoPower) {
      traits.push({ label: 'Poder de Veto no CSNU', color: 'text-blue-300 bg-blue-950/80 border-blue-500/40' });
    }
    if (selectedCountry.alliances?.includes('NATO')) {
      traits.push({ label: 'Membro da OTAN', color: 'text-cyan-300 bg-cyan-950/80 border-cyan-500/40' });
    }
    if (selectedCountry.alliances?.includes('BRICS')) {
      traits.push({ label: 'Membro Fundador BRICS+', color: 'text-amber-300 bg-amber-950/80 border-amber-500/40' });
    }
    if (selectedCountry.alliances?.includes('EU')) {
      traits.push({ label: 'União Europeia', color: 'text-indigo-300 bg-indigo-950/80 border-indigo-500/40' });
    }
    return traits;
  }, [selectedCountry]);

  const continents = [
    { id: 'ALL', label: 'Todos' },
    { id: 'América', label: 'Américas' },
    { id: 'Europa', label: 'Europa' },
    { id: 'Ásia', label: 'Ásia' },
    { id: 'Oriente', label: 'Oriente Médio' },
    { id: 'África', label: 'África' },
  ];

  const handleSelectCountry = (id: string) => {
    soundManager.playClick();
    setSelectedId(id);
  };

  const handleSelectScenario = (scId: string) => {
    soundManager.playClick();
    setSelectedScenarioId(scId);
    const sc = SCENARIOS_CATALOG.find(s => s.id === scId);
    if (sc && sc.recommendedCountries.length > 0) {
      setSelectedId(sc.recommendedCountries[0]);
    }
  };

  const handleStartGame = () => {
    soundManager.playTurnAdvance();
    startGame(selectedCountry.id, selectedScenarioId, selectedDifficulty);
  };

  return (
    <div className="min-h-screen bg-[#090d14] text-slate-100 flex flex-col justify-between p-3 sm:p-5 md:p-6 pb-24 lg:pb-6 bg-grid-pattern selection:bg-blue-600 selection:text-white">
      {/* Header do Menu Principal */}
      <div className="max-w-7xl mx-auto w-full text-center space-y-2 mb-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#121824] border border-[#232f42] text-slate-300 text-xs font-mono tracking-wider uppercase shadow-md">
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span>SIMULADOR GEOPOLÍTICO SOBERANO • 2026</span>
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-5xl font-black text-white font-sans tracking-tight">
          PAX NULLA
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
          No peace to keep, only one to forge. Assuma o comando supremo de uma nação, conduza macroeconomia, diplomacia, guerras no front, mercados globais de commodities e enfrente crises geopolíticas.
        </p>
      </div>

      {/* 0. BARRA DE INÍCIO RÁPIDO (ARCHETYPES RECOMENDADOS) */}
      <div className="max-w-7xl mx-auto w-full mb-4 bg-[#121824] p-3 sm:p-4 rounded-2xl border border-[#232f42] shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <Award className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-white">Partida Rápida:</span>
          <span className="text-[11px] text-slate-400 hidden lg:inline">Escolha uma potência de destaque:</span>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
          {QUICK_START_COUNTRIES.map(q => {
            const isSelected = selectedId === q.id;
            return (
              <button
                key={q.id}
                onClick={() => handleSelectCountry(q.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-left transition-all active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-400 shadow-md shadow-blue-950/60 ring-1 ring-blue-400'
                    : 'bg-[#0d131f] hover:bg-[#182233] border-[#232f42] text-slate-300'
                }`}
              >
                <Flag countryId={q.id} countryName={q.name} size="sm" className="shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate leading-none">{q.name}</div>
                  <div className="text-[9px] opacity-75 truncate mt-0.5">{q.tag}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. SELETOR DE CENÁRIO E DIFICULDADE */}
      <div className="max-w-7xl mx-auto w-full mb-5 bg-[#121824] p-4 sm:p-5 rounded-2xl border border-[#232f42] shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3 border-b border-[#232f42] pb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-white">Escolha o Cenário Geopolítico</span>
          </div>

          {/* Seletor de Dificuldade */}
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-slate-400 font-semibold mr-1">Dificuldade:</span>
              {(['Normal', 'Realista', 'Crise Global'] as const).map(diff => (
                <button
                  key={diff}
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedDifficulty(diff);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition border cursor-pointer ${
                    selectedDifficulty === diff
                      ? diff === 'Crise Global'
                        ? 'bg-rose-950 text-rose-300 border-rose-500 shadow-sm shadow-rose-950/60'
                        : diff === 'Realista'
                        ? 'bg-amber-950 text-amber-300 border-amber-500 shadow-sm shadow-amber-950/60'
                        : 'bg-blue-600 text-white border-blue-400 shadow-sm shadow-blue-950/60'
                      : 'bg-[#0d131f] text-slate-400 border-[#232f42] hover:bg-[#182233]'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Explicação da Dificuldade */}
        <div className="text-[11px] text-slate-400 mb-3.5 flex items-center gap-1.5">
          <span className="font-semibold text-slate-300">Modo {selectedDifficulty}:</span>
          <span>
            {selectedDifficulty === 'Normal' && 'Simulação balanceada, crescimento econômico estável e agressividade moderada da IA.'}
            {selectedDifficulty === 'Realista' && 'Alta volatilidade fiscal, tensões severas nas rotas marítimas e IA assertiva em guerras.'}
            {selectedDifficulty === 'Crise Global' && 'DEFCON inicial elevado, escassez simultânea de commodities e eventos de emergência frequentes.'}
          </span>
        </div>

        {/* Cards dos Cenários */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {SCENARIOS_CATALOG.map(sc => {
            const isSelected = selectedScenarioId === sc.id;
            const Icon = SCENARIO_ICONS[sc.iconName] || Globe2;

            return (
              <button
                key={sc.id}
                onClick={() => handleSelectScenario(sc.id)}
                className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-[#182233] border-blue-500 shadow-lg shadow-blue-950/40 ring-1 ring-blue-500/60'
                    : 'bg-[#0d131f] border-[#232f42] hover:border-slate-500 hover:bg-[#151e2e]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className={`p-1.5 rounded-lg border ${isSelected ? 'bg-blue-600 border-blue-400 text-white' : 'bg-[#121824] border-[#232f42] text-slate-400'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold bg-[#121824] text-slate-300 border border-[#232f42]">
                      {sc.difficulty}
                    </span>
                  </div>
                  <div className="font-bold text-xs text-white leading-snug">{sc.name}</div>
                  <p className="text-[10px] text-slate-400 leading-tight mt-1 line-clamp-2">{sc.tagline}</p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#232f42] flex items-center justify-between text-[9px] text-slate-400">
                  <span>Recomendados:</span>
                  <span className="font-mono text-cyan-300 font-semibold">{sc.recommendedCountries.slice(0, 3).join(', ')}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Resumo do Cenário Ativo */}
        <div className="mt-4 p-3.5 rounded-xl bg-[#0d131f] border border-[#232f42] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5 max-w-3xl">
            <span className="font-bold text-white block text-xs">{currentScenario.name}: {currentScenario.tagline}</span>
            <p className="text-slate-400 text-[11px] leading-relaxed">{currentScenario.lore}</p>
          </div>
          {currentScenario.specialVictoryCondition && (
            <div className="bg-[#121824] px-3 py-1.5 rounded-lg border border-amber-500/40 text-amber-300 text-[10px] font-mono flex items-center gap-1.5 shrink-0">
              <Target className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{currentScenario.specialVictoryCondition}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. GRID PRINCIPAL: SELEÇÃO DE PAÍS E DOSSIÊ */}
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch flex-1">
        {/* Painel Esquerdo: Busca, Filtros e Lista de Países (7 Colunas) */}
        <div className="lg:col-span-7 bg-[#121824] border border-[#232f42] rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col min-h-[460px] lg:min-h-[500px]">
          {/* Barra de Busca e Filtros */}
          <div className="space-y-2.5 mb-3.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                role="searchbox"
                aria-label="Buscar país por nome ou código"
                placeholder="Buscar país por nome ou código (ex: Brasil, USA, China, Japão)..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-[#0d131f] border border-[#232f42] rounded-xl pl-10 pr-4 py-2.5 min-h-[44px] text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition"
              />
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por continente">
                {continents.map(c => (
                  <button
                    key={c.id}
                    onClick={() => {
                      soundManager.playClick();
                      setFilterContinent(c.id);
                    }}
                    aria-pressed={filterContinent === c.id}
                    className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-400 ${
                      filterContinent === c.id
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 bg-[#0d131f] hover:bg-[#182233] border border-[#232f42]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums" role="status" aria-live="polite">
                {filtered.length} {filtered.length === 1 ? 'nação' : 'nações'}
              </span>
            </div>
          </div>

          {/* Lista Rolável de Países */}
          {filtered.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-12 text-center" role="status">
              <Globe2 className="w-8 h-8 text-slate-600" aria-hidden="true" />
              <p className="text-sm font-bold text-slate-300">Nenhuma nação encontrada</p>
              <p className="text-xs text-slate-400 max-w-xs">Ajuste a busca ou o filtro de continente para ver mais países jogáveis.</p>
              <button
                onClick={() => { soundManager.playClick(); setSearch(''); setFilterContinent('ALL'); }}
                className="mt-2 px-4 py-2 min-h-[44px] rounded-xl bg-[#182233] hover:bg-[#223047] border border-[#232f42] text-xs font-bold text-slate-200 transition active:scale-95"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar max-h-[380px] lg:max-h-none" role="listbox" aria-label="Países jogáveis" aria-activedescendant={`country-option-${selectedId}`}>
            {filtered.map(c => {
              const isSelected = selectedId === c.id;
              const isRecommended = currentScenario.recommendedCountries.includes(c.id);

              return (
                <button
                  key={c.id}
                  id={`country-option-${c.id}`}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelectCountry(c.id)}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-400 ${
                    isSelected
                      ? 'bg-[#182233] border-blue-500 text-white shadow-md ring-1 ring-blue-500/50'
                      : 'bg-[#0d131f] border-[#232f42] text-slate-300 hover:border-slate-500 hover:bg-[#141b29]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Flag countryId={c.id} countryName={c.name} size="md" className="shadow-sm shrink-0" />
                    <div>
                      <div className="font-bold text-xs flex items-center gap-1.5">
                        <span>{c.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">({c.id})</span>
                        {isRecommended && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-amber-950/80 text-amber-300 border border-amber-500/40 font-mono font-bold">
                            Destaque
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {c.regimeType} • {c.continent}
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-3 shrink-0">
                    <div>
                      <div className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                        {formatCurrency(c.gdp)}
                      </div>
                      <div className="text-[10px] text-slate-400 tabular-nums">
                        Pop: {formatPopulation(c.population)}
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-blue-400' : 'text-slate-600'}`} />
                  </div>
                </button>
              );
            })}
          </div>
          )}
        </div>

        {/* Painel Direito: Dossiê e Lançamento do País Selecionado (5 Colunas) */}
        {selectedCountry && (
          <div className="lg:col-span-5 bg-[#121824] border border-[#232f42] rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col justify-between min-h-[460px] lg:min-h-[500px]">
            <div>
              {/* Cabeçalho do Dossiê */}
              <div className="flex items-center gap-3.5 pb-3.5 border-b border-[#232f42]">
                <Flag countryId={selectedCountry.id} countryName={selectedCountry.name} size="xl" className="shadow-lg shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-white font-sans truncate">{selectedCountry.name}</h2>
                  <p className="text-xs text-slate-400 truncate">{selectedCountry.formalName}</p>
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#0d131f] text-slate-200 border border-[#232f42] font-mono font-semibold">
                      {selectedCountry.regimeType}
                    </span>
                    {countryTraits.map(t => (
                      <span key={t.label} className={`text-[10px] px-2 py-0.5 rounded-md border font-semibold ${t.color}`}>
                        {t.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Informações Estatísticas do País */}
              <div className="grid grid-cols-2 gap-2.5 my-3.5">
                <div className="bg-[#0d131f] p-3 rounded-xl border border-[#232f42]">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                    <DollarSign className="w-3 h-3 text-emerald-400 shrink-0" /> PIB Nominal
                  </div>
                  <div className="text-sm font-mono font-bold text-white mt-1 tabular-nums">
                    {formatCurrency(selectedCountry.gdp)}
                  </div>
                  <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">Crescimento: +{selectedCountry.gdpGrowth}%</div>
                </div>

                <div className="bg-[#0d131f] p-3 rounded-xl border border-[#232f42]">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                    <Users className="w-3 h-3 text-blue-400 shrink-0" /> População
                  </div>
                  <div className="text-sm font-mono font-bold text-white mt-1 tabular-nums">
                    {formatPopulation(selectedCountry.population)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">IDH: {selectedCountry.hdi}</div>
                </div>

                <div className="bg-[#0d131f] p-3 rounded-xl border border-[#232f42]">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                    <Swords className="w-3 h-3 text-rose-400 shrink-0" /> Forças Ativas
                  </div>
                  <div className="text-sm font-mono font-bold text-white mt-1 tabular-nums">
                    {selectedCountry.armedForces?.activePersonnel?.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{selectedCountry.armedForces?.armyDivisions} Divisões</div>
                </div>

                <div className="bg-[#0d131f] p-3 rounded-xl border border-[#232f42]">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                    <Shield className="w-3 h-3 text-indigo-400 shrink-0" /> Estabilidade
                  </div>
                  <div className="text-sm font-mono font-bold text-blue-300 mt-1 tabular-nums">
                    {selectedCountry.stability}%
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Aprovação: {selectedCountry.approvalRating}%</div>
                </div>
              </div>

              {/* Alianças Ativas */}
              <div className="bg-[#0d131f] p-3 rounded-xl border border-[#232f42] text-xs">
                <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1.5 flex items-center gap-1">
                  <Globe2 className="w-3 h-3 text-cyan-400 shrink-0" /> Alianças & Blocos
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedCountry.alliances && selectedCountry.alliances.length > 0 ? (
                    selectedCountry.alliances.map(a => (
                      <span key={a} className="px-2 py-0.5 rounded-md bg-[#182233] text-slate-200 border border-[#232f42] text-[10px] font-bold font-mono">
                        {a}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 italic text-[10px]">País Não-Alinhado</span>
                  )}
                </div>
              </div>
            </div>

            {/* Botão de Início de Partida */}
            <button
              onClick={handleStartGame}
              aria-label={`Iniciar partida como ${selectedCountry.name} no modo ${selectedDifficulty}`}
              className="w-full mt-4 py-3.5 px-6 min-h-[52px] rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-950/60 border border-blue-400/40 hidden lg:flex items-center justify-center gap-2.5 transition-all duration-150 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span className="truncate">ASSUMIR LIDERANÇA DE {selectedCountry.name.toUpperCase()} ({selectedDifficulty.toUpperCase()})</span>
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-slate-400 font-mono mt-4">
        Pax Nulla • Motor Geopolítico, Macroeconômico e Militar Soberano
      </div>

      {/* Barra fixa de início no mobile — elimina a necessidade de rolar até o dossiê */}
      {selectedCountry && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0d131f]/95 backdrop-blur-md border-t border-[#232f42] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <button
            onClick={handleStartGame}
            aria-label={`Iniciar partida como ${selectedCountry.name} no modo ${selectedDifficulty}`}
            className="w-full py-3.5 px-4 min-h-[52px] rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider shadow-lg border border-blue-400/40 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
            <span className="truncate">ASSUMIR {selectedCountry.name.toUpperCase()} • {selectedDifficulty.toUpperCase()}</span>
          </button>
        </div>
      )}
    </div>
  );
};

