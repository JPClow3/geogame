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
  BarChart2,
  Globe2,
  Crown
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
import { StatCard } from '../ui/StatCard';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';

export const OverviewDashboard: React.FC = () => {
  const { state } = useGame();
  const player = state.countries[state.playerCountryId];

  if (!player) return null;

  const resources = [
    { label: 'Petróleo & Combustíveis', val: player.strategicResources.oil, icon: Fuel, color: 'text-amber-400', barColor: 'bg-amber-500' },
    { label: 'Gás Natural', val: player.strategicResources.gas, icon: Zap, color: 'text-cyan-400', barColor: 'bg-cyan-500' },
    { label: 'Soberania Alimentar', val: player.strategicResources.agriculture, icon: Wheat, color: 'text-emerald-400', barColor: 'bg-emerald-500' },
    { label: 'Minerais Críticos', val: player.strategicResources.minerals, icon: Gem, color: 'text-indigo-400', barColor: 'bg-indigo-500' },
    { label: 'Semicondutores & Chips', val: player.strategicResources.techChips, icon: Cpu, color: 'text-purple-400', barColor: 'bg-purple-500' },
  ];

  const factionsList = Object.entries(player.factions);

  return (
    <div className="p-4 sm:p-5 space-y-5 overflow-y-auto max-h-[calc(100vh-80px)] custom-scrollbar">
      {/* 1. Visão Geral Executiva do Chefe de Estado */}
      <Card variant="glass" className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <Flag countryId={player.id} countryName={player.name} size="xl" className="shadow-lg shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold text-white font-sans truncate">{player.name}</h2>
              <Badge variant="secondary" className="font-mono">
                {player.regimeType}
              </Badge>
              {player.armedForces?.nuclearWarheads > 0 && (
                <Badge variant="warning" className="font-mono">
                  ☢ Potência Nuclear ({player.armedForces.nuclearWarheads})
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 truncate">
              <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Gabinete Presidencial • Chefe de Estado: <strong className="text-slate-200">{player.leaderName}</strong></span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="bg-[#0d131f] px-3.5 py-2 rounded-xl border border-[#232f42] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">População</div>
            <div className="text-sm font-mono font-bold text-slate-200 tabular-nums">{formatPopulation(player.population)}</div>
          </div>
          <div className="bg-[#0d131f] px-3.5 py-2 rounded-xl border border-[#232f42] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Índice IDH</div>
            <div className="text-sm font-mono font-bold text-blue-300 tabular-nums">{player.hdi}</div>
          </div>
          <div className="bg-[#0d131f] px-3.5 py-2 rounded-xl border border-[#232f42] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Poder Global</div>
            <div className="text-sm font-mono font-bold text-amber-400 tabular-nums">{player.influenceScore} pts</div>
          </div>
        </div>
      </Card>

      {/* 2. Grid de Métricas Chave do Governo */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          title="PIB Nominal"
          value={formatCurrency(player.gdp)}
          subtitle={`PIB/Cap: $${player.gdpPerCapita?.toLocaleString()}`}
          icon={TrendingUp}
          delta={{ value: `${player.gdpGrowth > 0 ? `+${player.gdpGrowth}%` : `${player.gdpGrowth}%`}`, isPositive: player.gdpGrowth >= 0 }}
          variant="emerald"
        />

        <StatCard
          title="Tesouro"
          value={`$${player.treasury.toFixed(1)}B`}
          subtitle="Reservas Cambiais"
          icon={DollarSign}
          delta={{ value: 'Líquido', isPositive: player.treasury > 20 }}
          variant="blue"
        />

        <StatCard
          title="Dívida / PIB"
          value={`${player.debtToGdp}%`}
          subtitle={`Bruta: $${player.publicDebt.toFixed(1)}B`}
          icon={Percent}
          delta={{ value: player.creditRating, isPositive: player.debtToGdp < 70 }}
          variant="amber"
        />

        <StatCard
          title="Inflação"
          value={`${player.inflation.toFixed(1)}%`}
          subtitle={`Juros BC: ${player.interestRate}%`}
          icon={Flame}
          delta={{ value: 'Anual', isPositive: player.inflation < 6 }}
          variant="rose"
        />

        <StatCard
          title="Aprovação"
          value={`${player.approvalRating}%`}
          subtitle={`Eleição em ${player.electionInMonths || 'N/A'}m`}
          icon={Users}
          delta={{ value: 'Popular', isPositive: player.approvalRating > 50 }}
          variant="purple"
        />

        <StatCard
          title="Estabilidade"
          value={`${player.stability}%`}
          subtitle={`DEFCON: ${player.defcon}`}
          icon={Shield}
          delta={{ value: 'Ordem', isPositive: player.stability > 50 }}
          variant="default"
        />
      </div>



      {/* 3. Recursos Estratégicos & Autossuficiência */}
      <Card variant="glass" className="p-4">
        <CardHeader className="p-0 pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-xs uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            Balanço de Recursos Estratégicos & Soberania
          </CardTitle>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {resources.map((res, i) => {
            const Icon = res.icon;
            const isDeficit = res.val < 0;
            return (
              <div key={i} className="bg-[#0d131f] p-3 rounded-xl border border-[#232f42] flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold min-w-0">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${res.color}`} />
                    <span className="truncate">{res.label}</span>
                  </span>
                  <span className={`text-xs font-mono font-bold shrink-0 ml-1.5 tabular-nums ${isDeficit ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {res.val > 0 ? `+${res.val}` : res.val}
                  </span>
                </div>

                <div className="w-full bg-[#182233] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${isDeficit ? 'bg-rose-500' : res.barColor}`}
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
      </Card>

      {/* 4. Gráficos de Evolução Histórica (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Gráfico 1: PIB vs Dívida Pública */}
        <Card variant="glass" className="p-4">
          <CardHeader className="p-0 pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-xs uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
              Trajetória do PIB vs Dívida Pública ($B)
            </CardTitle>
          </CardHeader>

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
                <CartesianGrid strokeDasharray="3 3" stroke="#182233" />
                <XAxis dataKey="dateLabel" stroke="#4a5568" tick={{ fontSize: 10 }} />
                <YAxis stroke="#4a5568" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#121824', borderColor: '#232f42', borderRadius: '10px', fontSize: '11px' }} />
                <Area type="monotone" dataKey="gdp" name="PIB ($B)" stroke="#10b981" fillOpacity={1} fill="url(#gdpGrad)" />
                <Area type="monotone" dataKey="publicDebt" name="Dívida ($B)" stroke="#f59e0b" fillOpacity={1} fill="url(#debtGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Gráfico 2: Estabilidade vs Aprovação Popular */}
        <Card variant="glass" className="p-4">
          <CardHeader className="p-0 pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-xs uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-400" />
              Estabilidade Nacional vs Aprovação Popular (%)
            </CardTitle>
          </CardHeader>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={state.history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#182233" />
                <XAxis dataKey="dateLabel" stroke="#4a5568" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} stroke="#4a5568" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#121824', borderColor: '#232f42', borderRadius: '10px', fontSize: '11px' }} />
                <Line type="monotone" dataKey="stability" name="Estabilidade (%)" stroke="#3b82f6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="approval" name="Aprovação (%)" stroke="#818cf8" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* 5. Painel de Facções de Poder */}
      <Card variant="glass" className="p-4">
        <CardHeader className="p-0 pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-xs uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            Apoio Político das Facções Nacionais de Poder
          </CardTitle>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {factionsList.map(([key, f]) => {
            const approvalColor = f.approval >= 65 ? 'text-emerald-400' : f.approval >= 40 ? 'text-amber-400' : 'text-rose-400';
            const barBg = f.approval >= 65 ? 'bg-emerald-500' : f.approval >= 40 ? 'bg-amber-500' : 'bg-rose-500';

            return (
              <div key={key} className="bg-[#0d131f] p-3.5 rounded-xl border border-[#232f42]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-200">{f.name}</span>
                  <span className={`font-mono font-bold tabular-nums ${approvalColor}`}>{f.approval}%</span>
                </div>
                <div className="w-full bg-[#182233] h-2 rounded-full overflow-hidden mb-1.5">
                  <div className={`h-full ${barBg} transition-all duration-300`} style={{ width: `${f.approval}%` }} />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="truncate">{f.description}</span>
                  <span className="font-mono text-slate-300 font-semibold shrink-0 ml-1">Peso: {f.influence}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};

