import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_MAJOR_COUNTRIES } from '../src/data/countries';
import { INITIAL_POLICIES } from '../src/data/policies';
import { processCountryPolitics } from '../src/engine/politicsEngine';
import { Country } from '../src/types/country';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createBaseCountry(overrides: Partial<Country> = {}): Country {
  return {
    ...clone(INITIAL_MAJOR_COUNTRIES.BRA),
    ...overrides,
  };
}

test('Regime Transition: triggers Military Coup (Junta Militar) when stability collapses and military influence is high', () => {
  const country = createBaseCountry({
    stability: 15,
    approvalRating: 25,
    regimeType: 'Democracia',
    factions: {
      ...clone(INITIAL_MAJOR_COUNTRIES.BRA.factions),
      military: { approval: 65, influence: 75, name: 'Militares', description: '' },
    },
  });

  const result = processCountryPolitics(country, true);
  assert.equal(result.updatedCountry.regimeType, 'Junta Militar');
  assert.ok(result.regimeChangeEvent);
  assert.equal(result.regimeChangeEvent?.type, 'COUP');
  assert.ok(result.updatedCountry.factions.military.influence > country.factions.military.influence);
  assert.ok(result.updatedCountry.pressFreedom < country.pressFreedom);
  assert.ok(result.updatedCountry.civilLiberties < country.civilLiberties);
});

test('Regime Transition: triggers Popular Revolution to Democracy in an Autocracy under severe unrest', () => {
  const country = createBaseCountry({
    stability: 12,
    approvalRating: 20,
    regimeType: 'Autocracia',
    factions: {
      ...clone(INITIAL_MAJOR_COUNTRIES.BRA.factions),
      youth: { approval: 15, influence: 65, name: 'Juventude', description: '' },
      workers: { approval: 20, influence: 60, name: 'Trabalhadores', description: '' },
      military: { approval: 30, influence: 35, name: 'Militares', description: '' },
    },
  });

  const result = processCountryPolitics(country, false);
  assert.equal(result.updatedCountry.regimeType, 'Democracia');
  assert.ok(result.regimeChangeEvent);
  assert.equal(result.regimeChangeEvent?.type, 'REVOLUTION');
  assert.equal(typeof result.updatedCountry.electionInMonths, 'number');
  assert.ok(result.updatedCountry.civilLiberties > country.civilLiberties);
});

test('Regime Transition: triggers Democratic Transition when an Autocracy achieves high stability and liberties', () => {
  const country = createBaseCountry({
    stability: 75,
    approvalRating: 70,
    regimeType: 'Autocracia',
    civilLiberties: 65,
    pressFreedom: 65,
  });

  const result = processCountryPolitics(country, false);
  assert.equal(result.updatedCountry.regimeType, 'Democracia');
  assert.ok(result.regimeChangeEvent);
  assert.equal(result.regimeChangeEvent?.type, 'DEMOCRATIC_TRANSITION');
  assert.equal(typeof result.updatedCountry.electionInMonths, 'number');
});

test('Regime Transition: triggers Authoritarian Backsliding when democratic freedoms collapse', () => {
  const country = createBaseCountry({
    stability: 50,
    approvalRating: 50,
    regimeType: 'Democracia',
    civilLiberties: 15,
    pressFreedom: 20,
  });

  const result = processCountryPolitics(country, true);
  assert.equal(result.updatedCountry.regimeType, 'Autocracia');
  assert.ok(result.regimeChangeEvent);
  assert.equal(result.regimeChangeEvent?.type, 'AUTHORITARIAN_SHIFT');
  assert.equal(result.updatedCountry.electionInMonths, undefined);
});

test('Elections: processes election countdown for both player and AI democracies', () => {
  const aiDemocracy = createBaseCountry({
    id: 'FRA',
    name: 'França',
    regimeType: 'Democracia',
    electionInMonths: 1,
    approvalRating: 65,
  });

  const result = processCountryPolitics(aiDemocracy, false);
  assert.ok(result.electionEvent);
  assert.equal(result.electionEvent?.countryId, 'FRA');
  assert.equal(result.electionEvent?.isPlayer, false);
  assert.equal(result.updatedCountry.electionInMonths, 48);
});

test('Faction Influence: dynamic influence shifts based on budget allocations and regime', () => {
  const base = createBaseCountry({
    gdp: 2000,
    budgetExpenses: {
      ...clone(INITIAL_MAJOR_COUNTRIES.BRA.budgetExpenses),
      defense: 120, // 6% do PIB (muito alto)
      healthcare: 20, // baixo
      socialSafety: 20, // baixo
    },
    factions: {
      ...clone(INITIAL_MAJOR_COUNTRIES.BRA.factions),
      military: { approval: 60, influence: 40, name: 'Militares', description: '' },
    },
  });

  const result = processCountryPolitics(base, false);
  assert.ok(result.updatedCountry.factions.military.influence > base.factions.military.influence);
});

test('Policy Incompatibilities: catalog defines incompatibleWith for conflicting policies', () => {
  const pressFreedom = INITIAL_POLICIES.find(p => p.id === 'POL_PRESS_FREEDOM_CHARTER');
  const surveillance = INITIAL_POLICIES.find(p => p.id === 'POL_STATE_SURVEILLANCE');
  assert.ok(pressFreedom?.incompatibleWith?.includes('POL_STATE_SURVEILLANCE'));
  assert.ok(surveillance?.incompatibleWith?.includes('POL_PRESS_FREEDOM_CHARTER'));

  const carbonTax = INITIAL_POLICIES.find(p => p.id === 'POL_CARBON_TAX_CREDITS');
  const offshoreOil = INITIAL_POLICIES.find(p => p.id === 'POL_OFFSHORE_OIL_EXPANSION');
  assert.ok(carbonTax?.incompatibleWith?.includes('POL_OFFSHORE_OIL_EXPANSION'));
  assert.ok(offshoreOil?.incompatibleWith?.includes('POL_CARBON_TAX_CREDITS'));
});

test('Policy Required Stability: catalog defines requiredStability across policies', () => {
  const ubi = INITIAL_POLICIES.find(p => p.id === 'POL_UNIVERSAL_BASIC_INCOME');
  assert.equal(ubi?.requiredStability, 50);

  const smr = INITIAL_POLICIES.find(p => p.id === 'POL_NUCLEAR_ENERGY_PROGRAM');
  assert.equal(smr?.requiredStability, 50);

  const swf = INITIAL_POLICIES.find(p => p.id === 'POL_SOVEREIGN_WEALTH_FUND');
  assert.equal(swf?.requiredStability, 55);
});

test('Reversibility of Policy Effects: enacting and revoking perfectly preserves stat baseline', () => {
  const initialCountry = createBaseCountry({
    gdpGrowth: 2.5,
    inflation: 4.0,
    stability: 70,
    approvalRating: 55,
    corruption: 40,
    pressFreedom: 70,
    civilLiberties: 75,
    activePolicies: [],
  });

  const policy = INITIAL_POLICIES.find(p => p.id === 'POL_ANTI_CORRUPTION_AGENCY')!;
  assert.ok(policy);

  // Simular promulgação
  const eff = policy.effects;
  const enactedCountry: Country = {
    ...initialCountry,
    activePolicies: [policy.id],
    gdpGrowth: initialCountry.gdpGrowth + (eff.gdpGrowthDelta || 0),
    inflation: initialCountry.inflation + (eff.inflationDelta || 0),
    stability: initialCountry.stability + (eff.stabilityDelta || 0),
    approvalRating: initialCountry.approvalRating + (eff.approvalDelta || 0),
    corruption: initialCountry.corruption + (eff.corruptionDelta || 0),
    factions: {
      ...initialCountry.factions,
      youth: {
        ...initialCountry.factions.youth,
        approval: initialCountry.factions.youth.approval + (eff.factionApproval?.youth || 0),
        influence: initialCountry.factions.youth.influence + (eff.factionInfluence?.youth || 0),
      },
    },
  };

  assert.equal(enactedCountry.corruption, 18);
  assert.equal(enactedCountry.stability, 82);

  // Simular revogação
  const revokedCountry: Country = {
    ...enactedCountry,
    activePolicies: enactedCountry.activePolicies.filter(id => id !== policy.id),
    gdpGrowth: enactedCountry.gdpGrowth - (eff.gdpGrowthDelta || 0),
    inflation: enactedCountry.inflation - (eff.inflationDelta || 0),
    stability: enactedCountry.stability - (eff.stabilityDelta || 0),
    approvalRating: enactedCountry.approvalRating - (eff.approvalDelta || 0),
    corruption: enactedCountry.corruption - (eff.corruptionDelta || 0),
    factions: {
      ...enactedCountry.factions,
      youth: {
        ...enactedCountry.factions.youth,
        approval: enactedCountry.factions.youth.approval - (eff.factionApproval?.youth || 0),
        influence: enactedCountry.factions.youth.influence - (eff.factionInfluence?.youth || 0),
      },
    },
  };

  assert.equal(revokedCountry.corruption, initialCountry.corruption);
  assert.equal(revokedCountry.stability, initialCountry.stability);
  assert.equal(revokedCountry.factions.youth.influence, initialCountry.factions.youth.influence);
  assert.equal(revokedCountry.activePolicies.length, 0);
});
