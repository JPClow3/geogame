import assert from 'node:assert/strict';
import test from 'node:test';
import { 
  initializeBilateralRelations, 
  executeDiplomaticAction, 
  requestJoinAlliance, 
  requestLeaveAlliance, 
  calculateAlliancePerks, 
  triggerCollectiveDefense, 
  processDiplomaticDrift, 
  processUNResolutionsTurn 
} from '../src/engine/diplomacyEngine';
import { INITIAL_MAJOR_COUNTRIES } from '../src/data/countries';
import { INITIAL_ALLIANCES } from '../src/data/alliances';
import { INITIAL_UN_RESOLUTIONS } from '../src/data/unResolutions';
import { Country } from '../src/types/country';
import { Alliance, UNResolution } from '../src/types/diplomacy';

function clone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val));
}

test('1. Bilateral Relations initialization populates rich fields and baseline treaties', () => {
  const countries = clone(INITIAL_MAJOR_COUNTRIES);
  const relations = {
    BRA: { ARG: 65, USA: 40 },
    ARG: { BRA: 65, USA: 30 },
    USA: { GBR: 95, RUS: -65 },
    GBR: { USA: 95 },
    RUS: { USA: -65, UKR: -100 },
    UKR: { RUS: -100 },
  };

  const bilateral = initializeBilateralRelations(countries, relations);

  assert.ok(bilateral.BRA, 'BRA bilateral relations should be initialized');
  assert.ok(bilateral.BRA.ARG, 'BRA-ARG relation object exists');
  assert.equal(bilateral.BRA.ARG.score, 65);
  assert.ok(bilateral.BRA.ARG.treaties.includes('FTA'), 'MERCOSUR countries start with FTA');
  assert.ok(bilateral.BRA.ARG.tradeVolume > 0, 'Trade volume is calculated from GDP');
  assert.ok(bilateral.BRA.ARG.intelNetworkLevel >= 25, 'Intel network level baseline populated');

  // Grievances
  assert.ok(bilateral.RUS.UKR.historicalGrievances.length > 0, 'RUS-UKR should have historical grievances');
  assert.ok(bilateral.USA.RUS.historicalGrievances.length > 0, 'USA-RUS should have historical grievances');
});

test('2. SIGN_FTA registers treaty and prevents infinite GDP bonus stacking', () => {
  const countries = clone(INITIAL_MAJOR_COUNTRIES);
  const player = countries.BRA;
  const target = countries.ZAF; // South Africa, relation starts friendly
  const initialPlayerGdpGrowth = player.gdpGrowth;
  const initialTargetGdpGrowth = target.gdpGrowth;
  const alliances = clone(INITIAL_ALLIANCES);
  const bilateral = initializeBilateralRelations(countries);

  // First signing should succeed
  const res1 = executeDiplomaticAction('SIGN_FTA', player, target, 45, alliances, bilateral);
  assert.equal(res1.success, true, 'First FTA signing should succeed');
  assert.ok(res1.updatedBilateralRelation?.treaties.includes('FTA'), 'FTA should be added to treaties');
  assert.equal(res1.updatedPlayerCountry.gdpGrowth, +(initialPlayerGdpGrowth + 0.3).toFixed(2), 'Player gets +0.3% GDP growth');
  assert.equal(res1.updatedTargetCountry.gdpGrowth, +(initialTargetGdpGrowth + 0.3).toFixed(2), 'Target gets +0.3% GDP growth');

  // Second signing attempt with same target should be rejected
  const updatedBilateralMap = {
    BRA: { ZAF: res1.updatedBilateralRelation! },
    ZAF: { BRA: { ...res1.updatedBilateralRelation!, targetId: 'BRA' } },
  };
  const res2 = executeDiplomaticAction('SIGN_FTA', res1.updatedPlayerCountry, res1.updatedTargetCountry, res1.newRelationScore, alliances, updatedBilateralMap);
  assert.equal(res2.success, false, 'Duplicate FTA proposal must be rejected');
  assert.ok(res2.message.includes('Já existe um Tratado de Livre Comércio ativo'), 'Error message warns about active treaty');
  assert.equal(res2.updatedPlayerCountry.gdpGrowth, res1.updatedPlayerCountry.gdpGrowth, 'GDP growth bonus does NOT stack');
});

test('3. CANCEL_FTA revokes active treaty, reverses GDP bonus, and adds grievance', () => {
  const countries = clone(INITIAL_MAJOR_COUNTRIES);
  const player = countries.BRA;
  const target = countries.ARG;
  const alliances = clone(INITIAL_ALLIANCES);
  const bilateral = initializeBilateralRelations(countries);

  // Set ARG-BRA with active FTA
  bilateral.BRA.ARG.treaties = ['FTA', 'NON_AGGRESSION'];
  player.gdpGrowth = 2.5;
  target.gdpGrowth = 1.8;

  const res = executeDiplomaticAction('CANCEL_FTA', player, target, 65, alliances, bilateral);

  assert.equal(res.success, true, 'Revocation should succeed');
  assert.ok(!res.updatedBilateralRelation?.treaties.includes('FTA'), 'FTA removed from treaties');
  assert.ok(res.updatedBilateralRelation?.treaties.includes('NON_AGGRESSION'), 'Other treaties remain intact');
  assert.equal(res.updatedPlayerCountry.gdpGrowth, 2.2, 'Player GDP bonus is reversed (-0.3%)');
  assert.equal(res.updatedTargetCountry.gdpGrowth, 1.5, 'Target GDP bonus is reversed (-0.3%)');
  assert.equal(res.newRelationScore, 50, 'Relations penalized by -15 points');
  assert.ok(res.updatedBilateralRelation?.historicalGrievances.some(g => g.includes('Revogação unilateral')), 'Historical grievance added');
  assert.ok(res.logEntry, 'Diplomatic log entry generated');
  assert.equal(res.logEntry?.action, 'CANCEL_FTA');
});

test('4. COVERT_ESPIONAGE deducts treasury, impacts intel level and logs results', () => {
  const countries = clone(INITIAL_MAJOR_COUNTRIES);
  const player = countries.USA;
  const target = countries.IRN;
  const alliances = clone(INITIAL_ALLIANCES);
  const bilateral = initializeBilateralRelations(countries);
  player.treasury = 50.0;
  bilateral.USA.IRN.intelNetworkLevel = 20;

  const res = executeDiplomaticAction('COVERT_ESPIONAGE', player, target, -60, alliances, bilateral);

  assert.equal(res.success, true);
  assert.equal(res.updatedPlayerCountry.treasury, 49.2, '$0.8B deducted for operation');
  assert.ok(
    res.updatedBilateralRelation!.intelNetworkLevel > 20 || res.updatedBilateralRelation!.historicalGrievances.length > 0,
    'Either intel level increased on success or grievance added on failure'
  );
  assert.ok(res.logEntry, 'Log entry generated');
  assert.equal(res.logEntry?.action, 'COVERT_ESPIONAGE');
});

test('5. Alliance join/leave mechanics enforce leader approval and update memberships', () => {
  const countries = clone(INITIAL_MAJOR_COUNTRIES);
  const alliances = clone(INITIAL_ALLIANCES);
  const relations = {
    BRA: { USA: 20, RUS: 60, CHN: 65, ZAF: 60, IND: 60 },
    USA: { BRA: 20 },
    RUS: { BRA: 60 },
  };

  // Attempt to join NATO with low relations with USA (leader) should be rejected
  const natoJoin = requestJoinAlliance('NATO', 'BRA', alliances, countries, relations);
  assert.equal(natoJoin.success, false, 'Joining NATO with low USA relations should fail');
  assert.ok(natoJoin.message.includes('Adesão negada pelo líder do bloco'), 'Leader approval check enforced');

  // Joining BRICS (BRA is already a member) should report already member
  const bricsJoin = requestJoinAlliance('BRICS', 'BRA', alliances, countries, relations);
  assert.equal(bricsJoin.success, false);
  assert.ok(bricsJoin.message.includes('já é membro'), 'Identifies existing membership');

  // Leaving BRICS
  const bricsLeave = requestLeaveAlliance('BRICS', 'BRA', alliances, countries);
  assert.equal(bricsLeave.success, true, 'Leaving alliance should succeed');
  assert.ok(!bricsLeave.updatedAlliances.BRICS.members.includes('BRA'), 'Member removed from alliance');
  assert.ok(!bricsLeave.updatedCountries.BRA.alliances.includes('BRICS'), 'Alliance removed from country');
  assert.ok(bricsLeave.logEntry, 'Log entry generated for leaving alliance');

  // Re-joining BRICS with high relations with leader (CHN/RUS)
  const bricsRejoin = requestJoinAlliance('BRICS', 'BRA', bricsLeave.updatedAlliances, bricsLeave.updatedCountries, relations);
  assert.equal(bricsRejoin.success, true, 'Rejoining with friendly leader should succeed');
  assert.ok(bricsRejoin.updatedAlliances.BRICS.members.includes('BRA'), 'Member restored to alliance');
});

test('6. Collective defense triggers war entry for military allies when a member is attacked', () => {
  const countries = clone(INITIAL_MAJOR_COUNTRIES);
  const alliances = clone(INITIAL_ALLIANCES);
  const bilateral = initializeBilateralRelations(countries);

  // NATO members: USA, GBR, FRA, DEU, POL, etc.
  // Suppose RUS attacks POL (a NATO ally of USA)
  countries.RUS.atWarWith = ['POL'];
  countries.POL.atWarWith = ['RUS'];

  const cdResult = triggerCollectiveDefense('RUS', 'POL', countries, alliances, bilateral);

  assert.ok(cdResult.alerts.length > 0, 'Collective defense alerts generated');
  assert.ok(cdResult.updatedCountries.USA.atWarWith?.includes('RUS'), 'USA called to war in defense of POL');
  assert.ok(cdResult.updatedCountries.RUS.atWarWith?.includes('USA'), 'RUS is now at war with USA');
  assert.equal(cdResult.updatedCountries.USA.mobilization, 'Geral', 'Ally switches to General mobilization');
  assert.ok(cdResult.logEntries.some(e => e.action === 'COLLECTIVE_DEFENSE'), 'Collective defense logged');
});

test('7. AI autonomously casts votes on UN resolutions with P5 veto power', () => {
  const countries = clone(INITIAL_MAJOR_COUNTRIES);
  const relations = {
    USA: { RUS: -70, UKR: 80, GBR: 90, FRA: 85 },
    RUS: { USA: -70, CHN: 70, IRN: 60, UKR: -100 },
    CHN: { USA: -40, RUS: 70 },
  };

  const resolutions: UNResolution[] = [
    {
      id: 'res_sanction_rus',
      title: 'Sanções Financeiras Abrangentes contra a Federação Russa',
      category: 'Sanções',
      description: 'Bloqueio de ativos soberanos e embargo de exportação tecnológica.',
      proposerId: 'USA',
      targetCountryId: 'RUS',
      status: 'voting',
      votesFor: ['USA'],
      votesAgainst: [],
      votesAbstain: [],
      turnProposed: 1,
      effectDescription: 'Reduz PIB da Rússia',
      effects: { sanctionTarget: true },
    },
  ];

  // Process UN turn at turn 2
  const unResult = processUNResolutionsTurn(resolutions, countries, 2, relations, 'BRA');

  const processedRes = unResult.updatedResolutions[0];
  assert.ok(processedRes.votesFor.length > 1, 'Pro-Western nations should vote FOR');
  assert.ok(processedRes.votesAgainst.includes('RUS'), 'Target Russia votes AGAINST');
  assert.equal(processedRes.p5VetoedBy, 'RUS', 'Target P5 member Russia casts absolute VETO');
  assert.equal(processedRes.status, 'vetoed', 'Resolution is formally vetoed');
});

test('8. Alliance perks provide tangible economic and military bonuses', () => {
  const countries = clone(INITIAL_MAJOR_COUNTRIES);
  const alliances = clone(INITIAL_ALLIANCES);

  // DEU is in EU (Economic) and NATO (Military)
  const perks = calculateAlliancePerks(countries.DEU, alliances);

  assert.ok(perks.gdpGrowthBonus > 0, 'Economic bloc awards GDP growth bonus');
  assert.ok(perks.readinessBonus >= 5, 'Military alliance awards readiness bonus');
  assert.ok(perks.tradeSynergyDescription.length >= 2, 'Synergy descriptions present');
});
