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
  Scale
} from 'lucide-react';
import { getCreditRatingColor } from '../../utils/formatters';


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

  const totalBaseExpenses = 
    budgetExpenses.defense +
    budgetExpenses.healthcare +
    budgetExpenses.education +
    budgetExpenses.infrastructure +
    budgetExpenses.socialSafety +
    budgetExpenses.researchTech +
    budgetExpenses.intelligence +
    budgetExpenses.greenTransition +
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
    <div className="p-5 space-y-6 overflow-y-auto max-h-[calc(100vh-80px)] custom-scrollbar">
      {/* 1. Painel de Balanço Fiscal Projetado */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400 uppercase font-semibold flex items-center gap-1.5">
            <Landmark className="w-4 h-4 text-blue-400" />
            Balanço Fiscal & Contas Públicas (Projeção Anual)
          </div>
          <div className="flex items-center gap-3 mt-1.5">
            <div className={`text-2xl font-mono font-bold ${annualNetBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {annualNetBalance >= 0 ? `+$${annualNetBalance.toFixed(1)}B` : `-$${Math.abs(annualNetBalance).toFixed(1)}B`} / ano
            </div>
            <span className={`text-xs px-3 py-0.5 rounded-full font-bold font-mono border ${
              annualNetBalance >= 0 ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' : 'bg-rose-950/80 text-rose-300 border-rose-500/40'
            }`}>
              {annualNetBalance >= 0 ? 'SUPERÁVIT FISCAL' : 'DÉFICIT FISCAL'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Impacto mensal estimado no Tesouro: <strong className={monthlyNetBalance >= 0 ? 'text-emerald-300 font-mono' : 'text-rose-300 font-mono'}>
              {monthlyNetBalance >= 0 ? `+$${monthlyNetBalance.toFixed(2)}B` : `-$${Math.abs(monthlyNetBalance).toFixed(2)}B`}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-[#0d1117] px-4 py-2.5 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Arrecadação Total</div>
            <div className="text-base font-mono font-bold text-emerald-400">${totalAnnualRevenue.toFixed(1)}B</div>
          </div>
          <div className="bg-[#0d1117] px-4 py-2.5 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Despesas + Juros</div>
            <div className="text-base font-mono font-bold text-rose-400">${totalAnnualExpenses.toFixed(1)}B</div>
          </div>
        </div>
      </div>

      {/* 2. Grid de Arrecadação Tributária (Sliders de Impostos) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#30363d] pb-3">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Matriz Tributária (Receitas)</h3>
            </div>
            <span className="text-xs font-mono text-emerald-400 font-semibold">${totalAnnualRevenue.toFixed(1)}B projetados</span>
          </div>

          {/* Imposto de Renda */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Imposto de Renda Pessoas Físicas:</span>
              <span className="font-mono font-bold text-blue-300">{taxRates.incomeTax}% (${incomeTaxRev.toFixed(1)}B)</span>
            </div>
            <input
              type="range"
              min="0"
              max="55"
              step="0.5"
              value={taxRates.incomeTax}
              onChange={e => updateTaxRates({ incomeTax: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">Alíquota progressiva média sobre salários e rendimentos da população.</p>
          </div>

          {/* Imposto Corporativo */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Imposto Corporativo (Empresas):</span>
              <span className="font-mono font-bold text-blue-300">{taxRates.corporateTax}% (${corpTaxRev.toFixed(1)}B)</span>
            </div>
            <input
              type="range"
              min="0"
              max="45"
              step="0.5"
              value={taxRates.corporateTax}
              onChange={e => updateTaxRates({ corporateTax: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">Tributação sobre lucros empresariais. Valores altos afastam investimentos.</p>
          </div>

          {/* IVA / Consumo */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Imposto sobre Valor Agregado (IVA / Consumo):</span>
              <span className="font-mono font-bold text-blue-300">{taxRates.vat}% (${vatRev.toFixed(1)}B)</span>
            </div>
            <input
              type="range"
              min="0"
              max="35"
              step="0.5"
              value={taxRates.vat}
              onChange={e => updateTaxRates({ vat: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">Tributação indireta embutida em mercadorias e serviços.</p>
          </div>

          {/* Tarifas de Importação */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Tarifas de Importação (Protecionismo):</span>
              <span className="font-mono font-bold text-blue-300">{taxRates.tariffs}% (${tariffRev.toFixed(1)}B)</span>
            </div>
            <input
              type="range"
              min="0"
              max="35"
              step="0.5"
              value={taxRates.tariffs}
              onChange={e => updateTaxRates({ tariffs: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">Protege indústrias domésticas, mas encarece insumos e importações.</p>
          </div>

          {/* Taxa de Carbono */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Taxa de Carbono & Poluição:</span>
              <span className="font-mono font-bold text-blue-300">{taxRates.carbonTax}% (${carbonRev.toFixed(1)}B)</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={taxRates.carbonTax}
              onChange={e => updateTaxRates({ carbonTax: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[10px] text-slate-400">Desestimula combustíveis fósseis e financia a transição sustentável.</p>
          </div>
        </div>

        {/* 3. Grid de Alocação de Gastos Públicos (Despesas) */}
        <div className="lg:col-span-6 bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#30363d] pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Orçamento Governamental (Despesas)</h3>
            </div>
            <span className="text-xs font-mono text-rose-400 font-semibold">${totalBaseExpenses.toFixed(1)}B gastos</span>
          </div>

          {/* Saúde */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium flex items-center gap-1.5"><Heart className="w-3.5 h-3.5 text-rose-400" /> Saúde Pública:</span>
              <span className="font-mono font-bold text-white">${budgetExpenses.healthcare}B / ano</span>
            </div>
            <input
              type="range"
              min="1"
              max={Math.max(100, Math.round(gdp * 0.15))}
              step="1"
              value={budgetExpenses.healthcare}
              onChange={e => updateBudgetExpenses({ healthcare: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Educação */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5 text-blue-400" /> Educação & Universidades:</span>
              <span className="font-mono font-bold text-white">${budgetExpenses.education}B / ano</span>
            </div>
            <input
              type="range"
              min="1"
              max={Math.max(100, Math.round(gdp * 0.12))}
              step="1"
              value={budgetExpenses.education}
              onChange={e => updateBudgetExpenses({ education: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Defesa Nacional */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5 text-red-400" /> Defesa Nacional & Forças Armadas:</span>
              <span className="font-mono font-bold text-white">${budgetExpenses.defense}B / ano</span>
            </div>
            <input
              type="range"
              min="1"
              max={Math.max(100, Math.round(gdp * 0.10))}
              step="1"
              value={budgetExpenses.defense}
              onChange={e => updateBudgetExpenses({ defense: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Infraestrutura */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium flex items-center gap-1.5"><Truck className="w-3.5 h-3.5 text-amber-400" /> Infraestrutura & Logística:</span>
              <span className="font-mono font-bold text-white">${budgetExpenses.infrastructure}B / ano</span>
            </div>
            <input
              type="range"
              min="1"
              max={Math.max(80, Math.round(gdp * 0.08))}
              step="1"
              value={budgetExpenses.infrastructure}
              onChange={e => updateBudgetExpenses({ infrastructure: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Previdência */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium flex items-center gap-1.5"><Scale className="w-3.5 h-3.5 text-indigo-400" /> Previdência & Auxílios Sociais:</span>
              <span className="font-mono font-bold text-white">${budgetExpenses.socialSafety}B / ano</span>
            </div>
            <input
              type="range"
              min="1"
              max={Math.max(150, Math.round(gdp * 0.18))}
              step="1"
              value={budgetExpenses.socialSafety}
              onChange={e => updateBudgetExpenses({ socialSafety: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Ciência & Tecnologia */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-purple-400" /> Ciência, Inovação & IA:</span>
              <span className="font-mono font-bold text-white">${budgetExpenses.researchTech}B / ano</span>
            </div>
            <input
              type="range"
              min="0.5"
              max={Math.max(50, Math.round(gdp * 0.05))}
              step="0.5"
              value={budgetExpenses.researchTech}
              onChange={e => updateBudgetExpenses({ researchTech: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 4. Política Monetária & Dívida Pública Soberana */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm">
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-amber-400" />
          Política Monetária, Banco Central & Dívida Soberana
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d] flex flex-col justify-between">
            <div>
              <div className="text-xs text-slate-400 font-semibold mb-1">Taxa Básica de Juros (Banco Central)</div>
              <div className="text-2xl font-mono font-bold text-amber-400">{player.interestRate}% a.a.</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Juros altos controlam a inflação e atraem capital estrangeiro, mas desaceleram o crescimento do PIB.
              </p>
            </div>

            <div className="flex items-center gap-2 mt-4">
              <button
                onClick={() => updateInterestRate(player.interestRate - 0.25)}
                className="flex-1 py-1.5 rounded-lg bg-[#21262d] hover:bg-[#30363d] text-white font-mono font-bold text-xs border border-[#30363d] transition active:scale-95"
              >
                -0.25%
              </button>
              <button
                onClick={() => updateInterestRate(player.interestRate + 0.25)}
                className="flex-1 py-1.5 rounded-lg bg-[#21262d] hover:bg-[#30363d] text-white font-mono font-bold text-xs border border-[#30363d] transition active:scale-95"
              >
                +0.25%
              </button>
            </div>
          </div>

          <div className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d] flex flex-col justify-between">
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
                Yield dos títulos públicos: <strong className="text-slate-200">{bondYield.toFixed(2)}% a.a.</strong> (Spread: +{ratingSpread}%)
              </p>
            </div>
          </div>

          <div className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d] flex flex-col justify-between">
            <div>
              <div className="text-xs text-slate-400 font-semibold mb-1">Serviço da Dívida (Juros Anuais)</div>
              <div className="text-2xl font-mono font-bold text-rose-400">${annualDebtServicing.toFixed(1)}B / ano</div>
              <p className="text-[11px] text-slate-400 mt-1">
                Dívida Bruta atual: <strong className="text-slate-200">${player.publicDebt.toFixed(1)}B</strong> ({player.debtToGdp}% do PIB)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
