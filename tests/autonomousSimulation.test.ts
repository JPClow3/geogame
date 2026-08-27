import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_ALLIANCES } from '../src/data/alliances';
import { INITIAL_MAJOR_COUNTRIES } from '../src/data/countries';
import { INITIAL_POLICIES } from '../src/data/policies';
import { initializeTradeState } from '../src/engine/tradeEngine';
import { processAITurn } from '../src/engine/aiEngine';
import { processActiveConflicts } from '../src/engine/conflictEngine';
import { enqueueEventSuccessor, filterEventCandidates } from '../src/engine/eventEngine';
import { evaluateVictory } from '../src/engine/victoryEngine';
import type { Country } from '../src/types/country';
import type { GameEvent } from '../src/types/events';
import type { GameState } from '../src/types/game';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function countries(): Record<string, Country> {
  return clone(INITIAL_MAJOR_COUNTRIES);
}

function relationsFor(countryMap: Record<string, Country>): Record<string, Record<string, number>> {
  const ids = Object.keys(countryMap);
  return Object.fromEntries(ids.map(firstId => [
    firstId,
    Object.fromEntries(ids.map(secondId => [secondId, firstId === secondId ? 100 : 20])),
  ]));
}

function baseState(countryMap = countries()): GameState {
  const relations = relationsFor(countryMap);
  return {
    isStarted: true,
    gameDate: { month: 1, year: 2026 },
    turnCount: 1,
    playerCountryId: 'BRA',
    selectedScenarioId: 'SCENARIO_2026_DEFAULT',
    difficulty: 'Normal',
    countries: countryMap,
    relations,
    alliances: clone(INITIAL_ALLIANCES),
    unResolutions: [],
    policies: clone(INITIAL_POLICIES),
    activeEventsQueue: [],
    currentEvent: null,
    newsFeed: [],
    history: [{
      dateLabel: 'Jan 2026', month: 1, year: 2026,
      gdp: countryMap.BRA.gdp, treasury: countryMap.BRA.treasury,
      publicDebt: countryMap.BRA.publicDebt, inflation: countryMap.BRA.inflation,
      stability: countryMap.BRA.stability, approval: countryMap.BRA.approvalRating,
      militaryPower: 0,
    }],
    turnDebrief: null,
    activeBattleReport: null,
    territoryControl: Object.fromEntries(Object.keys(countryMap).map(id => [id, 100])),
    warStartTurns: {},
    eventHistory: [],
    tradeState: initializeTradeState(countryMap),
    gameOver: false,
    victory: false,
    endGameReason: null,
    selectedMapLayer: 'diplomacy',
  };
}

test('AI processes politics, strategy, and bilateral decisions for non-player countries', () => {
  const countryMap = countries();
  const before = clone(countryMap);
  const result = processAITurn({
    countries: countryMap,
    relations: relationsFor(countryMap),
    alliances: INITIAL_ALLIANCES,
    policies: INITIAL_POLICIES,
    playerCountryId: 'BRA',
    turnCount: 2,
  });

  assert.ok(Object.keys(result.politicalDeltas).length > 1);
  assert.notDeepEqual(result.updatedCountries.USA.factions, before.USA.factions);
  assert.ok(result.actionLog.some(action => action.actorId !== 'BRA'));
  assert.deepEqual(result.updatedCountries.BRA, before.BRA);
});

test('conflict resolution processes AI fronts, accumulates territory shifts, and ends exhausted wars', () => {
  const countryMap = countries();
  countryMap.RUS.atWarWith = ['UKR'];
  countryMap.UKR.atWarWith = ['RUS'];
  countryMap.RUS.warExhaustion = 75;
  countryMap.UKR.warExhaustion = 75;

  const result = processActiveConflicts({
    countries: countryMap,
    dateLabel: 'Fevereiro 2026',
    turnNumber: 2,
    territoryLedger: { RUS: 100, UKR: 100 },
  });

  assert.equal(result.battleReports.length, 1);
  assert.equal(result.updatedCountries.RUS.atWarWith.length, 0);
  assert.equal(result.updatedCountries.UKR.atWarWith.length, 0);
  assert.ok(Object.values(result.territoryLedger).some(value => value !== 100));
  assert.ok(result.diplomaticUpdates.some(message => /CAPITULAÇÃO|CESSAR-FOGO/.test(message)));
});

test('event selection rejects incompatible maritime crises and supports successor queues', () => {
  const state = baseState();
  const candidates = filterEventCandidates({ ...state, playerCountryId: 'CHE' }, {
    playerCountryId: 'CHE',
    recentEventIds: [],
    landlockedCountryIds: ['CHE'],
  });
  assert.equal(candidates.some(event => event.id === 'EVT_PANAMA_CANAL_EXTREME_DROUGHT'), false);

  const root: GameEvent = {
    id: 'ROOT__NEXT__FOLLOWUP', title: 'Root', category: 'Geopolítica',
    description: '', lore: '', choices: [], urgency: 'Média',
  };
  const successor: GameEvent = {
    id: 'FOLLOWUP', title: 'Follow-up', category: 'Geopolítica',
    description: '', lore: '', choices: [], urgency: 'Média',
  };
  assert.equal(enqueueEventSuccessor([], root, undefined, [root, successor])[0].id, 'FOLLOWUP');
});

test('victory scales from the country baseline and still enforces hard defeat', () => {
  const state = baseState();
  const winningState: GameState = {
    ...state,
    turnCount: 48,
    countries: {
      ...state.countries,
      BRA: {
        ...state.countries.BRA,
        gdp: state.history[0].gdp * 1.35,
        gdpGrowth: 2,
        stability: 82,
        approvalRating: 82,
      },
    },
  };

  assert.equal(evaluateVictory(winningState).victory, true);
  assert.equal(evaluateVictory({
    ...winningState,
    countries: { ...winningState.countries, BRA: { ...winningState.countries.BRA, stability: 5 } },
  }).gameOver, true);
});

test('hand-crafted countries database contains all 42 key global players with complete profiles', () => {
  const countryMap = countries();
  const countryIds = Object.keys(countryMap);
  assert.ok(countryIds.length >= 42, `Expected at least 42 countries, found ${countryIds.length}`);

  const requiredCountries = [
    'BRA', 'USA', 'CHN', 'RUS', 'DEU', 'GBR', 'FRA', 'IND', 'JPN', 'UKR',
    'SAU', 'IRN', 'ISR', 'ARG', 'TUR', 'ZAF', 'TWN', 'KOR', 'POL', 'EGY',
    'IDN', 'ITA', 'AUS', 'CAN', 'MEX', 'ESP', 'PRK', 'PAK', 'NGA', 'CHL',
    'VEN', 'COL', 'SWE', 'NOR', 'NLD', 'CHE', 'ARE', 'SGP', 'PHL', 'VNM',
    'KAZ', 'ETH'
  ];

  for (const cId of requiredCountries) {
    const c = countryMap[cId];
    assert.ok(c, `Country ${cId} must exist in INITIAL_MAJOR_COUNTRIES`);
    assert.ok(c.name && c.formalName && c.capital && c.flag, `Country ${cId} missing metadata`);
    assert.ok(c.population > 1000000, `Country ${cId} population too low: ${c.population}`);
    assert.ok(c.gdp > 0, `Country ${cId} GDP invalid: ${c.gdp}`);
    assert.ok(c.hdi > 0 && c.hdi <= 1.0, `Country ${cId} HDI invalid: ${c.hdi}`);
    assert.ok(c.factions && Object.keys(c.factions).length === 6, `Country ${cId} must have all 6 factions`);
    assert.ok(c.armedForces && c.armedForces.doctrine, `Country ${cId} armed forces incomplete`);
    assert.ok(c.strategicResources, `Country ${cId} strategic resources missing`);
    assert.ok(c.taxRates && c.budgetExpenses, `Country ${cId} fiscal profile missing`);
  }
});

test('all scenario recommended countries exist as hand-crafted countries with rich profiles', async () => {
  const { SCENARIOS_CATALOG } = await import('../src/data/scenarios');
  const countryMap = countries();

  for (const scenario of SCENARIOS_CATALOG) {
    for (const recId of scenario.recommendedCountries) {
      assert.ok(
        countryMap[recId],
        `Scenario "${scenario.name}" recommends country ${recId}, which must exist in INITIAL_MAJOR_COUNTRIES`
      );
    }
  }
});

test('events catalog is deeply populated with comprehensive crisis vectors and valid choices', async () => {
  const { EVENTS_CATALOG } = await import('../src/data/eventsCatalog');
  assert.ok(EVENTS_CATALOG.length >= 40, `Expected at least 40 events, found ${EVENTS_CATALOG.length}`);

  const categories = new Set(EVENTS_CATALOG.map(e => e.category));
  assert.ok(categories.size >= 6, `Expected events across multiple categories, found ${categories.size}`);

  for (const event of EVENTS_CATALOG) {
    assert.ok(event.id && event.title && event.description && event.lore, `Event ${event.id} missing text`);
    assert.ok(event.choices && event.choices.length >= 2, `Event ${event.id} must have at least 2 choices`);
    for (const choice of event.choices) {
      assert.ok(choice.id && choice.text && choice.description, `Choice in event ${event.id} missing info`);
      assert.ok(choice.effects, `Choice in event ${event.id} missing effects`);
    }
  }
});

test('major capitals are mapped with accurate geographic coordinates', async () => {
  const { MAJOR_CAPITALS, getCapitalForCountry } = await import('../src/data/capitals');
  assert.ok(MAJOR_CAPITALS.length >= 45, `Expected at least 45 capitals, found ${MAJOR_CAPITALS.length}`);

  for (const cap of MAJOR_CAPITALS) {
    assert.ok(cap.countryId && cap.name, `Capital missing id/name: ${JSON.stringify(cap)}`);
    assert.ok(cap.lat >= -90 && cap.lat <= 90, `Latitude out of range for ${cap.name}: ${cap.lat}`);
    assert.ok(cap.lng >= -180 && cap.lng <= 180, `Longitude out of range for ${cap.name}: ${cap.lng}`);
  }

  // Spot-check key capitals
  assert.equal(getCapitalForCountry('TWN')?.name, 'Taipé');
  assert.equal(getCapitalForCountry('KOR')?.name, 'Seul');
  assert.equal(getCapitalForCountry('POL')?.name, 'Varsóvia');
  assert.equal(getCapitalForCountry('ITA')?.name, 'Roma');
  assert.equal(getCapitalForCountry('BRA')?.name, 'Brasília');
  assert.equal(getCapitalForCountry('USA')?.name, 'Washington, D.C.');
});
