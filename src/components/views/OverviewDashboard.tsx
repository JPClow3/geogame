import React from 'react';
import { useGame } from '../../context/GameContext';
import { 
  TrendingUp, 
  DollarSign, 
  Percent, 
  Flame, 
  Users, 
  Shield, 
  Layers, 
  Fuel, 
  Wheat, 
  Cpu, 
  Gem, 
  Zap, 
  BarChart2
} from 'lucide-react';
import { formatCurrency, formatPopulation } from '../../utils/formatters';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  AreaChart, 
  Area 
} from 'recharts';
import { Flag } from '../common/Flag';

export const OverviewDashboard: React.FC = () => {
  const { state } = useGame();
  const player = state.countries[state.playerCountryId];

  if (!player) return null;

  const resources = [
    { label: 'Petróleo & Combustíveis', val: player.strategicResources.oil, icon: Fuel, color: 'text-amber-400' },
    { label: 'Gás Natural', val: player.strategicResources.gas, icon: Zap, color: 'text-blue-400' },
    { label: 'Soberania Alimentar (Grãos)', val: player.strategicResources.agriculture, icon: Wheat, color: 'text-emerald-400' },
    { label: 'Minerais Críticos & Lítio', val: player.strategicResources.minerals, icon: Gem, color: 'text-indigo-400' },
    { label: 'Semicondutores & Microchips', val: player.strategicResources.techChips, icon: Cpu, color: 'text-purple-400' },
  ];

  const factionsList = Object.entries(player.factions);


  return (
    <div className="p-5 space-y-5 overflow-y-auto max-h-[calc(100vh-80px)] custom-scrollbar">
      {/* 1. Visão Geral Executiva do Chefe de Estado */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Flag countryId={player.id} countryName={player.name} size="xl" className="shadow-lg" />
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl md:text-2xl font-bold text-white font-sans">{player.name}</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#21262d] text-slate-300 border border-[#30363d] font-mono font-semibold">
                {player.regimeType}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Gabinete Presidencial • Chefe de Estado: <strong className="text-slate-200">{player.leaderName}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#0d1117] px-3.5 py-2 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">População</div>
            <div className="text-sm font-mono font-bold text-slate-200">{formatPopulation(player.population)}</div>
          </div>
          <div className="bg-[#0d1117] px-3.5 py-2 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Índice IDH</div>
            <div className="text-sm font-mono font-bold text-blue-300">{player.hdi}</div>
          </div>
          <div className="bg-[#0d1117] px-3.5 py-2 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Poder Global</div>
            <div className="text-sm font-mono font-bold text-amber-400">{player.influenceScore} pts</div>
          </div>
        </div>
      </div>

      {/* 2. Grid de Métricas Chave do Governo */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-[#161b22] p-3.5 rounded-xl border border-[#30363d] shadow-sm">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1 font-semibold"><TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> PIB</span>
            <span className="text-[10px] text-emerald-400 font-bold flex items-center">
              +{player.gdpGrowth}%
            </span>
          </div>
          <div className="text-lg font-mono font-bold text-white mt-1.5">{formatCurrency(player.gdp)}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">PIB/Cap: ${player.gdpPerCapita?.toLocaleString()}</div>
        </div>

        <div className="bg-[#161b22] p-3.5 rounded-xl border border-[#30363d] shadow-sm">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1 font-semibold"><DollarSign className="w-3.5 h-3.5 text-blue-400" /> Tesouro</span>
            <span className="text-[10px] text-slate-400 font-mono">Líquido</span>
          </div>
          <div className={`text-lg font-mono font-bold mt-1.5 ${player.treasury > 50 ? 'text-emerald-400' : player.treasury > 10 ? 'text-amber-400' : 'text-rose-400'}`}>
            ${player.treasury.toFixed(1)}B
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Reservas Cambiais</div>
        </div>

        <div className="bg-[#161b22] p-3.5 rounded-xl border border-[#30363d] shadow-sm">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1 font-semibold"><Percent className="w-3.5 h-3.5 text-amber-400" /> Dívida/PIB</span>
            <span className="text-[10px] text-amber-400 font-bold">{player.creditRating}</span>
          </div>
          <div className="text-lg font-mono font-bold text-slate-200 mt-1.5">{player.debtToGdp}%</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Bruta: ${player.publicDebt.toFixed(1)}B</div>
        </div>

        <div className="bg-[#161b22] p-3.5 rounded-xl border border-[#30363d] shadow-sm">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1 font-semibold"><Flame className="w-3.5 h-3.5 text-rose-400" /> Inflação</span>
            <span className="text-[10px] text-slate-400 font-mono">Anual</span>
          </div>
          <div className={`text-lg font-mono font-bold mt-1.5 ${player.inflation < 5 ? 'text-emerald-400' : player.inflation < 12 ? 'text-amber-400' : 'text-rose-400'}`}>
            {player.inflation.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Juros BC: {player.interestRate}%</div>
        </div>

        <div className="bg-[#161b22] p-3.5 rounded-xl border border-[#30363d] shadow-sm">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1 font-semibold"><Users className="w-3.5 h-3.5 text-indigo-400" /> Aprovação</span>
            <span className="text-[10px] text-indigo-400 font-mono">Popular</span>
          </div>
          <div className={`text-lg font-mono font-bold mt-1.5 ${player.approvalRating > 55 ? 'text-emerald-400' : player.approvalRating > 35 ? 'text-amber-400' : 'text-rose-400'}`}>
            {player.approvalRating}%
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Eleição em {player.electionInMonths || 'N/A'}m</div>
        </div>

        <div className="bg-[#161b22] p-3.5 rounded-xl border border-[#30363d] shadow-sm">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1 font-semibold"><Shield className="w-3.5 h-3.5 text-blue-400" /> Estabilidade</span>
            <span className="text-[10px] text-blue-400 font-mono">Ordem</span>
          </div>
          <div className={`text-lg font-mono font-bold mt-1.5 ${player.stability > 60 ? 'text-emerald-400' : player.stability > 30 ? 'text-amber-400' : 'text-rose-500 font-bold'}`}>
            {player.stability}%
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">DEFCON: {player.defcon}</div>
        </div>
      </div>

      {/* 3. Recursos Estratégicos & Autossuficiência */}
      <div className="bg-[#161b22] p-4 rounded-2xl border border-[#30363d] shadow-sm">
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-400" />
          Balanço de Recursos Estratégicos & Soberania
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {resources.map((res, i) => {
            const Icon = res.icon;
            const isDeficit = res.val < 0;
            return (
              <div key={i} className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
                    <Icon className={`w-3.5 h-3.5 ${res.color}`} />
                    <span className="truncate">{res.label}</span>
                  </span>
                  <span className={`text-xs font-mono font-bold ${isDeficit ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {res.val > 0 ? `+${res.val}` : res.val}
                  </span>
                </div>

                <div className="w-full bg-[#21262d] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${isDeficit ? 'bg-rose-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min(100, Math.max(10, Math.abs(res.val)))}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400 mt-1.5 text-right">
                  {isDeficit ? 'Dependência Externa' : 'Superávit / Exportador'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Gráficos de Evolução Histórica (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Gráfico 1: PIB vs Dívida Pública */}
        <div className="bg-[#161b22] p-4 rounded-2xl border border-[#30363d] shadow-sm">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
              Trajetória do PIB vs Dívida Pública ($B)
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={state.history}>
                <defs>
                  <linearGradient id="gdpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="debtGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
                <XAxis dataKey="dateLabel" stroke="#484f58" tick={{ fontSize: 10 }} />
                <YAxis stroke="#484f58" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', borderRadius: '10px', fontSize: '11px' }} />
                <Area type="monotone" dataKey="gdp" name="PIB ($B)" stroke="#10b981" fillOpacity={1} fill="url(#gdpGrad)" />
                <Area type="monotone" dataKey="publicDebt" name="Dívida ($B)" stroke="#f59e0b" fillOpacity={1} fill="url(#debtGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Estabilidade vs Aprovação Popular */}
        <div className="bg-[#161b22] p-4 rounded-2xl border border-[#30363d] shadow-sm">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-blue-400" />
              Estabilidade Nacional vs Aprovação Popular (%)
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={state.history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
                <XAxis dataKey="dateLabel" stroke="#484f58" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} stroke="#484f58" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', borderRadius: '10px', fontSize: '11px' }} />
                <Line type="monotone" dataKey="stability" name="Estabilidade (%)" stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="approval" name="Aprovação (%)" stroke="#818cf8" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 5. Painel de Facções de Poder */}
      <div className="bg-[#161b22] p-4 rounded-2xl border border-[#30363d] shadow-sm">
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-400" />
          Apoio Político das Facções Nacionais de Poder
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {factionsList.map(([key, f]) => {
            const approvalColor = f.approval >= 65 ? 'text-emerald-400' : f.approval >= 40 ? 'text-amber-400' : 'text-rose-400';
            const barBg = f.approval >= 65 ? 'bg-emerald-500' : f.approval >= 40 ? 'bg-amber-500' : 'bg-rose-500';

            return (
              <div key={key} className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-200">{f.name}</span>
                  <span className={`font-mono font-bold ${approvalColor}`}>{f.approval}%</span>
                </div>
                <div className="w-full bg-[#21262d] h-2 rounded-full overflow-hidden mb-1.5">
                  <div className={`h-full ${barBg} transition-all duration-300`} style={{ width: `${f.approval}%` }} />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="truncate">{f.description}</span>
                  <span className="font-mono text-slate-300">Peso: {f.influence}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
