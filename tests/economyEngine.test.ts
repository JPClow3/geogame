import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_MAJOR_COUNTRIES } from '../src/data/countries';
import { 
  processCountryEconomy, 
  calculateFiscalBreakdown, 
  calculateActivePoliciesCost,
  calculateMonthlyNetBalance 
} from '../src/engine/economyEngine';
import type { Country } from '../src/types/country';

function cloneCountry(country: Country): Country {
  return JSON.parse(JSON.stringify(country)) as Country;
}

function brazil(): Country {
  return cloneCountry(INITIAL_MAJOR_COUNTRIES.BRA);
}

test('updates every previously static economic and demographic metric', () => {
  const country = brazil();
  const result = processCountryEconomy(country);
  const updated = result.updatedCountry;

  assert.notEqual(updated.unemployment, country.unemployment);
  assert.notEqual(updated.currencyStrength, country.currencyStrength);
  assert.notEqual(updated.hdi, country.hdi);
  assert.notEqual(updated.lifeExpectancy, country.lifeExpectancy);
  assert.notEqual(updated.population, country.population);
  assert.equal(updated.gdpPerCapita, Math.round((updated.gdp * 1e9) / updated.population));
  assert.equal(result.populationDelta, updated.population - country.population);
});

test('strong growth and industrial investment reduce unemployment', () => {
  const weak = brazil();
  weak.gdpGrowth = -4;
  weak.budgetExpenses.infrastructure = 0;
  weak.industrialProjects = [];

  const strong = brazil();
  strong.gdpGrowth = 8;
  strong.budgetExpenses.infrastructure = 80;
  strong.industrialProjects = [{
    id: 'completed-factory',
    countryId: strong.id,
    name: 'Fábrica de teste',
    type: 'steel_mill',
    commodityId: 'heavyMachinery',
    costTreasury: 1,
    totalMonths: 1,
    monthsRemaining: 0,
    isCompleted: true,
    monthlyOutputBoost: 10,
    stockpileCapacityBoost: 10,
    maintenanceCost: 0.1,
  }];

  assert.ok(processCountryEconomy(strong).updatedCountry.unemployment < processCountryEconomy(weak).updatedCountry.unemployment);
});

test('inflation, rates, trade, sanctions, and war move currency strength', () => {
  const stable = brazil();
  stable.inflation = 2;
  stable.interestRate = 7;
  stable.tradeBalanceMonthly = 12;
  stable.sanctionsSufferedFrom = [];
  stable.atWarWith = [];

  const distressed = brazil();
  distressed.inflation = 10;
  distressed.interestRate = 1;
  distressed.tradeBalanceMonthly = -12;
  distressed.sanctionsSufferedFrom = ['USA', 'GBR'];
  distressed.atWarWith = ['ARG'];
  distressed.warExhaustion = 60;

  const stableResult = processCountryEconomy(stable).updatedCountry;
  const distressedResult = processCountryEconomy(distressed).updatedCountry;

  assert.ok(stableResult.currencyStrength > distressedResult.currencyStrength);
  assert.notEqual(stableResult.currencyStrength, stable.currencyStrength);
  assert.notEqual(distressedResult.currencyStrength, distressed.currencyStrength);
});

test('healthcare and education spending improve development outcomes', () => {
  const lowInvestment = brazil();
  lowInvestment.budgetExpenses.healthcare = 1;
  lowInvestment.budgetExpenses.education = 1;

  const highInvestment = brazil();
  highInvestment.budgetExpenses.healthcare = 240;
  highInvestment.budgetExpenses.education = 180;

  const low = processCountryEconomy(lowInvestment).updatedCountry;
  const high = processCountryEconomy(highInvestment).updatedCountry;

  assert.ok(high.hdi > low.hdi);
  assert.ok(high.lifeExpectancy > low.lifeExpectancy);
});

test('war produces population, employment, and human-development pressure', () => {
  const peaceful = brazil();
  peaceful.warExhaustion = 0;

  const war = brazil();
  war.atWarWith = ['ARG'];
  war.warExhaustion = 60;

  const peacefulResult = processCountryEconomy(peaceful).updatedCountry;
  const warResult = processCountryEconomy(war).updatedCountry;

  assert.ok(warResult.population < peacefulResult.population);
  assert.ok(warResult.unemployment > peacefulResult.unemployment);
  assert.ok(warResult.hdi < peacefulResult.hdi);
  assert.ok(warResult.lifeExpectancy < peacefulResult.lifeExpectancy);
  assert.ok(warResult.currencyStrength < peacefulResult.currencyStrength);
});

test('derived metrics stay bounded and processing does not mutate the input country', () => {
  const country = brazil();
  country.unemployment = 0;
  country.currencyStrength = 150;
  country.hdi = 0.99;
  country.lifeExpectancy = 95;
  country.population = 1_000;

  const before = cloneCountry(country);
  const updated = processCountryEconomy(country).updatedCountry;

  assert.deepEqual(country, before);
  assert.ok(updated.unemployment >= 0.5 && updated.unemployment <= 45);
  assert.ok(updated.currencyStrength >= 10 && updated.currencyStrength <= 150);
  assert.ok(updated.hdi >= 0.4 && updated.hdi <= 0.99);
  assert.ok(updated.lifeExpectancy >= 40 && updated.lifeExpectancy <= 95);
  assert.ok(updated.population >= 1_000);
});

test('active policy annual ongoing costs are calculated and increase expenses/deduct treasury', () => {
  const withoutPolicy = brazil();
  withoutPolicy.activePolicies = [];

  const withPolicies = brazil();
  // POL_UNIVERSAL_BASIC_INCOME (cost: 35B/yr) + POL_REDUCE_CORP_TAX (cost: 8B/yr)
  withPolicies.activePolicies = ['POL_UNIVERSAL_BASIC_INCOME', 'POL_REDUCE_CORP_TAX'];

  const policyCosts = calculateActivePoliciesCost(withPolicies.activePolicies);
  assert.equal(policyCosts, 43); // 35 + 8

  const resWithout = processCountryEconomy(withoutPolicy);
  const resWith = processCountryEconomy(withPolicies);

  // Annual expenses should be higher by exactly $43B
  assert.equal(+(resWith.annualExpenses - resWithout.annualExpenses).toFixed(1), 43.0);
  // Monthly net balance must reflect the policy cost (~$3.58B/mo less)
  assert.ok(resWith.monthlyNetBalance < resWithout.monthlyNetBalance);
  assert.equal(+(resWithout.monthlyNetBalance - resWith.monthlyNetBalance).toFixed(2), +(43 / 12).toFixed(2));
});

test('calculateFiscalBreakdown unifies all budget outlays, corruption efficiency and sovereign bond yields', () => {
  const country = brazil();
  country.activePolicies = ['POL_CARBON_TAX_CREDITS']; // 3B/yr
  const breakdown = calculateFiscalBreakdown(country);

  assert.ok(breakdown.totalAnnualRevenue > 0);
  assert.ok(breakdown.totalAnnualExpenses > 0);
  assert.equal(breakdown.activePoliciesCost, 3);
  assert.equal(breakdown.monthlyNetBalance, calculateMonthlyNetBalance(country));
  assert.equal(
    +(breakdown.totalAnnualRevenue - breakdown.totalAnnualExpenses).toFixed(1),
    +breakdown.annualNetBalance.toFixed(1)
  );
});
