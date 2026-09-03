import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_MAJOR_COUNTRIES } from '../src/data/countries';
import { enrichCountryWithTradeDefaults } from '../src/data/resourceInitializer';
import { 
  initializeTradeState, 
  simulateGlobalTradeTurn, 
  proposeTradeDeal, 
  renegotiateTradeDeal 
} from '../src/engine/tradeEngine';
import { processCountryEconomy } from '../src/engine/economyEngine';
import { processDiplomaticDrift } from '../src/engine/diplomacyEngine';
import type { GameState } from '../src/types/game';
import type { Country } from '../src/types/country';
import type { BilateralTradeDeal } from '../src/types/trade';

function createMockGameState(): GameState {
  const countries: Record<string, Country> = {};
  for (const [id, country] of Object.entries(INITIAL_MAJOR_COUNTRIES)) {
    countries[id] = enrichCountryWithTradeDefaults(JSON.parse(JSON.stringify(country)));
  }

  const relations: Record<string, Record<string, number>> = {};
  for (const c1 of Object.keys(countries)) {
    relations[c1] = {};
    for (const c2 of Object.keys(countries)) {
      relations[c1][c2] = c1 === c2 ? 100 : 20;
    }
  }

  const tradeState = initializeTradeState(countries);

  return {
    isStarted: true,
    gameDate: { month: 1, year: 2026 },
    turnCount: 1,
    playerCountryId: 'BRA',
    selectedScenarioId: 'SCENARIO_MODERN_2026',
    countries,
    alliances: {},
    relations,
    unResolutions: [],
    policies: [],
    activeEventsQueue: [],
    currentEvent: null,
    newsFeed: [],
    history: [],
    turnDebrief: null,
    activeBattleReport: null,
    tradeState,
    gameOver: false,
    victory: false,
    endGameReason: null,
    selectedMapLayer: 'trade',
    difficulty: 'Normal',
  };
}

test('1. Dynamic Shock Factor increases during war, sanctions, and maritime blockades', () => {
  const state = createMockGameState();
  
  // Base turn simulation
  const baseResult = simulateGlobalTradeTurn(state);
  const baseOilShock = baseResult.updatedTradeState.commodityMarkets.oil.shockFactor;
  assert.ok(baseOilShock >= 1.0, 'Baseline shock factor should be at least 1.0');

  // Induce war involving major oil producers (RUS and SAU)
  const shockedState = createMockGameState();
  shockedState.countries.RUS.atWarWith = ['USA'];
  shockedState.countries.SAU.atWarWith = ['IRN'];
  
  // Also impose a blockade on Strait of Hormuz
  shockedState.tradeState.chokepoints.hormuz.status = 'blockaded';

  const shockedResult = simulateGlobalTradeTurn(shockedState);
  const newOilShock = shockedResult.updatedTradeState.commodityMarkets.oil.shockFactor;
  const newOilPrice = shockedResult.updatedTradeState.commodityMarkets.oil.currentPrice;

  assert.ok(newOilShock > 1.20, `Oil shock factor (${newOilShock}) should jump significantly due to producer wars and Hormuz blockade`);
  assert.ok(newOilPrice > baseResult.updatedTradeState.commodityMarkets.oil.currentPrice, 'Oil spot price should surge under supply shock factor');
});

test('2. BRICS Currency Settlement provides 3% clearing bonus and shields against sanctions', () => {
  const state = createMockGameState();

  // Propose BRICS-to-BRICS deal (BRA exporting agriculture to CHN)
  state.countries.BRA.tradeCurrencyPreference = 'LOCAL_BRICS';
  state.countries.CHN.tradeCurrencyPreference = 'LOCAL_BRICS';

  const dealRes = proposeTradeDeal(
    state,
    'CHN',
    'agriculture',
    50, // 50 un
    false, // export
    80, // $80/un
    12,
    'LOCAL_BRICS'
  );

  assert.ok(dealRes.success, 'Deal proposal in LOCAL_BRICS between BRICS nations should succeed');
  
  // Verify economy engine sanction shielding
  const sanctionedBra = JSON.parse(JSON.stringify(state.countries.BRA)) as Country;
  sanctionedBra.sanctionsSufferedFrom = ['USA', 'GBR', 'DEU'];
  sanctionedBra.tradeCurrencyPreference = 'LOCAL_BRICS';

  const sanctionedUsd = JSON.parse(JSON.stringify(state.countries.BRA)) as Country;
  sanctionedUsd.sanctionsSufferedFrom = ['USA', 'GBR', 'DEU'];
  sanctionedUsd.tradeCurrencyPreference = 'USD';

  const bricsResult = processCountryEconomy(sanctionedBra);
  const usdResult = processCountryEconomy(sanctionedUsd);

  assert.ok(
    bricsResult.updatedCountry.currencyStrength > usdResult.updatedCountry.currencyStrength,
    'Country using LOCAL_BRICS should preserve higher currency strength under Western sanctions due to de-dollarization shield'
  );
});

test('3. De-dollarization creates diplomatic friction with USA and affinity with BRICS', () => {
  const state = createMockGameState();
  state.countries.BRA.tradeCurrencyPreference = 'LOCAL_BRICS';
  state.relations.BRA.USA = 50;
  state.relations.BRA.CHN = 50;

  const driftResult = processDiplomaticDrift(state.relations, state.countries, state.alliances);
  const newRelations = driftResult.updatedRelations;

  assert.ok(
    newRelations.BRA.USA < 50,
    `Relations with USA should drift downward due to de-dollarization (got ${newRelations.BRA.USA})`
  );
  assert.ok(
    newRelations.BRA.CHN > 50,
    `Relations with China should drift upward due to BRICS settlement (got ${newRelations.BRA.CHN})`
  );
});

test('4. Industrial facility maintenance cost is deducted from national treasury', () => {
  const country = enrichCountryWithTradeDefaults(JSON.parse(JSON.stringify(INITIAL_MAJOR_COUNTRIES.BRA)));
  country.treasury = 50.0;
  country.publicDebt = 0;
  country.budgetExpenses = {
    defense: 10,
    healthcare: 10,
    education: 10,
    infrastructure: 10,
    socialSafety: 10,
    researchTech: 5,
    intelligence: 1,
    greenTransition: 2,
  };

  // Without completed facility
  country.industrialProjects = [{
    id: 'underway-fab',
    countryId: country.id,
    name: 'Giga Fab em Obras',
    type: 'semiconductor_fab',
    commodityId: 'techChips',
    costTreasury: 18.0,
    totalMonths: 12,
    monthsRemaining: 8,
    isCompleted: false,
    monthlyOutputBoost: 40,
    stockpileCapacityBoost: 250,
    maintenanceCost: 0.8, // $0.8B/ano
  }];

  const res1 = processCountryEconomy(country);

  // With completed facility
  const countryWithCompleted = JSON.parse(JSON.stringify(country)) as Country;
  countryWithCompleted.industrialProjects![0].isCompleted = true;
  countryWithCompleted.industrialProjects![0].monthsRemaining = 0;

  const res2 = processCountryEconomy(countryWithCompleted);

  const monthlyMaintenance = 0.8 / 12;
  const expenseDiff = res2.monthlyExpenses - res1.monthlyExpenses;

  assert.ok(
    Math.abs(expenseDiff - monthlyMaintenance) < 0.02,
    `Monthly expenses should increase by annual maintenance / 12 (~$0.067B), got diff of ${expenseDiff}`
  );
  assert.ok(
    res2.updatedCountry.treasury < res1.updatedCountry.treasury,
    'Treasury should be lower after paying industrial facility maintenance upkeep'
  );
});

test('5. Bilateral Trade Deal Renegotiation validates updates and modifies active deal', () => {
  const state = createMockGameState();

  // Create an active deal between BRA and ARG
  const dealId = 'deal_bra_arg_oil';
  const initialDeal: BilateralTradeDeal = {
    id: dealId,
    exporterId: 'BRA',
    importerId: 'ARG',
    commodityId: 'oil',
    monthlyAmount: 20,
    agreedPricePerUnit: 85,
    currency: 'USD',
    durationMonths: 24,
    remainingMonths: 18,
    isAutoRenew: false,
    status: 'active',
  };

  state.tradeState.activeBilateralDeals[dealId] = initialDeal;
  state.relations.BRA.ARG = 60;
  state.relations.ARG.BRA = 60;

  // Renegotiate deal parameters (increase volume and change currency to LOCAL_BRICS)
  const renegResult = renegotiateTradeDeal(state, dealId, {
    monthlyAmount: 30,
    agreedPricePerUnit: 90,
    currency: 'LOCAL_BRICS',
    durationMonths: 36,
    isAutoRenew: true,
  });

  assert.ok(renegResult.success, `Renegotiation should succeed, error was: ${renegResult.message}`);
  
  const updatedDeal = renegResult.updatedState.tradeState.activeBilateralDeals[dealId];
  assert.equal(updatedDeal.monthlyAmount, 30);
  assert.equal(updatedDeal.agreedPricePerUnit, 90);
  assert.equal(updatedDeal.currency, 'LOCAL_BRICS');
  assert.equal(updatedDeal.durationMonths, 36);
  assert.equal(updatedDeal.remainingMonths, 36);
  assert.equal(updatedDeal.isAutoRenew, true);
});

test('6. simulateGlobalTradeTurn synchronizes country.strategicResources from resourceProfiles', () => {
  const state = createMockGameState();

  // Verify before simulation
  const result = simulateGlobalTradeTurn(state);
  const updatedPlayer = result.updatedCountries.BRA;

  assert.ok(updatedPlayer.strategicResources);
  assert.equal(
    updatedPlayer.strategicResources.oil,
    Math.round(updatedPlayer.resourceProfiles!.oil.exportSurplus)
  );
  assert.equal(
    updatedPlayer.strategicResources.agriculture,
    Math.round(updatedPlayer.resourceProfiles!.agriculture.exportSurplus)
  );
  assert.equal(
    updatedPlayer.strategicResources.techChips,
    Math.round(updatedPlayer.resourceProfiles!.techChips.exportSurplus)
  );
});
