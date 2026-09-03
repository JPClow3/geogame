import { Country, CreditRating } from '../types/country';
import { INITIAL_POLICIES } from '../data/policies';

export const POLICY_ANNUAL_COSTS: Record<string, number> = Object.fromEntries(
  INITIAL_POLICIES.map(p => [p.id, p.annualCost || 0])
);

export function calculateActivePoliciesCost(activePolicies?: string[]): number {
  if (!activePolicies || activePolicies.length === 0) return 0;
  return activePolicies.reduce((sum, pId) => sum + (POLICY_ANNUAL_COSTS[pId] || 0), 0);
}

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
  unemploymentDelta: number;
  currencyStrengthDelta: number;
  hdiDelta: number;
  lifeExpectancyDelta: number;
  populationDelta: number;
}

const MIN_UNEMPLOYMENT = 0.5;
const MAX_UNEMPLOYMENT = 45;
const MIN_CURRENCY_STRENGTH = 10;
const MAX_CURRENCY_STRENGTH = 150;
const MIN_HDI = 0.4;
const MAX_HDI = 0.99;
const MIN_LIFE_EXPECTANCY = 40;
const MAX_LIFE_EXPECTANCY = 95;
const MIN_POPULATION = 1_000;

function finiteOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function round(value: number, decimals = 2): number {
  return Number(value.toFixed(decimals));
}

function calculateGdpPerCapita(gdp: number, population: number): number {
  return population > 0 ? Math.max(0, Math.round((gdp * 1e9) / population)) : 0;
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
  const gdp = Math.max(1, finiteOr(country.gdp, 1)); // $B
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
  // Custo de Manutenção Operacional de Megaprojetos Industriais Concluídos ($B/ano)
  const completedProjectsList = (country.industrialProjects || []).filter(p => p.isCompleted);
  const annualIndustrialMaintenance = completedProjectsList.reduce((sum, p) => sum + finiteOr(p.maintenanceCost, 0), 0);
  const activePoliciesCost = calculateActivePoliciesCost(country.activePolicies);

  const baseExpenses = 
    budgetExpenses.defense +
    budgetExpenses.healthcare +
    budgetExpenses.education +
    budgetExpenses.infrastructure +
    budgetExpenses.socialSafety +
    budgetExpenses.researchTech +
    budgetExpenses.intelligence +
    budgetExpenses.greenTransition +
    annualIndustrialMaintenance +
    activePoliciesCost +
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

  const annualGdpGrowth = country.gdpGrowth + infraBoost + techBoost + stabilityFactor - taxDrag - warDrag;
  const monthlyGdpGrowth = annualGdpGrowth / 12;
  const newGdp = Math.max(5, gdp * (1 + monthlyGdpGrowth / 100));
  const newDebtToGdp = +((newPublicDebt / newGdp) * 100).toFixed(1);

  // 7. Ajuste Dinâmico de Inflação
  // Déficit elevado e juros baixos geram pressão inflacionária
  const deficitPressure = monthlyNetBalance < 0 ? (Math.abs(monthlyNetBalance) / (gdp / 12)) * 0.8 : -0.1;
  const interestCooling = (country.interestRate - 4) * 0.05;
  const newInflation = Math.max(0.2, +(country.inflation + deficitPressure - interestCooling).toFixed(2));

  // 8. Novo Rating de Crédito
  const newRating = calculateCreditRating(newDebtToGdp, newInflation, country.stability);

  // 9. Dinâmica do mercado de trabalho
  // A taxa estrutural evita que o desemprego apenas acumule ruído ao longo de
  // 9. Dinâmica do mercado de trabalho e Mecânicas de Desdolarização / BRICS
  // A taxa estrutural evita que o desemprego apenas acumule ruído ao longo de
  // centenas de turnos. Crescimento reduz o desemprego pela lei de Okun;
  // guerra, sanções e falta de investimento público fazem o caminho inverso.
  const currentUnemployment = clamp(finiteOr(country.unemployment, 8), MIN_UNEMPLOYMENT, MAX_UNEMPLOYMENT);
  const sanctionsSuffered = (country.sanctionsSufferedFrom || []).length;
  const atWar = (country.atWarWith || []).length > 0;
  const industrialProjects = country.industrialProjects || [];
  const completedProjects = industrialProjects.filter(project => project.isCompleted).length;
  const projectsInProgress = industrialProjects.filter(project => !project.isCompleted).length;
  const infrastructureShare = (budgetExpenses.infrastructure / gdp) * 100;

  // Escudo de Desdolarização BRICS contra Sanções Ocidentais:
  // Países que adotam LOCAL_BRICS ou integram o BRICS mitigam até 45% do impacto das sanções financeiras em dólar
  const bricsPreference = country.tradeCurrencyPreference === 'LOCAL_BRICS';
  const isBricsMember = (country.alliances || []).includes('BRICS');
  const bricsDeDollarizationRatio = bricsPreference ? 0.75 : isBricsMember ? 0.50 : 0.0;
  const effectiveSanctions = sanctionsSuffered * (1 - 0.45 * bricsDeDollarizationRatio);

  const structuralUnemployment = clamp(
    2.5 + (1 - finiteOr(country.hdi, 0.7)) * 12 + finiteOr(country.corruption, 50) * 0.025 +
      Math.max(0, 50 - finiteOr(country.stability, 50)) * 0.04,
    2,
    25,
  );
  const unemploymentDelta =
    (structuralUnemployment - currentUnemployment) * 0.01 -
    (annualGdpGrowth * 0.4) / 12 +
    (atWar ? 0.025 : 0) +
    finiteOr(country.warExhaustion, 0) * 0.0005 +
    Math.min(0.2, effectiveSanctions * 0.025) -
    clamp(infrastructureShare, 0, 8) * 0.01 -
    completedProjects * 0.015 -
    projectsInProgress * 0.005;
  const newUnemployment = round(
    clamp(currentUnemployment + unemploymentDelta, MIN_UNEMPLOYMENT, MAX_UNEMPLOYMENT),
    2,
  );

  // 10. População, desenvolvimento humano e expectativa de vida
  // As taxas são mensais, mas as premissas são anuais para manter os efeitos
  // graduais. Conflitos também têm uma perda civil direta além das baixas
  // militares aplicadas pelo simulador de combate.
  const currentPopulation = Math.max(MIN_POPULATION, Math.round(finiteOr(country.population, MIN_POPULATION)));
  const annualNaturalPopulationRate = 0.011 - finiteOr(country.hdi, 0.7) * 0.013;
  const annualMigrationRate = clamp(
    (finiteOr(country.stability, 50) - 50) * 0.00002 -
      Math.max(0, currentUnemployment - 8) * 0.0001 +
      (finiteOr(country.currencyStrength, 80) - 80) * 0.00001 -
      effectiveSanctions * 0.0004 -
      (atWar ? 0.003 : 0) -
      finiteOr(country.warExhaustion, 0) * 0.00002,
    -0.02,
    0.01,
  );
  const monthlyCivilianWarCasualtyRate = atWar
    ? 0.00002 + finiteOr(country.warExhaustion, 0) * 0.000001
    : 0;
  const populationDelta = Math.round(
    currentPopulation * ((annualNaturalPopulationRate + annualMigrationRate) / 12 - monthlyCivilianWarCasualtyRate),
  );
  const newPopulation = Math.max(MIN_POPULATION, currentPopulation + populationDelta);

  const newGdpPerCapita = calculateGdpPerCapita(newGdp, newPopulation);
  const previousGdpPerCapita = Math.max(
    1,
    finiteOr(country.gdpPerCapita, calculateGdpPerCapita(gdp, currentPopulation)),
  );
  const annualizedIncomeGrowth = ((newGdpPerCapita / previousGdpPerCapita) - 1) * 12;
  const healthcarePerCapita = (Math.max(0, finiteOr(budgetExpenses.healthcare, 0)) * 1e9) / newPopulation;
  const educationPerCapita = (Math.max(0, finiteOr(budgetExpenses.education, 0)) * 1e9) / newPopulation;
  const socialSafetyShare = (Math.max(0, finiteOr(budgetExpenses.socialSafety, 0)) / gdp) * 100;
  const researchShare = (Math.max(0, finiteOr(budgetExpenses.researchTech, 0)) / gdp) * 100;
  const annualHdiChange = clamp(
    annualizedIncomeGrowth * 0.12 +
      (healthcarePerCapita - 300) * 0.0000008 +
      (educationPerCapita - 300) * 0.0000006 +
      (infrastructureShare - 1) * 0.0004 +
      (researchShare - 0.3) * 0.0003 +
      (socialSafetyShare - 3) * 0.0002 -
      Math.max(0, newInflation - 4) * 0.0007 -
      finiteOr(country.warExhaustion, 0) * 0.00006 -
      effectiveSanctions * 0.0005 -
      (atWar ? 0.0008 : 0),
    -0.015,
    0.015,
  );
  const hdiDelta = annualHdiChange / 12;
  const currentHdi = clamp(finiteOr(country.hdi, 0.7), MIN_HDI, MAX_HDI);
  const newHdi = round(clamp(currentHdi + hdiDelta, MIN_HDI, MAX_HDI), 5);

  const annualLifeExpectancyChange =
    annualHdiChange * 10 +
    (healthcarePerCapita - 300) * 0.00005 +
    (educationPerCapita - 300) * 0.000015 +
    (socialSafetyShare - 3) * 0.02 -
    Math.max(0, newInflation - 4) * 0.01 -
    finiteOr(country.warExhaustion, 0) * 0.0007 -
    effectiveSanctions * 0.015 -
    (atWar ? 0.08 : 0);
  const lifeExpectancyDelta = annualLifeExpectancyChange / 12;
  const newLifeExpectancy = round(
    clamp(
      finiteOr(country.lifeExpectancy, 70) + lifeExpectancyDelta,
      MIN_LIFE_EXPECTANCY,
      MAX_LIFE_EXPECTANCY,
    ),
    3,
  );

  // 11. Força cambial
  // O saldo comercial usa o último mês fechado pelo motor de comércio. Uma
  // moeda forte exige inflação controlada, juro real e estabilidade, mas é
  // penalizada por dívida, guerra e sanções persistentes.
  const tradeBalanceMonthly = finiteOr(country.tradeBalanceMonthly, 0);
  const tradeSignal = clamp(
    (tradeBalanceMonthly / Math.max(gdp / 12, 1)) * 100,
    -10,
    10,
  ) * 0.06;
  const ratingSignal: Record<CreditRating, number> = {
    AAA: 0.35,
    AA: 0.25,
    A: 0.15,
    BBB: 0.05,
    BB: 0,
    B: -0.1,
    CCC: -0.2,
    D: -0.35,
  };
  const currentCurrencyStrength = clamp(
    finiteOr(country.currencyStrength, 80),
    MIN_CURRENCY_STRENGTH,
    MAX_CURRENCY_STRENGTH,
  );

  // Impacto do padrão de liquidação BRICS na força cambial:
  // Se os fundamentos estão sadios (inflação controlada), liquidar em moeda local constrói autonomia cambial (+0.25 a +0.35)
  // Se a inflação estiver descontrolada (>10%), desancorar do dólar gera desvalorização/volatilidade cambial (-0.25)
  let bricsMonetaryEffect = 0;
  if (bricsPreference || isBricsMember) {
    if (newInflation < 5.5 && tradeBalanceMonthly >= 0) {
      bricsMonetaryEffect = 0.30;
    } else if (newInflation > 10.0 || country.stability < 40) {
      bricsMonetaryEffect = -0.25;
    } else {
      bricsMonetaryEffect = 0.10;
    }
  }

  const currencyStrengthDelta = round(
    tradeSignal +
      (4 - newInflation) * 0.08 +
      clamp((finiteOr(country.interestRate, 4) - newInflation - 1.5) * 0.04, -0.5, 0.5) +
      (finiteOr(country.stability, 50) - 50) * 0.015 +
      annualGdpGrowth * 0.025 +
      ratingSignal[country.creditRating] +
      bricsMonetaryEffect -
      Math.min(1.8, effectiveSanctions * 0.3) -
      (atWar ? 0.25 : 0) -
      finiteOr(country.warExhaustion, 0) * 0.003 -
      Math.max(0, newDebtToGdp - 80) * 0.004,
    2,
  );
  const newCurrencyStrength = round(
    clamp(currentCurrencyStrength + currencyStrengthDelta, MIN_CURRENCY_STRENGTH, MAX_CURRENCY_STRENGTH),
    2,
  );

  const updatedCountry: Country = {
    ...country,
    gdp: Math.round(newGdp),
    gdpGrowth: round(annualGdpGrowth, 2),
    gdpPerCapita: newGdpPerCapita,
    population: newPopulation,
    unemployment: newUnemployment,
    hdi: newHdi,
    lifeExpectancy: newLifeExpectancy,
    treasury: +newTreasury.toFixed(2),
    publicDebt: +newPublicDebt.toFixed(2),
    debtToGdp: newDebtToGdp,
    inflation: newInflation,
    creditRating: newRating,
    currencyStrength: newCurrencyStrength,
  };

  return {
    monthlyRevenue: +monthlyRevenue.toFixed(2),
    monthlyExpenses: +monthlyExpenses.toFixed(2),
    monthlyDebtInterest: +monthlyDebtInterest.toFixed(2),
    monthlyNetBalance: +monthlyNetBalance.toFixed(2),
    annualRevenue: +annualRevenue.toFixed(1),
    annualExpenses: +annualExpenses.toFixed(1),
    updatedCountry,
    gdpDeltaPercent: +annualGdpGrowth.toFixed(2),
    inflationDelta: +(newInflation - country.inflation).toFixed(2),
    unemploymentDelta: +((newUnemployment - currentUnemployment)).toFixed(2),
    currencyStrengthDelta: +((newCurrencyStrength - currentCurrencyStrength)).toFixed(2),
    hdiDelta: +(newHdi - currentHdi).toFixed(5),
    lifeExpectancyDelta: +(newLifeExpectancy - finiteOr(country.lifeExpectancy, 70)).toFixed(3),
    populationDelta: newPopulation - currentPopulation,
  };
}

export interface FiscalBreakdown {
  totalAnnualRevenue: number;
  totalAnnualExpenses: number;
  annualNetBalance: number;
  monthlyNetBalance: number;
  incomeTaxRev: number;
  corpTaxRev: number;
  vatRev: number;
  tariffRev: number;
  carbonRev: number;
  baseExpenses: number;
  activePoliciesCost: number;
  annualIndustrialMaintenance: number;
  annualDebtServicing: number;
  bondYield: number;
}

export function calculateFiscalBreakdown(country: Country): FiscalBreakdown {
  const gdp = Math.max(1, finiteOr(country.gdp, 1));
  const { taxRates, budgetExpenses } = country;

  const incomeTaxRev = gdp * 0.45 * (taxRates.incomeTax / 100);
  const corpTaxRev = gdp * 0.25 * (taxRates.corporateTax / 100);
  const vatRev = gdp * 0.50 * (taxRates.vat / 100);
  const tariffRev = gdp * 0.18 * (taxRates.tariffs / 100);
  const carbonRev = gdp * 0.05 * (taxRates.carbonTax / 100);

  const collectionEfficiency = 1 - (country.corruption / 200);
  const totalAnnualRevenue = (incomeTaxRev + corpTaxRev + vatRev + tariffRev + carbonRev) * collectionEfficiency;

  const completedProjectsList = (country.industrialProjects || []).filter(p => p.isCompleted);
  const annualIndustrialMaintenance = completedProjectsList.reduce((sum, p) => sum + finiteOr(p.maintenanceCost, 0), 0);
  const activePoliciesCost = calculateActivePoliciesCost(country.activePolicies);

  const baseExpenses = 
    budgetExpenses.defense +
    budgetExpenses.healthcare +
    budgetExpenses.education +
    budgetExpenses.infrastructure +
    budgetExpenses.socialSafety +
    budgetExpenses.researchTech +
    budgetExpenses.intelligence +
    budgetExpenses.greenTransition +
    annualIndustrialMaintenance +
    activePoliciesCost +
    (country.foreignAidBudget || 0);

  const ratingSpread = 
    country.creditRating === 'AAA' ? 0.0 :
    country.creditRating === 'AA' ? 0.4 :
    country.creditRating === 'A' ? 0.9 :
    country.creditRating === 'BBB' ? 1.8 :
    country.creditRating === 'BB' ? 3.5 :
    country.creditRating === 'B' ? 6.0 :
    country.creditRating === 'CCC' ? 10.0 : 18.0;

  const bondYield = country.interestRate + ratingSpread;
  const annualDebtServicing = country.publicDebt * (bondYield / 100);
  const totalAnnualExpenses = baseExpenses + annualDebtServicing;
  const annualNetBalance = totalAnnualRevenue - totalAnnualExpenses;
  const monthlyNetBalance = annualNetBalance / 12;

  return {
    totalAnnualRevenue,
    totalAnnualExpenses,
    annualNetBalance,
    monthlyNetBalance,
    incomeTaxRev,
    corpTaxRev,
    vatRev,
    tariffRev,
    carbonRev,
    baseExpenses,
    activePoliciesCost,
    annualIndustrialMaintenance,
    annualDebtServicing,
    bondYield,
  };
}

export function calculateMonthlyNetBalance(country: Country): number {
  return calculateFiscalBreakdown(country).monthlyNetBalance;
}
