import React from 'react';
import { useGame } from '../../context/GameContext';
import { 
  Landmark, 
  Receipt, 
  Building2, 
  ShieldAlert, 
  TrendingUp, 
  Minus,
  Plus,
  Sparkles,
  CheckCircle2,
  Shield
} from 'lucide-react';
import { getCreditRatingColor } from '../../utils/formatters';
import { calculateFiscalBreakdown } from '../../engine/economyEngine';
import { soundManager } from '../../utils/audio';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Slider } from '../ui/Slider';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const EconomyDashboard: React.FC = () => {
  const { state, updateTaxRates, updateBudgetExpenses, updateInterestRate } = useGame();
  const player = state.countries[state.playerCountryId];

  if (!player) return null;

  const { taxRates, budgetExpenses, gdp } = player;

  // Projeção Fiscal Integral Unificada com o Motor Econômico
  const fiscal = calculateFiscalBreakdown(player);
  const {
    totalAnnualRevenue,
    totalAnnualExpenses,
    annualNetBalance,
    monthlyNetBalance,
    incomeTaxRev,
    corpTaxRev,
    vatRev,
    tariffRev,
    carbonRev,
    baseExpenses: totalBaseExpenses,
    activePoliciesCost,
    annualIndustrialMaintenance,
    annualDebtServicing,
    bondYield,
  } = fiscal;

  const completedIndustrialProjects = (player.industrialProjects || []).filter(p => p.isCompleted);
  const ratingSpread = 
    player.creditRating === 'AAA' ? 0.0 :
    player.creditRating === 'AA' ? 0.4 :
    player.creditRating === 'A' ? 0.9 :
    player.creditRating === 'BBB' ? 1.8 :
    player.creditRating === 'BB' ? 3.5 :
    player.creditRating === 'B' ? 6.0 :
    player.creditRating === 'CCC' ? 10.0 : 18.0;

  const ratingColor = getCreditRatingColor(player.creditRating);

  const applyBudgetPreset = (preset: 'balanced' | 'defense' | 'growth' | 'austerity') => {
    soundManager.playClick();
    const g = player.gdp;

    if (preset === 'balanced') {
      updateTaxRates({
        incomeTax: 24,
        corporateTax: 20,
        vat: 18,
        tariffs: 8,
        carbonTax: 10,
      });
      updateBudgetExpenses({
        healthcare: Math.max(5, Math.round(g * 0.07)),
        education: Math.max(5, Math.round(g * 0.05)),
        defense: Math.max(5, Math.round(g * 0.035)),
        infrastructure: Math.max(5, Math.round(g * 0.03)),
        socialSafety: Math.max(5, Math.round(g * 0.06)),
        researchTech: Math.max(2, Math.round(g * 0.015)),
        intelligence: Math.max(1, Math.round(g * 0.005)),
        greenTransition: Math.max(1, Math.round(g * 0.008)),
      });
    } else if (preset === 'defense') {
      updateTaxRates({
        incomeTax: 26,
        corporateTax: 22,
        vat: 20,
        tariffs: 12,
        carbonTax: 5,
      });
      updateBudgetExpenses({
        healthcare: Math.max(5, Math.round(g * 0.06)),
        education: Math.max(5, Math.round(g * 0.04)),
        defense: Math.max(10, Math.round(g * 0.06)),
        infrastructure: Math.max(5, Math.round(g * 0.025)),
        socialSafety: Math.max(5, Math.round(g * 0.04)),
        researchTech: Math.max(3, Math.round(g * 0.02)),
        intelligence: Math.max(2, Math.round(g * 0.01)),
        greenTransition: Math.max(1, Math.round(g * 0.005)),
      });
    } else if (preset === 'growth') {
      updateTaxRates({
        incomeTax: 20,
        corporateTax: 14,
        vat: 16,
        tariffs: 6,
        carbonTax: 5,
      });
      updateBudgetExpenses({
        healthcare: Math.max(5, Math.round(g * 0.065)),
        education: Math.max(5, Math.round(g * 0.06)),
        defense: Math.max(5, Math.round(g * 0.025)),
        infrastructure: Math.max(8, Math.round(g * 0.05)),
        socialSafety: Math.max(5, Math.round(g * 0.05)),
        researchTech: Math.max(4, Math.round(g * 0.03)),
        intelligence: Math.max(1, Math.round(g * 0.004)),
        greenTransition: Math.max(2, Math.round(g * 0.015)),
      });
    } else if (preset === 'austerity') {
      updateTaxRates({
        incomeTax: 28,
        corporateTax: 24,
        vat: 22,
        tariffs: 10,
        carbonTax: 12,
      });
      updateBudgetExpenses({
        healthcare: Math.max(5, Math.round(g * 0.05)),
        education: Math.max(4, Math.round(g * 0.035)),
        defense: Math.max(4, Math.round(g * 0.02)),
        infrastructure: Math.max(3, Math.round(g * 0.015)),
        socialSafety: Math.max(4, Math.round(g * 0.04)),
        researchTech: Math.max(1, Math.round(g * 0.008)),
        intelligence: Math.max(1, Math.round(g * 0.003)),
        greenTransition: Math.max(1, Math.round(g * 0.004)),
      });
    }
  };

  return (
    <div className="p-4 sm:p-5 space-y-6 h-full overflow-y-auto custom-scrollbar">
      {/* 1. Painel de Balanço Fiscal Projetado & Presets */}
      <Card variant="glass" className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400 uppercase font-semibold flex items-center gap-1.5 font-mono">
              <Landmark className="w-4 h-4 text-cyan-400" />
              Balanço Fiscal & Contas Públicas (Projeção Anual)
            </div>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <div className={`text-2xl sm:text-3xl font-mono font-bold tabular-nums ${annualNetBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {annualNetBalance >= 0 ? `+$${annualNetBalance.toFixed(1)}B` : `-$${Math.abs(annualNetBalance).toFixed(1)}B`} / ano
              </div>
              <Badge variant={annualNetBalance >= 0 ? 'success' : 'destructive'} className="font-mono font-bold text-xs">
                {annualNetBalance >= 0 ? 'SUPERÁVIT FISCAL' : 'DÉFICIT FISCAL'}
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Impacto mensal estimado no Tesouro: <strong className={`font-mono ${monthlyNetBalance >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {monthlyNetBalance >= 0 ? `+$${monthlyNetBalance.toFixed(2)}B` : `-$${Math.abs(monthlyNetBalance).toFixed(2)}B`}
              </strong>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#0d131f] px-4 py-2.5 rounded-xl border border-[#232f42] text-right">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Arrecadação Total</div>
              <div className="text-base font-mono font-bold text-emerald-400 tabular-nums">${totalAnnualRevenue.toFixed(1)}B</div>
            </div>
            <div className="bg-[#0d131f] px-4 py-2.5 rounded-xl border border-[#232f42] text-right">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Despesas + Juros</div>
              <div className="text-base font-mono font-bold text-rose-400 tabular-nums">${totalAnnualExpenses.toFixed(1)}B</div>
            </div>
          </div>
        </div>

        {/* Barra de Políticas Orçamentárias Pré-definidas (Presets 1-Click) */}
        <div className="pt-3 border-t border-[#232f42] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-300 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Diretrizes Orçamentárias Rápidas (1-Clique):</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => applyBudgetPreset('balanced')}
              className="px-3 py-1.5 rounded-xl bg-[#0d131f] hover:bg-[#182233] border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
              title="Ajusta automaticamente alíquotas e despesas para equilibrar as contas públicas com superávit moderado"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Equilibrar Contas</span>
            </button>

            <button
              onClick={() => applyBudgetPreset('growth')}
              className="px-3 py-1.5 rounded-xl bg-[#0d131f] hover:bg-[#182233] border border-blue-500/40 text-blue-300 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
              title="Reduz impostos sobre empresas e expande investimentos em Infraestrutura, Educação e Inovação"
            >
              <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
              <span>Desenvolvimentista</span>
            </button>

            <button
              onClick={() => applyBudgetPreset('defense')}
              className="px-3 py-1.5 rounded-xl bg-[#0d131f] hover:bg-[#182233] border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
              title="Maximiza o orçamento das Forças Armadas e Inteligência, ajustando receitas para sustentar a mobilização"
            >
              <Shield className="w-3.5 h-3.5 text-rose-400" />
              <span>Orçamento de Defesa</span>
            </button>

            <button
              onClick={() => applyBudgetPreset('austerity')}
              className="px-3 py-1.5 rounded-xl bg-[#0d131f] hover:bg-[#182233] border border-amber-500/40 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
              title="Corta gastos discricionários e prioriza superávit forte para conter inflação e blindar a nota de crédito"
            >
              <Landmark className="w-3.5 h-3.5 text-amber-400" />
              <span>Austeridade Fiscal</span>
            </button>
          </div>
        </div>
      </Card>

      {/* Alertas de Risco de Dívida Soberana & Tesouro */}
      {(player.debtToGdp >= 90 || player.treasury <= 20 || player.inflation >= 10) && (
        <div className="space-y-2">
          {player.debtToGdp >= 120 ? (
            <div className="p-4 rounded-xl bg-rose-950/70 border border-rose-500/70 text-rose-200 flex items-center gap-3 shadow-md shadow-rose-950/50 animate-pulse">
              <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
              <div>
                <h4 className="font-bold text-xs uppercase font-mono">ALERTA MÁXIMO: ZONA DE CALOTE DA DÍVIDA PÚBLICA ({player.debtToGdp.toFixed(1)}% DO PIB)</h4>
                <p className="text-[11px] opacity-90 mt-0.5">
                  A dívida soberana ultrapassou 120% do PIB. O pagamento de juros de títulos públicos está consumindo a arrecadação nacional. Risco de rebaixamento de crédito para Grau D (Default) e fuga de capitais.
                </p>
              </div>
            </div>
          ) : player.debtToGdp >= 90 ? (
            <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/50 text-amber-200 flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <h4 className="font-bold text-xs uppercase font-mono">Atenção Fiscal: Dívida Elevada ({player.debtToGdp.toFixed(1)}% do PIB - Rating {player.creditRating})</h4>
                <p className="text-[11px] opacity-90 mt-0.5">
                  A dívida pública está em patamar de alerta. Ajuste as alíquotas tributárias ou reduza gastos discricionários para evitar rebaixamento de rating.
                </p>
              </div>
            </div>
          ) : null}

          {player.treasury <= 15 && (
            <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/50 text-rose-200 flex items-center gap-3">
              <Landmark className="w-5 h-5 text-rose-400 shrink-0" />
              <div>
                <h4 className="font-bold text-xs uppercase font-mono">Tesouro em Nível Crítico: Apenas ${player.treasury.toFixed(1)}B em Caixa</h4>
                <p className="text-[11px] opacity-90 mt-0.5">
                  Reservas cambiais líquidas próximas do esgotamento. Se o fluxo mensal for deficitário, o Tesouro entrará em colapso no próximo turno.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Grid de Arrecadação Tributária e Alocação de Gastos Públicos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Painel Esquerdo: Matriz Tributária */}
        <Card variant="glass" className="lg:col-span-6 p-4 sm:p-5 space-y-4">
          <CardHeader className="p-0 pb-3 flex flex-row items-center justify-between border-b border-[#232f42]">
            <CardTitle className="text-xs uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-400" />
              Matriz Tributária (Receitas)
            </CardTitle>
            <span className="text-xs font-mono text-emerald-400 font-semibold tabular-nums">${totalAnnualRevenue.toFixed(1)}B projetados</span>
          </CardHeader>

          {/* Imposto de Renda */}
          <Slider
            label="Imposto de Renda (Pessoas Físicas)"
            value={taxRates.incomeTax}
            min={0}
            max={55}
            step={0.5}
            valueDisplay={`${taxRates.incomeTax}% ($${incomeTaxRev.toFixed(1)}B)`}
            accentColor="blue"
            description="Alíquota progressiva média sobre salários e rendimentos da população."
            onChange={e => updateTaxRates({ incomeTax: parseFloat(e.target.value) || 0 })}
          />

          {/* Imposto Corporativo */}
          <Slider
            label="Imposto Corporativo (Empresas)"
            value={taxRates.corporateTax}
            min={0}
            max={45}
            step={0.5}
            valueDisplay={`${taxRates.corporateTax}% ($${corpTaxRev.toFixed(1)}B)`}
            accentColor="blue"
            description="Tributação sobre lucros empresariais. Valores altos afastam investimentos."
            onChange={e => updateTaxRates({ corporateTax: parseFloat(e.target.value) || 0 })}
          />

          {/* IVA / Consumo */}
          <Slider
            label="Imposto s/ Valor Agregado (IVA / Consumo)"
            value={taxRates.vat}
            min={0}
            max={35}
            step={0.5}
            valueDisplay={`${taxRates.vat}% ($${vatRev.toFixed(1)}B)`}
            accentColor="blue"
            description="Tributação indireta embutida em mercadorias e serviços."
            onChange={e => updateTaxRates({ vat: parseFloat(e.target.value) || 0 })}
          />

          {/* Tarifas de Importação */}
          <Slider
            label="Tarifas de Importação (Protecionismo)"
            value={taxRates.tariffs}
            min={0}
            max={35}
            step={0.5}
            valueDisplay={`${taxRates.tariffs}% ($${tariffRev.toFixed(1)}B)`}
            accentColor="amber"
            description="Protege indústrias domésticas, mas encarece insumos e importações."
            onChange={e => updateTaxRates({ tariffs: parseFloat(e.target.value) || 0 })}
          />

          {/* Taxa de Carbono */}
          <Slider
            label="Taxa de Carbono & Poluição"
            value={taxRates.carbonTax}
            min={0}
            max={50}
            step={1}
            valueDisplay={`${taxRates.carbonTax}% ($${carbonRev.toFixed(1)}B)`}
            accentColor="emerald"
            description="Desestimula combustíveis fósseis e financia a transição sustentável."
            onChange={e => updateTaxRates({ carbonTax: parseFloat(e.target.value) || 0 })}
          />
        </Card>

        {/* Painel Direito: Orçamento Governamental (Despesas) */}
        <Card variant="glass" className="lg:col-span-6 p-4 sm:p-5 space-y-4">
          <CardHeader className="p-0 pb-3 flex flex-row items-center justify-between border-b border-[#232f42]">
            <CardTitle className="text-xs uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-rose-400" />
              Orçamento Governamental (Despesas)
            </CardTitle>
            <span className="text-xs font-mono text-rose-400 font-semibold tabular-nums">${totalBaseExpenses.toFixed(1)}B gastos</span>
          </CardHeader>

          {/* Saúde */}
          <Slider
            label="Saúde Pública & Hospitais"
            value={budgetExpenses.healthcare}
            min={1}
            max={Math.max(100, Math.round(gdp * 0.15))}
            step={1}
            valueDisplay={`$${budgetExpenses.healthcare}B / ano`}
            accentColor="rose"
            onChange={e => updateBudgetExpenses({ healthcare: parseFloat(e.target.value) || 0 })}
          />

          {/* Educação */}
          <Slider
            label="Educação & Universidades"
            value={budgetExpenses.education}
            min={1}
            max={Math.max(100, Math.round(gdp * 0.12))}
            step={1}
            valueDisplay={`$${budgetExpenses.education}B / ano`}
            accentColor="blue"
            onChange={e => updateBudgetExpenses({ education: parseFloat(e.target.value) || 0 })}
          />

          {/* Defesa Nacional */}
          <Slider
            label="Defesa Nacional & Forças Armadas"
            value={budgetExpenses.defense}
            min={1}
            max={Math.max(100, Math.round(gdp * 0.10))}
            step={1}
            valueDisplay={`$${budgetExpenses.defense}B / ano`}
            accentColor="rose"
            onChange={e => updateBudgetExpenses({ defense: parseFloat(e.target.value) || 0 })}
          />

          {/* Infraestrutura */}
          <Slider
            label="Infraestrutura, Energia & Logística"
            value={budgetExpenses.infrastructure}
            min={1}
            max={Math.max(80, Math.round(gdp * 0.08))}
            step={1}
            valueDisplay={`$${budgetExpenses.infrastructure}B / ano`}
            accentColor="amber"
            onChange={e => updateBudgetExpenses({ infrastructure: parseFloat(e.target.value) || 0 })}
          />

          {/* Previdência */}
          <Slider
            label="Previdência & Auxílios Sociais"
            value={budgetExpenses.socialSafety}
            min={1}
            max={Math.max(150, Math.round(gdp * 0.18))}
            step={1}
            valueDisplay={`$${budgetExpenses.socialSafety}B / ano`}
            accentColor="purple"
            onChange={e => updateBudgetExpenses({ socialSafety: parseFloat(e.target.value) || 0 })}
          />

          {/* Ciência & Tecnologia */}
          <Slider
            label="Ciência, Inovação Tecnológica & IA"
            value={budgetExpenses.researchTech}
            min={0.5}
            max={Math.max(50, Math.round(gdp * 0.05))}
            step={0.5}
            valueDisplay={`$${budgetExpenses.researchTech}B / ano`}
            accentColor="purple"
            onChange={e => updateBudgetExpenses({ researchTech: parseFloat(e.target.value) || 0 })}
          />


          {/* Manutenção de Megaprojetos Industriais */}
          {annualIndustrialMaintenance > 0 && (
            <div className="pt-2 border-t border-[#232f42] flex justify-between items-center text-xs">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-amber-400" />
                Manutenção do Parque Industrial ({completedIndustrialProjects.length} instalações):
              </span>
              <span className="font-mono font-bold text-rose-400 tabular-nums">${annualIndustrialMaintenance.toFixed(2)}B / ano</span>
            </div>
          )}

          {/* Custo de Políticas e Decretos Ativos */}
          {activePoliciesCost > 0 && (
            <div className="pt-2 border-t border-[#232f42] flex justify-between items-center text-xs">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-blue-400" />
                Custo de Decretos em Vigor ({player.activePolicies.length} leis):
              </span>
              <span className="font-mono font-bold text-rose-400 tabular-nums">${activePoliciesCost.toFixed(2)}B / ano</span>
            </div>
          )}
        </Card>
      </div>

      {/* 3. Política Monetária & Dívida Pública Soberana */}
      <Card variant="glass" className="p-4 sm:p-5">
        <CardHeader className="p-0 pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-xs uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            Política Monetária, Banco Central & Dívida Soberana
          </CardTitle>
        </CardHeader>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0d131f] p-4 rounded-xl border border-[#232f42] flex flex-col justify-between">
            <div>
              <div className="text-xs text-slate-400 font-semibold mb-1">Taxa Básica de Juros (Banco Central)</div>
              <div className="text-2xl font-mono font-bold text-amber-400 tabular-nums">{player.interestRate}% a.a.</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Juros altos controlam a inflação e atraem capital estrangeiro, mas desaceleram o crescimento do PIB.
              </p>
            </div>

            <div className="flex items-center gap-2 mt-4">
              <Button
                variant="secondary"
                size="sm"
                className="flex-1 font-mono font-bold"
                onClick={() => updateInterestRate(player.interestRate - 0.25)}
              >
                <Minus className="w-3 h-3 mr-1" />
                0.25%
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="flex-1 font-mono font-bold"
                onClick={() => updateInterestRate(player.interestRate + 0.25)}
              >
                <Plus className="w-3 h-3 mr-1" />
                0.25%
              </Button>
            </div>
          </div>

          <div className="bg-[#0d131f] p-4 rounded-xl border border-[#232f42] flex flex-col justify-between">
            <div>
              <div className="text-xs text-slate-400 font-semibold mb-1">Rating de Crédito Soberano</div>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xl font-mono font-bold px-3 py-1 rounded-lg border ${ratingColor}`}>
                  {player.creditRating}
                </span>
                <span className="text-xs text-slate-400">
                  {player.creditRating === 'AAA' ? 'Risco Mínimo' : player.creditRating === 'A' ? 'Grau de Investimento' : player.creditRating === 'BB' ? 'Grau Especulativo' : 'Risco de Calote'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Yield dos títulos públicos: <strong className="text-slate-200 font-mono">{bondYield.toFixed(2)}% a.a.</strong> (Spread: +{ratingSpread}%)
              </p>
            </div>
          </div>

          <div className="bg-[#0d131f] p-4 rounded-xl border border-[#232f42] flex flex-col justify-between">
            <div>
              <div className="text-xs text-slate-400 font-semibold mb-1">Serviço da Dívida (Juros Anuais)</div>
              <div className="text-2xl font-mono font-bold text-rose-400 tabular-nums">${annualDebtServicing.toFixed(1)}B / ano</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Dívida Bruta atual: <strong className="text-slate-200 font-mono">${player.publicDebt.toFixed(1)}B</strong> ({player.debtToGdp}% do PIB)
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

