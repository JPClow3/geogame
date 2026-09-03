import React, { useMemo } from 'react';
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
  Crown,
  ArrowRight,
  Coins,
  Landmark,
  ShieldAlert,
  ScrollText,
  Trophy,
  CheckCircle2,
  Circle
} from 'lucide-react';
import { formatCurrency, formatPopulation } from '../../utils/formatters';
import { calculateMonthlyNetBalance } from '../../engine/economyEngine';
import { evaluateVictory } from '../../engine/victoryEngine';
import { soundManager } from '../../utils/audio';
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
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';

export const OverviewDashboard: React.FC = () => {
  const { state, setActiveTab } = useGame();
  const player = state.countries[state.playerCountryId];

  const victoryEval = useMemo(() => evaluateVictory(state), [state]);
  const monthlyNet = useMemo(() => player ? calculateMonthlyNetBalance(player) : 0, [player]);

  if (!player) return null;

  const deficientResources = Object.entries(player.strategicResources)
    .filter(([, val]) => (val as number) < 0)
    .map(([key]) => key);

  const briefings = [
    monthlyNet < -0.5
      ? {
          title: 'Ministério da Fazenda',
          message: `Déficit fiscal estimado de -$${Math.abs(monthlyNet).toFixed(1)}B/mês. Risco de erosão das reservas do Tesouro.`,
          action: 'Ajustar Orçamento',
          tab: 'economy' as const,
          icon: Landmark,
          severity: 'warning' as const,
        }
      : player.debtToGdp >= 90
      ? {
          title: 'Ministério da Fazenda',
          message: `Dívida pública em zona de alerta (${player.debtToGdp}% do PIB, rating ${player.creditRating}).`,
          action: 'Revisar Dívida',
          tab: 'economy' as const,
          icon: Landmark,
          severity: 'warning' as const,
        }
      : {
          title: 'Ministério da Fazenda',
          message: `Contas públicas em equilíbrio com superávit projetado de +$${monthlyNet.toFixed(1)}B/mês. Rating soberano ${player.creditRating}.`,
          action: 'Ver Economia',
          tab: 'economy' as const,
          icon: Landmark,
          severity: 'good' as const,
        },

    (player.atWarWith && player.atWarWith.length > 0)
      ? {
          title: 'Ministério da Defesa',
          message: `Estado de Guerra ativo contra ${player.atWarWith.join(', ')}. Forças armadas engajadas no front.`,
          action: 'Sala de Guerra',
          tab: 'military' as const,
          icon: ShieldAlert,
          severity: 'critical' as const,
        }
      : player.defcon <= 2
      ? {
          title: 'Ministério da Defesa',
          message: `Alerta militar de prontidão rápida (DEFCON ${player.defcon}). Esquadrões e tropas mobilizados.`,
          action: 'Comando da Defesa',
          tab: 'military' as const,
          icon: ShieldAlert,
          severity: 'warning' as const,
        }
      : {
          title: 'Ministério da Defesa',
          message: `Prontidão nacional em DEFCON ${player.defcon}. Operações em normalidade com ${player.armedForces?.armyDivisions} divisões ativas.`,
          action: 'Ver Defesa',
          tab: 'military' as const,
          icon: Shield,
          severity: 'good' as const,
        },

    deficientResources.length > 0
      ? {
          title: 'Comércio Exterior',
          message: `Déficit em recursos estratégicos (${deficientResources.length} insumo${deficientResources.length > 1 ? 's' : ''} em falta). Abasteça na Bolsa Spot.`,
          action: 'Suprir Recursos',
          tab: 'trade' as const,
          icon: Coins,
          severity: 'warning' as const,
        }
      : {
          title: 'Comércio Exterior',
          message: `Suprimento de insumos garantido. Balança comercial em ${(player.tradeBalanceMonthly ?? 0) >= 0 ? `+$${(player.tradeBalanceMonthly ?? 0).toFixed(1)}B` : `-$${Math.abs(player.tradeBalanceMonthly ?? 0).toFixed(1)}B`}/mês.`,
          action: 'Ver Mercados',
          tab: 'trade' as const,
          icon: Coins,
          severity: 'good' as const,
        },

    typeof player.electionInMonths === 'number' && player.electionInMonths <= 12
      ? {
          title: 'Casa Civil & Eleições',
          message: `Eleições gerais em ${player.electionInMonths} meses. Aprovação em ${player.approvalRating}%. ${player.approvalRating < 45 ? 'Alto risco de derrota!' : 'Favoritismo na reeleição.'}`,
          action: 'Promulgar Leis',
          tab: 'politics' as const,
          icon: ScrollText,
          severity: player.approvalRating < 45 ? ('critical' as const) : ('good' as const),
        }
      : player.stability <= 35
      ? {
          title: 'Segurança Institucional',
          message: `Estabilidade crítica (${player.stability}%). Alto risco de golpe ou greve geral. Promulgue reformas sociais.`,
          action: 'Restaurar Ordem',
          tab: 'politics' as const,
          icon: ScrollText,
          severity: 'critical' as const,
        }
      : {
          title: 'Casa Civil & Facções',
          message: `Estabilidade nacional firme (${player.stability}%). Coalizão política com ${player.approvalRating}% de aprovação popular.`,
          action: 'Ver Decretos',
          tab: 'politics' as const,
          icon: ScrollText,
          severity: 'good' as const,
        },
  ];

  const resources = [
    { label: 'Petróleo & Combustíveis', val: player.strategicResources.oil, icon: Fuel, color: 'text-amber-400', barColor: 'bg-amber-500' },
    { label: 'Gás Natural', val: player.strategicResources.gas, icon: Zap, color: 'text-cyan-400', barColor: 'bg-cyan-500' },
    { label: 'Soberania Alimentar', val: player.strategicResources.agriculture, icon: Wheat, color: 'text-emerald-400', barColor: 'bg-emerald-500' },
    { label: 'Minerais Críticos', val: player.strategicResources.minerals, icon: Gem, color: 'text-indigo-400', barColor: 'bg-indigo-500' },
    { label: 'Semicondutores & Chips', val: player.strategicResources.techChips, icon: Cpu, color: 'text-purple-400', barColor: 'bg-purple-500' },
  ];

  const factionsList = Object.entries(player.factions);

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-5 space-y-5 custom-scrollbar">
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

      {/* 2. Despacho do Gabinete & Ações Estratégicas Rápidas */}
      <div className="bg-[#121824] border border-[#232f42] rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232f42] pb-3">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-white">Despacho Executivo dos Ministérios</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">Diretrizes Estratégicas Ativas</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {briefings.map((b, idx) => {
            const Icon = b.icon;
            const borderCol = b.severity === 'critical' ? 'border-rose-500/50 bg-rose-950/20' : b.severity === 'warning' ? 'border-amber-500/40 bg-amber-950/20' : 'border-[#232f42] bg-[#0d131f]';
            const iconCol = b.severity === 'critical' ? 'text-rose-400' : b.severity === 'warning' ? 'text-amber-400' : 'text-emerald-400';
            const badgeCol = b.severity === 'critical' ? 'bg-rose-950 text-rose-300 border-rose-500/40' : b.severity === 'warning' ? 'bg-amber-950 text-amber-300 border-amber-500/40' : 'bg-emerald-950 text-emerald-300 border-emerald-500/40';

            return (
              <div key={idx} className={`p-3.5 rounded-xl border flex flex-col justify-between transition ${borderCol}`}>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${iconCol}`} />
                      <span className="text-xs font-bold text-white truncate">{b.title}</span>
                    </div>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded border font-mono font-semibold ${badgeCol}`}>
                      {b.severity === 'critical' ? 'URGENTE' : b.severity === 'warning' ? 'ATENÇÃO' : 'ESTÁVEL'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{b.message}</p>
                </div>

                <button
                  onClick={() => {
                    soundManager.playClick();
                    setActiveTab(b.tab);
                  }}
                  className="mt-3 pt-2 border-t border-[#232f42] text-[11px] text-blue-400 hover:text-blue-300 font-semibold flex items-center justify-between transition cursor-pointer"
                >
                  <span>{b.action}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Barra de Acesso Rápido a Comandos Críticos */}
        <div className="pt-2 border-t border-[#232f42] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[11px] text-slate-400 font-semibold">Acesso Rápido aos Ministérios:</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { soundManager.playClick(); setActiveTab('economy'); }}
              className="px-3 py-1.5 rounded-xl bg-[#0d131f] hover:bg-[#182233] border border-[#232f42] text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            >
              <Landmark className="w-3.5 h-3.5 text-blue-400" />
              <span>Orçamento Fiscal [3]</span>
            </button>
            <button
              onClick={() => { soundManager.playClick(); setActiveTab('trade'); }}
              className="px-3 py-1.5 rounded-xl bg-[#0d131f] hover:bg-[#182233] border border-[#232f42] text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>Bolsa de Commodities [4]</span>
            </button>
            <button
              onClick={() => { soundManager.playClick(); setActiveTab('military'); }}
              className="px-3 py-1.5 rounded-xl bg-[#0d131f] hover:bg-[#182233] border border-[#232f42] text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>Sala de Guerra [6]</span>
            </button>
            <button
              onClick={() => { soundManager.playClick(); setActiveTab('politics'); }}
              className="px-3 py-1.5 rounded-xl bg-[#0d131f] hover:bg-[#182233] border border-[#232f42] text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            >
              <ScrollText className="w-3.5 h-3.5 text-purple-400" />
              <span>Decretos & Leis [7]</span>
            </button>
          </div>
        </div>
      </div>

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

      {/* 4. Metas de Vitória e Condições Estratégicas do Cenário */}
      <Card variant="glass" className="p-4 sm:p-5 border-amber-500/30 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#232f42] pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans">
                Condições de Vitória & Objetivos Soberanos ({victoryEval.progress.scenarioName})
              </h3>
              <span className="text-[11px] text-slate-400">
                Progresso geral: <strong className="text-amber-300 font-mono">{victoryEval.progress.general.completed}/{victoryEval.progress.general.total} requisitos cumpridos</strong>
              </span>
            </div>
          </div>
          <Badge variant={victoryEval.victory ? 'success' : 'warning'} className="font-mono text-[10px]">
            {victoryEval.victory ? 'VITÓRIA ALCANÇADA' : `TURNO ${state.turnCount} • MIN: 48 MESES`}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {victoryEval.progress.general.metrics.map(m => (
            <div key={m.id} className="bg-[#0d131f] p-3 rounded-xl border border-[#232f42] flex items-center justify-between">
              <div className="min-w-0 pr-2">
                <span className="text-xs font-medium text-slate-200 block truncate">{m.label}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Meta: {String(m.target)}{m.unit ? ` ${m.unit}` : ''} • Atual: {String(m.value)}{m.unit ? ` ${m.unit}` : ''}
                </span>
              </div>
              {m.met ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-slate-600 shrink-0" />
              )}
            </div>
          ))}

          {victoryEval.progress.special?.metrics.map(m => (
            <div key={m.id} className="bg-[#0d131f] p-3 rounded-xl border border-amber-500/30 flex items-center justify-between">
              <div className="min-w-0 pr-2">
                <span className="text-xs font-medium text-amber-300 block truncate">{m.label}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Meta: {String(m.target)}{m.unit ? ` ${m.unit}` : ''} • Atual: {String(m.value)}{m.unit ? ` ${m.unit}` : ''}
                </span>
              </div>
              {m.met ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-slate-600 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* 5. Gráficos de Evolução Histórica (Recharts) */}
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

