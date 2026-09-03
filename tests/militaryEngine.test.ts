import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_MAJOR_COUNTRIES, generateFallbackCountry } from '../src/data/countries';
import { 
  calculateTheaterPowerScores, 
  calculateMilitaryPowerScore,
  simulateWarCombat, 
  orderMilitaryProcurement, 
  processMilitaryProcurementTurn, 
  cancelMilitaryProcurement, 
  calculateSecondStrikeCapability, 
  calculateNuclearDeterrence, 
  executeNuclearStrike, 
  getMilitaryDoctrineModifiers, 
  isLandlocked 
} from '../src/engine/militaryEngine';
import type { Country } from '../src/types/country';

function cloneCountry(country: Country): Country {
  return JSON.parse(JSON.stringify(country)) as Country;
}

function brazil(): Country {
  return cloneCountry(INITIAL_MAJOR_COUNTRIES.BRA);
}

function usa(): Country {
  return cloneCountry(INITIAL_MAJOR_COUNTRIES.USA);
}

function russia(): Country {
  return cloneCountry(INITIAL_MAJOR_COUNTRIES.RUS);
}

// -------------------------------------------------------------
// 1. SEPARAÇÃO DE TEATROS (TERRESTRE, AÉREO E NAVAL)
// -------------------------------------------------------------
test('country with 0 army divisions but 10 carriers cannot win land attack', () => {
  const carrierAttacker = cloneCountry(INITIAL_MAJOR_COUNTRIES.GBR);
  carrierAttacker.armedForces.armyDivisions = 0;
  carrierAttacker.armedForces.aircraftCarriers = 10;
  carrierAttacker.armedForces.navalFleets = 50;
  carrierAttacker.armedForces.airWings = 30;

  const normalDefender = brazil();
  normalDefender.armedForces.armyDivisions = 15;

  const combat = simulateWarCombat(carrierAttacker, normalDefender);

  assert.equal(combat.attackerWon, false, 'Attacker without army divisions must not win land battles');
  assert.equal(combat.landOutcome, 'defender_repelled');
  assert.ok(combat.territoryShiftPercent <= 0, 'Attacker without divisions must not gain territory');
  assert.ok(combat.report.includes('OFENSIVA FRACASSADA'));
});

test('landlocked countries have 0 naval power score', () => {
  const landlockedCountry = brazil();
  landlockedCountry.id = 'BOL'; // Bolivia
  landlockedCountry.armedForces.navalFleets = 20;
  landlockedCountry.armedForces.aircraftCarriers = 2;
  landlockedCountry.armedForces.submarines = 5;

  assert.equal(isLandlocked('BOL'), true);
  const theater = calculateTheaterPowerScores(landlockedCountry);
  assert.equal(theater.navalPower, 0, 'Landlocked country must have 0 naval theater power');

  // Verify generateFallbackCountry initializes 0 naval fleets for landlocked states
  const boliviaFallback = generateFallbackCountry('BOL', 'Bolívia', 'América do Sul');
  const swissFallback = generateFallbackCountry('CHE', 'Suíça', 'Europa');
  assert.equal(boliviaFallback.armedForces.navalFleets, 0, 'Landlocked fallback country must have 0 fleets');
  assert.equal(swissFallback.armedForces.navalFleets, 0, 'Landlocked fallback country must have 0 fleets');
});

test('air and naval dominance provide combat support bonuses', () => {
  const attacker = usa();
  attacker.armedForces.armyDivisions = 20;
  attacker.armedForces.airWings = 50;
  attacker.armedForces.aircraftCarriers = 11;
  attacker.armedForces.navalFleets = 40;

  const defender = brazil();
  defender.armedForces.armyDivisions = 15;
  defender.armedForces.airWings = 2;
  defender.armedForces.aircraftCarriers = 0;
  defender.armedForces.navalFleets = 5;

  const combat = simulateWarCombat(attacker, defender);

  assert.equal(combat.attackerWon, true);
  assert.equal(combat.theaterOutcomes.airSuperiority, 'attacker');
  assert.equal(combat.theaterOutcomes.navalSuperiority, 'attacker');
  assert.equal(combat.theaterOutcomes.landOutcome, 'attacker_advance');
  assert.ok(combat.territoryShiftPercent > 0);
});

// -------------------------------------------------------------
// 2. DISSUASÃO NUCLEAR & SEGUNDO ATAQUE (MAD)
// -------------------------------------------------------------
test('submarines provide stealth second-strike survivability', () => {
  const nuclearPower = russia();
  nuclearPower.armedForces.nuclearWarheads = 1000;
  nuclearPower.armedForces.submarines = 12;

  const secondStrike = calculateSecondStrikeCapability(nuclearPower);

  assert.equal(secondStrike.secondStrikeReady, true);
  assert.ok(secondStrike.survivableWarheads > 0);
  assert.ok(secondStrike.submarineWarheads > 0);
  assert.ok(secondStrike.survivableWarheads >= secondStrike.submarineWarheads * 0.9);
});

test('MAD deterrence deters attacks against nuclear armed countries', () => {
  const nonNuclearAttacker = brazil();
  nonNuclearAttacker.armedForces.nuclearWarheads = 0;

  const nuclearTarget = usa();
  nuclearTarget.armedForces.nuclearWarheads = 5000;
  nuclearTarget.armedForces.nuclearDoctrine = 'MAD';

  const deterrence = calculateNuclearDeterrence(nonNuclearAttacker, nuclearTarget);

  assert.equal(deterrence.isDeterred, true);
  assert.equal(deterrence.retaliationRisk, 'DESTRUIÇÃO MÚTUA ASSEGURADA');
});

test('tactical nuclear strike destroys frontline divisions with limited civilian casualties', () => {
  const attacker = usa();
  const target = russia();
  const initialDivisions = target.armedForces.armyDivisions;

  const result = executeNuclearStrike(attacker, target, 'TACTICAL');

  assert.equal(result.success, true);
  assert.equal(result.strikeType, 'TACTICAL');
  assert.ok(result.updatedTarget.armedForces.armyDivisions < initialDivisions);
  assert.ok(result.civilianCasualties < 150_000);
});

test('strategic nuclear strike triggers automatic MAD retaliation from nuclear target', () => {
  const attacker = usa();
  const target = russia();
  attacker.armedForces.nuclearWarheads = 3000;
  target.armedForces.nuclearWarheads = 3000;
  target.armedForces.submarines = 10;

  const result = executeNuclearStrike(attacker, target, 'STRATEGIC');

  assert.equal(result.success, true);
  assert.equal(result.strikeType, 'STRATEGIC');
  assert.equal(result.secondStrikeExecuted, true, 'Second strike retaliation must trigger');
  assert.ok(result.secondStrikeDamage !== undefined);
  assert.ok((result.secondStrikeDamage?.attackerCivilianLosses || 0) > 0);
  assert.equal(result.updatedAttacker.defcon, 1);
  assert.equal(result.updatedTarget.defcon, 1);
});

// -------------------------------------------------------------
// 3. AQUISIÇÃO MILITAR ASSÍNCRONA COM TEMPORIZADOR
// -------------------------------------------------------------
test('ordering procurement deducts treasury and queues contract with build timer', () => {
  const country = brazil();
  country.treasury = 50;
  country.militaryProcurementQueue = [];

  const initialDivisions = country.armedForces.armyDivisions;
  const orderRes = orderMilitaryProcurement(country, 'carrier', 1);

  assert.equal(orderRes.success, true);
  assert.equal(orderRes.contract?.unitType, 'carrier');
  assert.equal(orderRes.contract?.monthsRemaining, 24);
  assert.equal(orderRes.updatedCountry.militaryProcurementQueue?.length, 1);
  // Não entrega imediatamente!
  assert.equal(orderRes.updatedCountry.armedForces.aircraftCarriers, country.armedForces.aircraftCarriers);
  assert.equal(orderRes.updatedCountry.treasury, 36.0); // 50 - 14
});

test('procurement turn advances countdown and comissions unit when finished', () => {
  const country = brazil();
  country.treasury = 50;
  country.militaryProcurementQueue = [
    {
      id: 'test_div',
      countryId: country.id,
      unitType: 'division',
      name: 'Divisão Mecanizada',
      costTreasury: 2.0,
      costBudgetAnnual: 0.5,
      totalMonths: 3,
      monthsRemaining: 1, // Falta 1 mês
      quantity: 1,
      orderedTurn: 1,
    }
  ];

  const initialDivisions = country.armedForces.armyDivisions;
  const initialPersonnel = country.armedForces.activePersonnel;
  const initialDefenseBudget = country.budgetExpenses.defense;

  const result = processMilitaryProcurementTurn(country);

  assert.equal(result.completedDeliveries.length, 1);
  assert.equal(result.updatedCountry.militaryProcurementQueue?.length, 0);
  assert.equal(result.updatedCountry.armedForces.armyDivisions, initialDivisions + 1);
  assert.equal(result.updatedCountry.armedForces.activePersonnel, initialPersonnel + 12000);
  assert.equal(result.updatedCountry.budgetExpenses.defense, +(initialDefenseBudget + 0.5).toFixed(2));
});

test('canceling procurement refunds 60% treasury', () => {
  const country = brazil();
  country.treasury = 20;
  country.militaryProcurementQueue = [
    {
      id: 'test_contract_1',
      countryId: country.id,
      unitType: 'airDefense',
      name: 'Defesa Antiaérea',
      costTreasury: 6.0,
      costBudgetAnnual: 1.2,
      totalMonths: 4,
      monthsRemaining: 3,
      quantity: 1,
      orderedTurn: 1,
    }
  ];

  const cancelRes = cancelMilitaryProcurement(country, 'test_contract_1');

  assert.equal(cancelRes.success, true);
  assert.equal(cancelRes.updatedCountry.militaryProcurementQueue?.length, 0);
  assert.equal(cancelRes.updatedCountry.treasury, 23.6); // 20 + (6.0 * 0.6 = 3.6)
});

// -------------------------------------------------------------
// 4. EFEITOS DE JOGO DAS DOUTRINAS MILITARES
// -------------------------------------------------------------
test('military doctrines apply distinct tangible modifiers', () => {
  const defDoctrine = getMilitaryDoctrineModifiers('Defensiva');
  assert.equal(defDoctrine.landDefenseModifier, 1.35);
  assert.equal(defDoctrine.landAttackModifier, 0.75);
  assert.equal(defDoctrine.warExhaustionRate, 0.75);

  const projDoctrine = getMilitaryDoctrineModifiers('Projeção Global');
  assert.equal(projDoctrine.navalPowerModifier, 1.30);
  assert.equal(projDoctrine.carrierPowerBonus, 1.50);
  assert.equal(projDoctrine.airPowerModifier, 1.25);

  const nucDoctrine = getMilitaryDoctrineModifiers('Dissuasão Nuclear');
  assert.equal(nucDoctrine.nuclearDeterrenceModifier, 1.60);
  assert.equal(nucDoctrine.secondStrikeSurvivalBonus, 0.35);

  const hybDoctrine = getMilitaryDoctrineModifiers('Guerra Híbrida');
  assert.equal(hybDoctrine.cyberModifier, 1.40);
  assert.equal(hybDoctrine.covertSuccessBonus, 0.40);
});
