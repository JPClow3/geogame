import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_MAJOR_COUNTRIES } from '../src/data/countries';
import { enrichCountryWithTradeDefaults } from '../src/data/resourceInitializer';
import { initializeTradeState } from '../src/engine/tradeEngine';
import { detectGameAlerts } from '../src/engine/alertEngine';
import type { GameState } from '../src/types/game';
import type { Country } from '../src/types/country';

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
    unResolutions: [],
    policies: [],
    activeEventsQueue: [],
    currentEvent: null,
    newsFeed: [],
    history: [],
    turnDebrief: null,
    activeBattleReport: null,
    territoryControl: { BRA: 100, USA: 100, CHN: 100 },
    warStartTurns: {},
    eventHistory: [],
    tradeState,
    gameOver: false,
    victory: false,
    endGameReason: null,
    selectedMapLayer: 'diplomacy',
    difficulty: 'Normal',
    bilateralRelations: {},
    diplomaticLog: [],
  };
}

test('Alert Engine - Election Approaching Detection', () => {
  const state = createMockGameState();
  const player = state.countries[state.playerCountryId];

  // 12 months with high approval -> info
  player.electionInMonths = 12;
  player.approvalRating = 58;
  let alerts = detectGameAlerts(state);
  let electionAlert = alerts.find(a => a.id.startsWith('alert_election_'));
  assert.ok(electionAlert, 'Should detect election at 12 months');
  assert.equal(electionAlert.severity, 'info');

  // 6 months with low approval -> warning
  player.electionInMonths = 6;
  player.approvalRating = 44;
  alerts = detectGameAlerts(state);
  electionAlert = alerts.find(a => a.id.startsWith('alert_election_'));
  assert.ok(electionAlert);
  assert.equal(electionAlert.severity, 'warning');

  // 3 months with low approval -> critical
  player.electionInMonths = 3;
  player.approvalRating = 39;
  alerts = detectGameAlerts(state);
  electionAlert = alerts.find(a => a.id.startsWith('alert_election_'));
  assert.ok(electionAlert);
  assert.equal(electionAlert.severity, 'critical');
});

test('Alert Engine - Debt/GDP Danger Zone and Sovereign Default Risk', () => {
  const state = createMockGameState();
  const player = state.countries[state.playerCountryId];

  // Debt at 95% -> warning
  player.debtToGdp = 95;
  let alerts = detectGameAlerts(state);
  let debtAlert = alerts.find(a => a.id.startsWith('alert_debt_'));
  assert.ok(debtAlert, 'Should detect high debt warning');
  assert.equal(debtAlert.severity, 'warning');

  // Debt at 125% -> critical default risk
  player.debtToGdp = 125;
  alerts = detectGameAlerts(state);
  debtAlert = alerts.find(a => a.id.startsWith('alert_debt_'));
  assert.ok(debtAlert, 'Should detect critical sovereign default risk');
  assert.equal(debtAlert.severity, 'critical');
});

test('Alert Engine - Treasury Depletion and Hyperinflation', () => {
  const state = createMockGameState();
  const player = state.countries[state.playerCountryId];

  player.treasury = 8.5; // Critical reserves
  player.inflation = 22.0; // Hyperinflation

  const alerts = detectGameAlerts(state);
  const treasuryAlert = alerts.find(a => a.id.startsWith('alert_treasury_'));
  const inflationAlert = alerts.find(a => a.id.startsWith('alert_inflation_'));

  assert.ok(treasuryAlert, 'Should detect critical low treasury');
  assert.equal(treasuryAlert.severity, 'critical');
  assert.ok(inflationAlert, 'Should detect critical hyperinflation');
  assert.equal(inflationAlert.severity, 'critical');
});

test('Alert Engine - Strategic Resource Depletion Detection', () => {
  const state = createMockGameState();
  const player = state.countries[state.playerCountryId];

  player.resourceProfiles = {
    oil: {
      stockpile: 5,
      production: 0,
      consumption: 10,
      exportSurplus: -10,
    } as any,
  } as any;

  const alerts = detectGameAlerts(state);
  const oilAlert = alerts.find(a => a.id.startsWith('alert_resource_oil_'));
  assert.ok(oilAlert, 'Should detect critical oil depletion');
  assert.equal(oilAlert.severity, 'critical');
});

test('Alert Engine - Stability Collapse and DEFCON 1 Alarms', () => {
  const state = createMockGameState();
  const player = state.countries[state.playerCountryId];

  player.stability = 18; // Coup / revolution risk
  player.defcon = 1; // Maximum readiness

  const alerts = detectGameAlerts(state);
  const stabAlert = alerts.find(a => a.id.startsWith('alert_stability_'));
  const defconAlert = alerts.find(a => a.id.startsWith('alert_defcon_'));

  assert.ok(stabAlert, 'Should detect critical stability collapse risk');
  assert.equal(stabAlert.severity, 'critical');
  assert.ok(defconAlert, 'Should detect DEFCON 1 alarm');
  assert.equal(defconAlert.severity, 'critical');

  // Verify critical alerts appear first in priority order
  assert.equal(alerts[0].severity, 'critical');
});


