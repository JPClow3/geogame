import { 
  calculateMilitaryPowerScore, 
  orderMilitaryProcurement, 
  procureMilitaryUnit,
  calculateNuclearDeterrence, 
  isLandlocked 
} from './militaryEngine';
import { processCountryPolitics, PoliticsResult } from './politicsEngine';
import { executeDiplomaticAction, initializeBilateralRelations } from './diplomacyEngine';
import { Country, MobilizationLevel } from '../types/country';
import { Alliance, BilateralRelation, DiplomaticActionType } from '../types/diplomacy';
import { GameState } from '../types/game';
import { Policy } from '../types/politics';

export type MilitaryUnitType =
  | 'division'
  | 'airWing'
  | 'navalFleet'
  | 'submarine'
  | 'carrier'
  | 'airDefense'
  | 'cyber';

export type AIActionType = 'PROCESS_POLITICS' | 'ADOPT_POLICY' | 'PROCURE_MILITARY_UNIT' | 'UPDATE_POSTURE' | 'REGIME_CHANGE' | DiplomaticActionType;

export interface AITurnInput extends Pick<GameState, 'countries' | 'relations' | 'alliances' | 'policies' | 'playerCountryId'> {
  bilateralRelations?: Record<string, Record<string, BilateralRelation>>;
  turnCount?: number;
}

export interface AIActionLogEntry {
  actorId: string;
  targetId?: string;
  action: AIActionType;
  success: boolean;
  message: string;
  newsHeadline?: string;
  policyId?: string;
  unitType?: MilitaryUnitType;
}

export interface AIPolITICALDelta {
  approvalDelta: number;
  stabilityDelta: number;
  politicsApprovalDelta: number;
  politicsStabilityDelta: number;
  policyApprovalDelta: number;
  policyStabilityDelta: number;
  adoptedPolicyIds: string[];
  electionEvent?: PoliticsResult['electionEvent'];
  warning?: string;
}

export type AIPoliticalDelta = AIPolITICALDelta;

export interface AITurnResult {
  updatedCountries: Record<string, Country>;
  updatedRelations: Record<string, Record<string, number>>;
  updatedBilateralRelations: Record<string, Record<string, BilateralRelation>>;
  updatedAlliances: Record<string, Alliance>;
  actionLog: AIActionLogEntry[];
  news: string[];
  politicalDeltas: Record<string, AIPoliticalDelta>;
}

interface ThreatAssessment {
  score: number;
  primaryThreatId?: string;
  primaryThreatScore: number;
}

interface DiplomaticDecision {
  targetId: string;
  action: DiplomaticActionType;
  priority: number;
}

const FACTION_KEYS = [
  'oligarchs',
  'workers',
  'military',
  'youth',
  'conservatives',
  'bureaucracy',
] as const;

const PROCUREMENT_COSTS: Record<MilitaryUnitType, number> = {
  division: 2.0,
  airWing: 3.5,
  navalFleet: 4.0,
  submarine: 2.8,
  carrier: 14.0,
  airDefense: 6.0,
  cyber: 3.0,
};

const MAX_POLICY_ADOPTIONS_PER_TURN = 1;
const MAX_PROCUREMENTS_PER_TURN = 1;
const MAX_DIPLOMATIC_ACTIONS_PER_TURN = 1;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round(value: number, digits = 2): number {
  return Number(value.toFixed(digits));
}

function numberOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function relationBetween(
  relations: Record<string, Record<string, number>>,
  firstId: string,
  secondId: string,
): number {
  const direct = relations[firstId]?.[secondId];
  const reverse = relations[secondId]?.[firstId];

  if (typeof direct === 'number' && typeof reverse === 'number') {
    return clamp(Math.round((direct + reverse) / 2), -100, 100);
  }

  return clamp(numberOr(direct ?? reverse, 0), -100, 100);
}

function setSymmetricRelation(
  relations: Record<string, Record<string, number>>,
  firstId: string,
  secondId: string,
  score: number,
): void {
  if (!relations[firstId]) relations[firstId] = {};
  if (!relations[secondId]) relations[secondId] = {};

  const normalized = clamp(Math.round(score), -100, 100);
  relations[firstId][secondId] = normalized;
  relations[secondId][firstId] = normalized;
}

function symmetrizeRelations(
  relations: Record<string, Record<string, number>>,
  countryIds: string[],
): Record<string, Record<string, number>> {
  const result = clone(relations);

  for (const firstId of countryIds) {
    if (!result[firstId]) result[firstId] = {};
    result[firstId][firstId] = 100;
  }

  for (let firstIndex = 0; firstIndex < countryIds.length; firstIndex += 1) {
    for (let secondIndex = firstIndex + 1; secondIndex < countryIds.length; secondIndex += 1) {
      const firstId = countryIds[firstIndex];
      const secondId = countryIds[secondIndex];
      setSymmetricRelation(result, firstId, secondId, relationBetween(result, firstId, secondId));
    }
  }

  return result;
}

function hasSharedAlliance(first: Country, second: Country): boolean {
  return (first.alliances || []).some(allianceId => (second.alliances || []).includes(allianceId));
}

function isAtWar(first: Country, second: Country): boolean {
  return (first.atWarWith || []).includes(second.id) || (second.atWarWith || []).includes(first.id);
}

function economicHealth(country: Country): number {
  const gdp = Math.max(1, numberOr(country.gdp, 1));
  const reserveRatio = (numberOr(country.treasury, 0) / gdp) * 100;
  const debtPenalty = Math.max(0, numberOr(country.debtToGdp, 0) - 70) * 0.18;
  const inflationPenalty = Math.max(0, numberOr(country.inflation, 0) - 5) * 1.4;
  const stabilitySupport = (numberOr(country.stability, 50) - 50) * 0.25;

  return clamp(
    50 + reserveRatio * 1.8 + numberOr(country.gdpGrowth, 0) * 3 + stabilitySupport - debtPenalty - inflationPenalty,
    0,
    100,
  );
}

function assessThreat(
  country: Country,
  countries: Record<string, Country>,
  relations: Record<string, Record<string, number>>,
): ThreatAssessment {
  const ownPower = Math.max(1, calculateMilitaryPowerScore(country));
  let score = 0;
  let primaryThreatId: string | undefined;
  let primaryThreatScore = 0;

  for (const target of Object.values(countries).sort((first, second) => first.id.localeCompare(second.id))) {
    if (target.id === country.id) continue;

    const relation = relationBetween(relations, country.id, target.id);
    const targetPower = Math.max(1, calculateMilitaryPowerScore(target));
    const powerPressure = clamp(((targetPower / ownPower) - 0.75) * 28, 0, 28);
    const hostilityPressure = relation < 0 ? clamp((-relation - 10) * 0.72, 0, 65) : 0;
    const sanctionsPressure = (target.sanctionsImposedOn || []).includes(country.id) ? 8 : 0;
    const warPressure = isAtWar(country, target) ? 100 : 0;
    const targetInfluencePressure =
      target.influenceScore > country.influenceScore * 1.4 && relation < 10 ? 5 : 0;
    const targetScore = clamp(
      Math.max(warPressure, hostilityPressure + powerPressure + sanctionsPressure + targetInfluencePressure),
      0,
      100,
    );

    if (targetScore > primaryThreatScore || (targetScore === primaryThreatScore && target.id < (primaryThreatId || '\uffff'))) {
      primaryThreatScore = targetScore;
      primaryThreatId = target.id;
    }
    score = Math.max(score, targetScore);
  }

  return { score: Math.round(score), primaryThreatId, primaryThreatScore: Math.round(primaryThreatScore) };
}

function hasIncompatibility(country: Country, policy: Policy, policies: Policy[]): boolean {
  const activePolicyIds = new Set(country.activePolicies || []);
  if (activePolicyIds.has(policy.id)) return true;

  if ((policy.incompatibleWith || []).some(policyId => activePolicyIds.has(policyId))) return true;

  return policies.some(activePolicy =>
    activePolicyIds.has(activePolicy.id) && (activePolicy.incompatibleWith || []).includes(policy.id),
  );
}

function policyCanBeAdopted(country: Country, policy: Policy, policies: Policy[]): boolean {
  const reserve = Math.max(2, Math.min(12, country.gdp * 0.01));
  const requiredStability = policy.requiredStability;

  return !hasIncompatibility(country, policy, policies)
    && country.treasury >= policy.upfrontCost + reserve
    && (typeof requiredStability !== 'number' || country.stability >= requiredStability);
}

function policyScore(country: Country, policy: Policy, threat: ThreatAssessment): number {
  const effects = policy.effects;
  const stabilityNeed = clamp(65 - country.stability, 0, 65);
  const approvalNeed = clamp(65 - country.approvalRating, 0, 65);
  const inflationNeed = clamp(country.inflation - 4, 0, 25);
  const corruptionNeed = clamp(country.corruption - 35, 0, 65);
  const growthNeed = clamp(2 - country.gdpGrowth, 0, 5);
  const economicPressure = 100 - economicHealth(country);
  let score = 0;

  if (effects.stabilityDelta) score += effects.stabilityDelta * (0.35 + stabilityNeed / 38);
  if (effects.approvalDelta) score += effects.approvalDelta * (0.3 + approvalNeed / 42);
  if (effects.gdpGrowthDelta) score += effects.gdpGrowthDelta * (1.5 + growthNeed * 2.5);

  if (effects.inflationDelta) {
    score += effects.inflationDelta < 0
      ? -effects.inflationDelta * (1 + inflationNeed / 4)
      : effects.inflationDelta * (inflationNeed > 0 ? -1.5 : -0.25);
  }

  if (effects.corruptionDelta) {
    score += effects.corruptionDelta < 0
      ? -effects.corruptionDelta * (0.25 + corruptionNeed / 35)
      : effects.corruptionDelta * (corruptionNeed > 0 ? -0.8 : -0.15);
  }

  if (effects.pressFreedomDelta) {
    score += effects.pressFreedomDelta * (country.pressFreedom < 55 ? 0.2 : -0.08);
  }
  if (effects.civilLibertiesDelta) {
    score += effects.civilLibertiesDelta * (country.civilLiberties < 60 ? 0.2 : -0.08);
  }

  if (policy.category === 'Defesa') {
    score += threat.score >= 70 ? 18 : threat.score >= 40 ? 8 : -5;
  } else if (policy.category === 'Economia') {
    score += economicPressure > 45 ? 8 : 0;
  } else if (policy.category === 'Governança' && country.corruption > 50) {
    score += 10;
  }

  if (country.strategicResources.techChips < 0 && policy.id === 'POL_SEMICONDUCTOR_SUBSIDY') score += 16;
  if (country.strategicResources.agriculture < 0 && policy.id === 'POL_AGRI_FERT_SUBSIDY') score += 10;
  if (country.strategicResources.oil < 0 && policy.id === 'POL_NUCLEAR_ENERGY_PROGRAM') score += 8;

  for (const factionKey of FACTION_KEYS) {
    const factionEffect = effects.factionApproval?.[factionKey];
    if (typeof factionEffect === 'number') {
      const factionApproval = country.factions[factionKey].approval;
      score += factionEffect * clamp((60 - factionApproval) / 100, -0.35, 0.65);
    }
  }

  const costPressure = (policy.upfrontCost + policy.annualCost * 0.5) / Math.max(1, country.gdp) * 100;
  score -= costPressure * (economicPressure > 50 ? 2 : 0.5);

  return round(score, 3);
}

function choosePolicy(country: Country, policies: Policy[], threat: ThreatAssessment): Policy | undefined {
  return policies
    .filter(policy => policyCanBeAdopted(country, policy, policies))
    .map(policy => ({ policy, score: policyScore(country, policy, threat) }))
    .filter(candidate => candidate.score >= 8)
    .sort((first, second) => second.score - first.score || first.policy.id.localeCompare(second.policy.id))[0]?.policy;
}

function adoptPolicy(country: Country, policy: Policy): {
  updatedCountry: Country;
  approvalDelta: number;
  stabilityDelta: number;
} {
  const effects = policy.effects;
  const updatedCountry = clone(country);
  const previousApproval = updatedCountry.approvalRating;
  const previousStability = updatedCountry.stability;

  updatedCountry.activePolicies = [...(updatedCountry.activePolicies || []), policy.id];
  updatedCountry.treasury = round(updatedCountry.treasury - policy.upfrontCost);
  updatedCountry.gdpGrowth = round(updatedCountry.gdpGrowth + (effects.gdpGrowthDelta || 0));
  updatedCountry.inflation = round(Math.max(0.1, updatedCountry.inflation + (effects.inflationDelta || 0)));
  updatedCountry.stability = clamp(updatedCountry.stability + (effects.stabilityDelta || 0), 0, 100);
  updatedCountry.approvalRating = clamp(updatedCountry.approvalRating + (effects.approvalDelta || 0), 0, 100);
  updatedCountry.corruption = clamp(updatedCountry.corruption + (effects.corruptionDelta || 0), 0, 100);
  updatedCountry.pressFreedom = clamp(updatedCountry.pressFreedom + (effects.pressFreedomDelta || 0), 0, 100);
  updatedCountry.civilLiberties = clamp(updatedCountry.civilLiberties + (effects.civilLibertiesDelta || 0), 0, 100);

  if (effects.factionApproval) {
    for (const factionKey of FACTION_KEYS) {
      const delta = effects.factionApproval[factionKey];
      if (typeof delta !== 'number') continue;
      updatedCountry.factions[factionKey].approval = clamp(updatedCountry.factions[factionKey].approval + delta, 0, 100);
    }
  }

  if (effects.factionInfluence) {
    for (const factionKey of FACTION_KEYS) {
      const delta = effects.factionInfluence[factionKey];
      if (typeof delta !== 'number') continue;
      updatedCountry.factions[factionKey].influence = clamp(updatedCountry.factions[factionKey].influence + delta, 10, 100);
    }
  }

  return {
    updatedCountry,
    approvalDelta: updatedCountry.approvalRating - previousApproval,
    stabilityDelta: updatedCountry.stability - previousStability,
  };
}

function chooseMilitaryUnit(country: Country, threat: ThreatAssessment, countries: Record<string, Country>): MilitaryUnitType | undefined {
  const primaryThreat = threat.primaryThreatId ? countries[threat.primaryThreatId] : undefined;
  const primaryPower = primaryThreat ? calculateMilitaryPowerScore(primaryThreat) : 0;
  const ownPower = calculateMilitaryPowerScore(country);
  const activeWar = (country.atWarWith || []).length > 0;
  const doctrine = country.armedForces.doctrine;
  const landlocked = isLandlocked(country.id);

  // Doutrina Guerra Híbrida prioriza comando cibernético
  if (doctrine === 'Guerra Híbrida' && country.armedForces.cyberPower < 75 && Math.random() < 0.40) {
    return 'cyber';
  }

  // Doutrina Projeção Global investe na marinha aeronaval
  if (doctrine === 'Projeção Global' && !landlocked && country.treasury >= 15 && country.armedForces.aircraftCarriers < 2 && Math.random() < 0.25) {
    return 'carrier';
  }
  if (doctrine === 'Projeção Global' && !landlocked && country.armedForces.submarines < 6 && Math.random() < 0.35) {
    return 'submarine';
  }

  // Doutrina Dissuasão Nuclear investe em submarinos para garantir Segundo Ataque (MAD)
  if (doctrine === 'Dissuasão Nuclear' && !landlocked && country.armedForces.nuclearWarheads > 0 && country.armedForces.submarines < 5) {
    return 'submarine';
  }

  if (threat.score < 38 && !activeWar && country.armedForces.readiness >= 58) return undefined;

  if (threat.score >= 70 || activeWar) {
    if (country.armedForces.airDefenseLevel < 3) return 'airDefense';
    if (primaryThreat && country.armedForces.armyDivisions < primaryThreat.armedForces.armyDivisions * 0.85) return 'division';
    if (primaryThreat && country.armedForces.airWings < primaryThreat.armedForces.airWings * 0.75) return 'airWing';
    if (country.armedForces.cyberPower < 55 || (primaryThreat && country.armedForces.cyberPower < primaryThreat.armedForces.cyberPower)) return 'cyber';
    if (primaryThreat && ownPower < primaryPower * 0.8 && country.armedForces.armyDivisions > 0) return 'division';
  }

  if (threat.score >= 38 || country.armedForces.readiness < 58) {
    if (country.armedForces.cyberPower < 50) return 'cyber';
    if (country.armedForces.airDefenseLevel < 2) return 'airDefense';
    if (activeWar || country.armedForces.armyDivisions < 8) return 'division';
  }

  return undefined;
}

function applyMilitaryPosture(country: Country, threat: ThreatAssessment): {
  updatedCountry: Country;
  changed: boolean;
  message: string;
} {
  const updatedCountry = clone(country);
  const activeWar = (country.atWarWith || []).length > 0;
  const desiredDefcon: Country['defcon'] = activeWar ? 2 : threat.score >= 70 ? 3 : threat.score >= 38 ? 4 : 5;
  const desiredMobilization: MobilizationLevel = activeWar
    ? 'Geral'
    : threat.score >= 70
      ? 'Parcial'
      : threat.score >= 38
        ? 'Prontidão'
        : 'Paz';
  const readinessDelta = activeWar ? 4 : threat.score >= 70 ? 2 : threat.score >= 38 ? 1 : -1;
  const nextReadiness = clamp(updatedCountry.armedForces.readiness + readinessDelta, 10, 100);
  const changed = updatedCountry.defcon !== desiredDefcon
    || updatedCountry.mobilization !== desiredMobilization
    || updatedCountry.armedForces.readiness !== nextReadiness;

  updatedCountry.defcon = desiredDefcon;
  updatedCountry.mobilization = desiredMobilization;
  updatedCountry.armedForces.readiness = nextReadiness;

  const message = activeWar
    ? `${country.name} mantém mobilização geral e DEFCON 2 devido às guerras ativas.`
    : `${country.name} ajusta sua postura militar para ${desiredMobilization} e DEFCON ${desiredDefcon}.`;

  return { updatedCountry, changed, message };
}

function stableHash(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function warWindow(actorId: string, targetId: string, turnCount: number): boolean {
  return (stableHash(`${actorId}:${targetId}`) + Math.max(0, turnCount)) % 12 === 0;
}

function shouldOfferPeace(actor: Country, target: Country, relation: number): boolean {
  return relation > -20
    || target.warExhaustion > 70
    || actor.warExhaustion > 80
    || (actor.armedForces.armyDivisions > target.armedForces.armyDivisions * 2 && target.warExhaustion > 45);
}

function canInitiateWar(
  actor: Country,
  target: Country,
  relation: number,
  threat: ThreatAssessment,
  turnCount: number,
): boolean {
  const actorPower = calculateMilitaryPowerScore(actor);
  const targetPower = calculateMilitaryPowerScore(target);
  const financiallyReady = economicHealth(actor) >= 38 && actor.treasury >= Math.max(3, actor.gdp * 0.005);

  // Doutrina Defensiva não inicia guerras de agressão ofensiva
  if (actor.armedForces.doctrine === 'Defensiva') {
    return false;
  }

  // Dissuasão Nuclear & Mecânica de MAD: Países não atacam potências nucleares com segundo ataque garantido
  const deterrence = calculateNuclearDeterrence(actor, target);
  if (deterrence.isDeterred) {
    return false;
  }

  return relation <= -80
    && threat.primaryThreatId === target.id
    && threat.primaryThreatScore >= 55
    && actorPower >= targetPower * 0.9
    && actor.stability >= 45
    && actor.warExhaustion < 45
    && financiallyReady
    && !hasSharedAlliance(actor, target)
    && warWindow(actor.id, target.id, turnCount);
}

function chooseDecisionForTarget(
  actor: Country,
  target: Country,
  relation: number,
  threat: ThreatAssessment,
  countries: Record<string, Country>,
  turnCount: number,
  bilateralRelations?: Record<string, Record<string, BilateralRelation>>,
): DiplomaticDecision | undefined {
  const atWar = isAtWar(actor, target);
  const targetIsPrimaryThreat = threat.primaryThreatId === target.id;
  const actorEconomicHealth = economicHealth(actor);
  const targetEconomicHealth = economicHealth(target);
  const alreadySanctioned = (actor.sanctionsImposedOn || []).includes(target.id);
  const isSufferingSanctions = (actor.sanctionsSufferedFrom || []).includes(target.id);
  const existingTreaties = bilateralRelations?.[actor.id]?.[target.id]?.treaties || [];

  if (atWar) {
    return shouldOfferPeace(actor, target, relation)
      ? { targetId: target.id, action: 'OFFER_PEACE', priority: 1000 }
      : undefined;
  }

  // If NON_AGGRESSION pact is active, do not declare war unless relations are completely broken (<= -95)
  if (existingTreaties.includes('NON_AGGRESSION') && relation > -95) {
    // Non-aggression respected
  } else if (canInitiateWar(actor, target, relation, threat, turnCount)) {
    return { targetId: target.id, action: 'DECLARE_WAR', priority: 950 };
  }

  if (!alreadySanctioned
    && !hasSharedAlliance(actor, target)
    && relation <= -45
    && targetIsPrimaryThreat
    && (actorEconomicHealth >= 30 || relation <= -80)) {
    return { targetId: target.id, action: 'SANCTION', priority: 850 };
  }

  if (alreadySanctioned && relation >= -15 && !isSufferingSanctions) {
    return { targetId: target.id, action: 'LIFT_SANCTION', priority: 820 };
  }

  if (!existingTreaties.includes('DEFENSE_PACT')
    && relation >= 55
    && relation < 70
    && (threat.score >= 35 || hasSharedAlliance(actor, target))
    && calculateMilitaryPowerScore(target) >= calculateMilitaryPowerScore(actor) * 0.45) {
    return { targetId: target.id, action: 'DEFENSE_PACT', priority: 700 };
  }

  if (!existingTreaties.includes('FTA')
    && relation >= 25
    && relation < 40
    && actorEconomicHealth >= 35
    && targetEconomicHealth >= 30) {
    return { targetId: target.id, action: 'SIGN_FTA', priority: 600 };
  }

  if (!existingTreaties.includes('NON_AGGRESSION')
    && relation >= -30
    && relation < 16
    && (targetIsPrimaryThreat || threat.score >= 25 || actor.stability < 45)) {
    return { targetId: target.id, action: 'NON_AGGRESSION', priority: 500 };
  }

  if (relation < 50 && relation >= -30 && actor.treasury >= 0.5 && !alreadySanctioned) {
    return { targetId: target.id, action: 'IMPROVE_RELATIONS', priority: 400 };
  }

  // Keep this parameter in the decision contract so future decisions cannot
  // accidentally select a country that disappeared during a prior action.
  if (!countries[target.id]) return undefined;
  return undefined;
}

function chooseDiplomaticDecision(
  actor: Country,
  countries: Record<string, Country>,
  relations: Record<string, Record<string, number>>,
  turnCount: number,
  bilateralRelations?: Record<string, Record<string, BilateralRelation>>,
): DiplomaticDecision | undefined {
  const threat = assessThreat(actor, countries, relations);
  const decisions = Object.values(countries)
    .filter(target => target.id !== actor.id)
    .map(target => chooseDecisionForTarget(
      actor,
      target,
      relationBetween(relations, actor.id, target.id),
      threat,
      countries,
      turnCount,
      bilateralRelations,
    ))
    .filter((decision): decision is DiplomaticDecision => Boolean(decision))
    .sort((first, second) => second.priority - first.priority || first.targetId.localeCompare(second.targetId));

  return decisions[0];
}

function recordNews(news: string[], headline: string | undefined): void {
  if (headline && !news.includes(headline)) news.push(headline);
}

function ensureCountryCollections(country: Country): Country {
  const normalized = clone(country);
  normalized.activePolicies = normalized.activePolicies || [];
  normalized.atWarWith = normalized.atWarWith || [];
  normalized.alliances = normalized.alliances || [];
  normalized.sanctionsImposedOn = normalized.sanctionsImposedOn || [];
  normalized.sanctionsSufferedFrom = normalized.sanctionsSufferedFrom || [];
  return normalized;
}

/**
 * Process one autonomous turn for every country except the player.
 *
 * The input is intentionally a state slice instead of a React/context object.
 * All input objects are cloned before nested state is changed, so this function
 * is safe to call from a simulation reducer or from deterministic tests.
 */
export function processAITurn(input: AITurnInput): AITurnResult {
  const updatedCountries: Record<string, Country> = {};
  for (const [id, country] of Object.entries(input.countries)) {
    updatedCountries[id] = ensureCountryCollections(country);
  }

  const countryIds = Object.keys(updatedCountries).sort((first, second) => first.localeCompare(second));
  const updatedRelations = symmetrizeRelations(input.relations || {}, countryIds);
  const updatedBilateralRelations: Record<string, Record<string, BilateralRelation>> = input.bilateralRelations
    ? clone(input.bilateralRelations)
    : initializeBilateralRelations(updatedCountries, updatedRelations);
  const policies = clone(input.policies || []);
  const updatedAlliances = clone(input.alliances || {}) as Record<string, Alliance>;
  const turnCount = numberOr(input.turnCount, 0);
  const actionLog: AIActionLogEntry[] = [];
  const news: string[] = [];
  const politicalDeltas: Record<string, AIPoliticalDelta> = {};

  // Every AI country receives exactly one politics pass before strategic
  // choices, making policy and diplomacy decisions use current legitimacy.
  for (const countryId of countryIds) {
    if (countryId === input.playerCountryId) continue;

    const country = updatedCountries[countryId];
    const politicsResult = processCountryPolitics(country, false);
    updatedCountries[countryId] = politicsResult.updatedCountry;
    politicalDeltas[countryId] = {
      approvalDelta: politicsResult.approvalDelta,
      stabilityDelta: politicsResult.stabilityDelta,
      politicsApprovalDelta: politicsResult.approvalDelta,
      politicsStabilityDelta: politicsResult.stabilityDelta,
      policyApprovalDelta: 0,
      policyStabilityDelta: 0,
      adoptedPolicyIds: [],
      electionEvent: politicsResult.electionEvent,
      warning: politicsResult.warning,
    };

    if (politicsResult.warning) {
      actionLog.push({ actorId: countryId, action: 'PROCESS_POLITICS', success: true, message: politicsResult.warning });
      news.push(politicsResult.warning);
    }
    if (politicsResult.electionEvent) {
      actionLog.push({ actorId: countryId, action: 'PROCESS_POLITICS', success: true, message: politicsResult.electionEvent.message });
      news.push(politicsResult.electionEvent.message);
    }
    if (politicsResult.regimeChangeEvent) {
      actionLog.push({ actorId: countryId, action: 'REGIME_CHANGE', success: true, message: politicsResult.regimeChangeEvent.message });
      news.push(politicsResult.regimeChangeEvent.message);
    }
  }

  // Policies are evaluated after politics and before military/diplomatic
  // decisions. Only one policy can be enacted per country in one turn.
  for (const countryId of countryIds) {
    if (countryId === input.playerCountryId) continue;

    const country = updatedCountries[countryId];
    const threat = assessThreat(country, updatedCountries, updatedRelations);
    const policy = choosePolicy(country, policies, threat);
    if (!policy || MAX_POLICY_ADOPTIONS_PER_TURN < 1) continue;

    const adopted = adoptPolicy(country, policy);
    updatedCountries[countryId] = adopted.updatedCountry;
    const delta = politicalDeltas[countryId];
    delta.approvalDelta += adopted.approvalDelta;
    delta.stabilityDelta += adopted.stabilityDelta;
    delta.policyApprovalDelta += adopted.approvalDelta;
    delta.policyStabilityDelta += adopted.stabilityDelta;
    delta.adoptedPolicyIds.push(policy.id);

    const message = `${country.name} aprovou a política "${policy.name}".`;
    const headline = `${country.name} anuncia a adoção de "${policy.name}".`;
    actionLog.push({
      actorId: countryId,
      action: 'ADOPT_POLICY',
      success: true,
      message,
      newsHeadline: headline,
      policyId: policy.id,
    });
    recordNews(news, headline);
  }

  // Procurement is intentionally conservative: one unit maximum, only when
  // threat/readiness justify it and a cash reserve remains after purchase.
  for (const countryId of countryIds) {
    if (countryId === input.playerCountryId) continue;

    const country = updatedCountries[countryId];
    const threat = assessThreat(country, updatedCountries, updatedRelations);
    const unitType = chooseMilitaryUnit(country, threat, updatedCountries);
    const reserve = Math.max(2, Math.min(20, country.gdp * 0.01));

    if (!unitType || MAX_PROCUREMENTS_PER_TURN < 1 || country.treasury < PROCUREMENT_COSTS[unitType] + reserve) continue;

    const procurement = orderMilitaryProcurement(country, unitType, turnCount);
    if (!procurement.success) {
      actionLog.push({ actorId: countryId, action: 'PROCURE_MILITARY_UNIT', success: false, message: procurement.message, unitType });
      continue;
    }

    updatedCountries[countryId] = procurement.updatedCountry;
    const message = `${country.name} autorizou a encomenda de defesa para ${unitType}. ${procurement.message}`;
    const headline = `${country.name} amplia sua capacidade militar com novos contratos de defesa em andamento.`;
    actionLog.push({
      actorId: countryId,
      action: 'PROCURE_MILITARY_UNIT',
      success: true,
      message,
      newsHeadline: headline,
      unitType,
    });
    recordNews(news, headline);
  }

  // Posture is a separate pass so every country reacts to the same strategic
  // picture, rather than to the iteration order of the AI loop.
  for (const countryId of countryIds) {
    if (countryId === input.playerCountryId) continue;

    const country = updatedCountries[countryId];
    const threat = assessThreat(country, updatedCountries, updatedRelations);
    const posture = applyMilitaryPosture(country, threat);
    updatedCountries[countryId] = posture.updatedCountry;
    if (posture.changed) {
      actionLog.push({ actorId: countryId, action: 'UPDATE_POSTURE', success: true, message: posture.message });
    }
  }

  // Diplomacy runs after all countries have selected their internal strategy.
  // A country can make only one bilateral move per turn. The engine owns
  // action-specific costs/effects; this module only chooses and commits them.
  for (const countryId of countryIds) {
    if (countryId === input.playerCountryId) continue;
    if (MAX_DIPLOMATIC_ACTIONS_PER_TURN < 1) continue;

    const actor = updatedCountries[countryId];
    const decision = chooseDiplomaticDecision(actor, updatedCountries, updatedRelations, turnCount, updatedBilateralRelations);
    if (!decision) continue;

    const target = updatedCountries[decision.targetId];
    if (!target) continue;

    const currentRelation = relationBetween(updatedRelations, actor.id, target.id);
    const result = executeDiplomaticAction(decision.action, actor, target, currentRelation, updatedAlliances, updatedBilateralRelations);
    actionLog.push({
      actorId: countryId,
      targetId: decision.targetId,
      action: decision.action,
      success: result.success,
      message: result.message,
      newsHeadline: result.newsHeadline || undefined,
    });

    if (!result.success) continue;

    updatedCountries[countryId] = clone(result.updatedPlayerCountry);
    updatedCountries[decision.targetId] = clone(result.updatedTargetCountry);
    setSymmetricRelation(updatedRelations, countryId, decision.targetId, result.newRelationScore);

    if (result.updatedBilateralRelation) {
      if (!updatedBilateralRelations[countryId]) updatedBilateralRelations[countryId] = {} as any;
      if (!updatedBilateralRelations[decision.targetId]) updatedBilateralRelations[decision.targetId] = {} as any;
      updatedBilateralRelations[countryId][decision.targetId] = clone(result.updatedBilateralRelation);
      updatedBilateralRelations[decision.targetId][countryId] = {
        ...clone(result.updatedBilateralRelation),
        targetId: countryId,
      };
    }

    if (decision.action === 'DEFENSE_PACT') {
      const pactMembers = [countryId, decision.targetId].sort();
      const pactId = `PACT_${pactMembers.join('_')}`;
      if (!updatedAlliances[pactId]) {
        updatedAlliances[pactId] = {
          id: pactId,
          name: `Pacto de Defesa ${pactMembers.join('-')}`,
          acronym: 'PDM',
          type: 'Militar',
          description: 'Pacto bilateral de assistência militar criado por decisão autônoma dos governos membros.',
          members: pactMembers,
          leaderId: pactMembers[0],
          color: '#64748b',
          iconName: 'Shield',
        };
      }
      for (const memberId of pactMembers) {
        updatedCountries[memberId].alliances = Array.from(new Set([
          ...(updatedCountries[memberId].alliances || []),
          pactId,
        ]));
      }
    }
    recordNews(news, result.newsHeadline);
  }

  return {
    updatedCountries: clone(updatedCountries),
    updatedRelations: symmetrizeRelations(updatedRelations, countryIds),
    updatedBilateralRelations,
    updatedAlliances: clone(updatedAlliances),
    actionLog,
    news,
    politicalDeltas,
  };
}

