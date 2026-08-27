import React from 'react';
import { useGame } from '../../context/GameContext';
import { 
  Landmark, 
  Receipt, 
  Building2, 
  Heart, 
  GraduationCap, 
  Truck, 
  ShieldAlert, 
  Cpu, 
  TrendingUp, 
  Scale,
  Minus,
  Plus
} from 'lucide-react';
import { getCreditRatingColor, formatCurrency } from '../../utils/formatters';
import { soundManager } from '../../utils/audio';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Slider } from '../ui/Slider';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const EconomyDashboard: React.FC = () => {
  const { state, updateTaxRates, updateBudgetExpenses, updateInterestRate } = useGame();
  const player = state.countries[state.playerCountryId];

  if (!player) return null;

  const { taxRates, budgetExpenses, gdp } = player;

  // Cálculos de Projeção em Tempo Real
  const incomeTaxRev = gdp * 0.45 * (taxRates.incomeTax / 100);
  const corpTaxRev = gdp * 0.25 * (taxRates.corporateTax / 100);
  const vatRev = gdp * 0.50 * (taxRates.vat / 100);
  const tariffRev = gdp * 0.18 * (taxRates.tariffs / 100);
  const carbonRev = gdp * 0.05 * (taxRates.carbonTax / 100);
  const efficiency = 1 - (player.corruption / 200);
  const totalAnnualRevenue = (incomeTaxRev + corpTaxRev + vatRev + tariffRev + carbonRev) * efficiency;

  const completedIndustrialProjects = (player.industrialProjects || []).filter(p => p.isCompleted);
  const annualIndustrialMaintenance = completedIndustrialProjects.reduce((sum, p) => sum + (p.maintenanceCost || 0), 0);

  const totalBaseExpenses = 
    budgetExpenses.defense +
    budgetExpenses.healthcare +
    budgetExpenses.education +
    budgetExpenses.infrastructure +
    budgetExpenses.socialSafety +
    budgetExpenses.researchTech +
    budgetExpenses.intelligence +
    budgetExpenses.greenTransition +
    annualIndustrialMaintenance +
    (player.foreignAidBudget || 0);

  const ratingSpread = 
    player.creditRating === 'AAA' ? 0.0 :
    player.creditRating === 'AA' ? 0.4 :
    player.creditRating === 'A' ? 0.9 :
    player.creditRating === 'BBB' ? 1.8 :
    player.creditRating === 'BB' ? 3.5 :
    player.creditRating === 'B' ? 6.0 :
    player.creditRating === 'CCC' ? 10.0 : 18.0;

  const bondYield = player.interestRate + ratingSpread;
  const annualDebtServicing = player.publicDebt * (bondYield / 100);
  const totalAnnualExpenses = totalBaseExpenses + annualDebtServicing;

  const annualNetBalance = totalAnnualRevenue - totalAnnualExpenses;
  const monthlyNetBalance = annualNetBalance / 12;

  const ratingColor = getCreditRatingColor(player.creditRating);

  return (
    <div className="p-4 sm:p-5 space-y-6 overflow-y-auto max-h-[calc(100vh-80px)] custom-scrollbar">
      {/* 1. Painel de Balanço Fiscal Projetado */}
      <Card variant="glass" className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400 uppercase font-semibold flex items-center gap-1.5">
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

