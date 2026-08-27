import { Country, CreditRating } from '../types/country';

export interface EconomyCalculationResult {
  monthlyRevenue: number;
  monthlyExpenses: number;
  monthlyDebtInterest: number;
  monthlyNetBalance: number;
  annualRevenue: number;
  annualExpenses: number;
  updatedCountry: Country;
  gdpDeltaPercent: number;
  inflationDelta: number;
}

export function calculateCreditRating(debtToGdp: number, inflation: number, stability: number): CreditRating {
  if (debtToGdp < 45 && inflation < 4 && stability > 75) return 'AAA';
  if (debtToGdp < 65 && inflation < 6 && stability > 65) return 'AA';
  if (debtToGdp < 85 && inflation < 8 && stability > 55) return 'A';
  if (debtToGdp < 105 && inflation < 12 && stability > 45) return 'BBB';
  if (debtToGdp < 130 && inflation < 20 && stability > 35) return 'BB';
  if (debtToGdp < 160 && inflation < 35 && stability > 25) return 'B';
  if (debtToGdp < 220) return 'CCC';
  return 'D';
}

export function processCountryEconomy(country: Country): EconomyCalculationResult {
  const gdp = country.gdp; // $B
  const { taxRates, budgetExpenses } = country;

  // 1. Cálculo da Arrecadação Tributária Anual ($B)
  // Base aproximada:
  // Imposto de Renda incide sobre ~45% do PIB
  const incomeTaxRev = gdp * 0.45 * (taxRates.incomeTax / 100);
  // Imposto Corporativo incide sobre ~25% do PIB
  const corpTaxRev = gdp * 0.25 * (taxRates.corporateTax / 100);
  // IVA / Consumo incide sobre ~50% do PIB
  const vatRev = gdp * 0.50 * (taxRates.vat / 100);
  // Tarifas de Importação incidem sobre o comércio externo (~18% do PIB)
  const tariffRev = gdp * 0.18 * (taxRates.tariffs / 100);
  // Taxa de Carbono
  const carbonRev = gdp * 0.05 * (taxRates.carbonTax / 100);

  // Eficiência de arrecadação baseada na corrupção (menor corrupção = mais eficiência)
  const collectionEfficiency = 1 - (country.corruption / 200); // 0.65 a 0.95
  const annualRevenue = (incomeTaxRev + corpTaxRev + vatRev + tariffRev + carbonRev) * collectionEfficiency;

  // 2. Cálculo dos Gastos Públicos Anuais ($B)
  const baseExpenses = 
    budgetExpenses.defense +
    budgetExpenses.healthcare +
    budgetExpenses.education +
    budgetExpenses.infrastructure +
    budgetExpenses.socialSafety +
    budgetExpenses.researchTech +
    budgetExpenses.intelligence +
    budgetExpenses.greenTransition +
    (country.foreignAidBudget || 0);

  // 3. Juros da Dívida Pública Soberana ($B/ano)
  // Dívidas maiores ou ratings piores pagam spread adicional
  const ratingSpread = 
    country.creditRating === 'AAA' ? 0.0 :
    country.creditRating === 'AA' ? 0.4 :
    country.creditRating === 'A' ? 0.9 :
    country.creditRating === 'BBB' ? 1.8 :
    country.creditRating === 'BB' ? 3.5 :
    country.creditRating === 'B' ? 6.0 :
    country.creditRating === 'CCC' ? 10.0 : 18.0;

  const effectiveBondYield = Math.max(0.5, country.interestRate + ratingSpread);
  const annualDebtInterest = country.publicDebt * (effectiveBondYield / 100);

  const annualExpenses = baseExpenses + annualDebtInterest;

  // 4. Balanço Mensal ($B)
  const monthlyRevenue = annualRevenue / 12;
  const monthlyExpenses = baseExpenses / 12;
  const monthlyDebtInterest = annualDebtInterest / 12;
  const monthlyNetBalance = monthlyRevenue - (monthlyExpenses + monthlyDebtInterest);

  // 5. Atualização do Tesouro e Dívida
  let newTreasury = country.treasury + monthlyNetBalance;
  let newPublicDebt = country.publicDebt;

  if (newTreasury < 0) {
    // Se o Tesouro ficar negativo, o déficit é financiado emitindo nova Dívida Pública
    newPublicDebt += Math.abs(newTreasury);
    newTreasury = 0;
  } else if (monthlyNetBalance > 0 && country.publicDebt > 10) {
    // Amortização parcial voluntária da dívida com 30% do superávit
    const debtPaydown = Math.min(newPublicDebt * 0.02, monthlyNetBalance * 0.3);
    newPublicDebt -= debtPaydown;
    newTreasury -= debtPaydown;
  }

  // 6. Impacto no Crescimento do PIB (%)
  // Fatores de crescimento:
  // - Infraestrutura e Pesquisa impulsionam
  // - Carga tributária excessiva desacelera
  // - Estabilidade política e inflação controlada
  const taxBurden = (annualRevenue / gdp) * 100;
  const taxDrag = Math.max(0, (taxBurden - 35) * 0.04);
  const infraBoost = (budgetExpenses.infrastructure / gdp) * 8.0;
  const techBoost = (budgetExpenses.researchTech / gdp) * 12.0;
  const stabilityFactor = (country.stability - 50) * 0.03;
  const warDrag = (country.warExhaustion / 100) * 3.0;

  const monthlyGdpGrowth = ((country.gdpGrowth + infraBoost + techBoost + stabilityFactor - taxDrag - warDrag) / 12);
  const newGdp = Math.max(5, gdp * (1 + monthlyGdpGrowth / 100));
  const newDebtToGdp = +((newPublicDebt / newGdp) * 100).toFixed(1);

  // 7. Ajuste Dinâmico de Inflação
  // Déficit elevado e juros baixos geram pressão inflacionária
  const deficitPressure = monthlyNetBalance < 0 ? (Math.abs(monthlyNetBalance) / (gdp / 12)) * 0.8 : -0.1;
  const interestCooling = (country.interestRate - 4) * 0.05;
  const newInflation = Math.max(0.2, +(country.inflation + deficitPressure - interestCooling).toFixed(2));

  // 8. Novo Rating de Crédito
  const newRating = calculateCreditRating(newDebtToGdp, newInflation, country.stability);

  const updatedCountry: Country = {
    ...country,
    gdp: Math.round(newGdp),
    gdpPerCapita: Math.round((newGdp * 1e9) / country.population),
    treasury: +newTreasury.toFixed(2),
    publicDebt: +newPublicDebt.toFixed(2),
    debtToGdp: newDebtToGdp,
    inflation: newInflation,
    creditRating: newRating,
  };

  return {
    monthlyRevenue: +monthlyRevenue.toFixed(2),
    monthlyExpenses: +monthlyExpenses.toFixed(2),
    monthlyDebtInterest: +monthlyDebtInterest.toFixed(2),
    monthlyNetBalance: +monthlyNetBalance.toFixed(2),
    annualRevenue: +annualRevenue.toFixed(1),
    annualExpenses: +annualExpenses.toFixed(1),
    updatedCountry,
    gdpDeltaPercent: +(monthlyGdpGrowth * 12).toFixed(2),
    inflationDelta: +(newInflation - country.inflation).toFixed(2),
  };
}
