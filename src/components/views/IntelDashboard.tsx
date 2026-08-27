import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { 
  Radio, 
  Award, 
  Scale
} from 'lucide-react';
import { formatCurrency, formatPopulation } from '../../utils/formatters';
import { calculateMilitaryPowerScore } from '../../engine/militaryEngine';
import { Flag } from '../common/Flag';
import { soundManager } from '../../utils/audio';

export const IntelDashboard: React.FC = () => {
  const { state, setSelectedTargetCountry } = useGame();
  const player = state.countries[state.playerCountryId];
  const [rankingTab, setRankingTab] = useState<'gdp' | 'military' | 'stability'>('gdp');
  const [compareId, setCompareId] = useState<string>('USA');

  if (!player) return null;

  const countriesList = Object.values(state.countries);

  const topGdp = [...countriesList].sort((a, b) => b.gdp - a.gdp).slice(0, 15);
  const topMilitary = [...countriesList].sort((a, b) => calculateMilitaryPowerScore(b) - calculateMilitaryPowerScore(a)).slice(0, 15);
  const topStability = [...countriesList].sort((a, b) => b.stability - a.stability).slice(0, 15);

  const compareCountry = state.countries[compareId] || state.countries['USA'] || countriesList[0];

  return (
    <div className="p-5 space-y-6 overflow-y-auto max-h-[calc(100vh-80px)] custom-scrollbar">
      {/* 1. Header de Inteligência Global */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-blue-400 uppercase font-semibold flex items-center gap-1.5 font-mono">
            <Radio className="w-4 h-4 text-blue-400 animate-pulse" />
            AGÊNCIA NACIONAL DE INTELIGÊNCIA & DADOS GLOBAIS
          </div>
          <h2 className="text-xl font-bold text-white mt-1 font-sans">
            Relatório de Inteligência Estratégica & Rankings
          </h2>
          <p className="text-xs text-slate-400">
            Acompanhe o balanço de poder entre superpotências, comparações bilaterais e wire de espionagem.
          </p>
        </div>
      </div>

      {/* 2. Ferramenta de Comparação Bilateral Lado a Lado */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[#30363d]">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Scale className="w-4 h-4 text-blue-400" />
            Comparativo de Poder Geopolítico Lado a Lado
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Comparar sua nação com:</span>
            <select
              value={compareId}
              onChange={e => {
                soundManager.playClick();
                setCompareId(e.target.value);
              }}
              className="bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              {countriesList.filter(c => c.id !== player.id).map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.id})
                </option>
              ))}
            </select>
          </div>
        </div>

        {compareCountry && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Seu País */}
            <div className="bg-[#0d1117] p-4 rounded-xl border border-blue-500/40">
              <div className="flex items-center gap-3 pb-3 border-b border-[#30363d]">
                <Flag countryId={player.id} countryName={player.name} size="lg" />
                <div>
                  <div className="font-bold text-sm text-white">{player.name} (Seu Governo)</div>
                  <div className="text-[10px] text-blue-400">{player.regimeType} • Líder: {player.leaderName}</div>
                </div>
              </div>

              <div className="space-y-2 mt-3 text-xs">
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-slate-400">PIB Nominal:</span>
                  <span className="font-mono font-bold text-white">{formatCurrency(player.gdp)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-slate-400">Crescimento Anual:</span>
                  <span className="font-mono text-emerald-400">+{player.gdpGrowth}%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-slate-400">Dívida Pública:</span>
                  <span className="font-mono text-slate-200">{player.debtToGdp}% ({player.creditRating})</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-slate-400">Poder Militar:</span>
                  <span className="font-mono text-rose-400 font-bold">{calculateMilitaryPowerScore(player)} pts</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-slate-400">Ogivas Nucleares:</span>
                  <span className="font-mono text-amber-400">{player.armedForces?.nuclearWarheads || 0}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Estabilidade Nacional:</span>
                  <span className="font-mono text-blue-300">{player.stability}%</span>
                </div>
              </div>
            </div>

            {/* País Comparado */}
            <div className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d]">
              <div className="flex items-center justify-between pb-3 border-b border-[#30363d]">
                <div className="flex items-center gap-3">
                  <Flag countryId={compareCountry.id} countryName={compareCountry.name} size="lg" />
                  <div>
                    <div className="font-bold text-sm text-white">{compareCountry.name}</div>
                    <div className="text-[10px] text-slate-400">{compareCountry.regimeType} • {compareCountry.id}</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedTargetCountry(compareCountry);
                  }}
                  className="px-2.5 py-1 rounded bg-[#21262d] hover:bg-[#30363d] text-slate-200 text-xs font-semibold"
                >
                  Dossiê
                </button>
              </div>

              <div className="space-y-2 mt-3 text-xs">
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-slate-400">PIB Nominal:</span>
                  <span className="font-mono font-bold text-white">{formatCurrency(compareCountry.gdp)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-slate-400">Crescimento Anual:</span>
                  <span className="font-mono text-emerald-400">+{compareCountry.gdpGrowth}%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-slate-400">Dívida Pública:</span>
                  <span className="font-mono text-slate-200">{compareCountry.debtToGdp}% ({compareCountry.creditRating})</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-slate-400">Poder Militar:</span>
                  <span className="font-mono text-rose-400 font-bold">{calculateMilitaryPowerScore(compareCountry)} pts</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-slate-400">Ogivas Nucleares:</span>
                  <span className="font-mono text-amber-400">{compareCountry.armedForces?.nuclearWarheads || 0}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Relação com seu País:</span>
                  <span className="font-mono text-blue-300 font-bold">
                    {state.relations[player.id]?.[compareCountry.id] ?? 0} pts
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Tabela de Rankings Mundiais */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[#30363d]">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            Classificação Geopolítica Mundial (Top 15)
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundManager.playClick();
                setRankingTab('gdp');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                rankingTab === 'gdp' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Economia (PIB)
            </button>
            <button
              onClick={() => {
                soundManager.playClick();
                setRankingTab('military');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                rankingTab === 'military' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Poder Militar
            </button>
            <button
              onClick={() => {
                soundManager.playClick();
                setRankingTab('stability');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                rankingTab === 'stability' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Estabilidade & Ordem
            </button>
          </div>
        </div>

        {/* Tabela */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#30363d] text-slate-400 font-mono text-[11px]">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Nação</th>
                <th className="py-2.5 px-3">Regime</th>
                <th className="py-2.5 px-3 text-right">PIB Nominal</th>
                <th className="py-2.5 px-3 text-right">População</th>
                <th className="py-2.5 px-3 text-right">Poder Militar</th>
                <th className="py-2.5 px-3 text-right">Estabilidade</th>
                <th className="py-2.5 px-3 text-center">Ação</th>
              </tr>
            </thead>
            <tbody>
              {(rankingTab === 'gdp' ? topGdp : rankingTab === 'military' ? topMilitary : topStability).map((c, idx) => {
                const isPlayer = c.id === player.id;
                const mPower = calculateMilitaryPowerScore(c);

                return (
                  <tr
                    key={c.id}
                    className={`border-b border-[#21262d] transition ${
                      isPlayer ? 'bg-[#21262d] text-white font-bold' : 'hover:bg-[#161b22] text-slate-300'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-bold flex items-center gap-2">
                      <Flag countryId={c.id} countryName={c.name} size="sm" />
                      <span>{c.name}</span>
                      {isPlayer && <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.2 rounded font-mono">VOCÊ</span>}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">{c.regimeType}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-400">{formatCurrency(c.gdp)}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-400">{formatPopulation(c.population)}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-rose-400">{mPower} pts</td>
                    <td className="py-2.5 px-3 text-right font-mono text-blue-300">{c.stability}%</td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => {
                          soundManager.playClick();
                          setSelectedTargetCountry(c);
                        }}
                        className="text-[11px] text-slate-300 hover:text-white px-2 py-0.5 rounded bg-[#21262d] hover:bg-[#30363d]"
                      >
                        Ver
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
