import { Country } from '../types/country';
import { BattleLosses, BattleReport } from '../types/game';
import { simulateWarCombat } from './militaryEngine';

/**
 * Inputs accepted by the conflict resolver when the caller has a little more
 * context available.  `territoryLedger` is intentionally outside `Country`:
 * it is a turn-level view of control, not a permanent country attribute.
 */
export interface ConflictProcessingInput {
  countries: Record<string, Country>;
  dateLabel?: string;
  turnNumber?: number;
  territoryLedger?: Record<string, number>;
}

export interface ConflictProcessingResult {
  updatedCountries: Record<string, Country>;
  battleReports: BattleReport[];
  diplomaticUpdates: string[];
  territoryLedger: Record<string, number>;
}

export type ConflictProcessingOptions = Omit<ConflictProcessingInput, 'countries'>;
type PeaceReason = 'capitulation' | 'ceasefire';

const MIN_ACTIVE_PERSONNEL = 1_000;
const MIN_ARMY_DIVISIONS = 1;
// A value above 100 represents an offensive force holding limited territory
// outside its pre-war borders; keeping the headroom makes positive shifts
// accumulate instead of disappearing at the first victory.
const MAX_TERRITORY_PERCENT = 125;
const MIN_TERRITORY_PERCENT = 0;

// One combat represents a month at the current scale of the game.  These
// effects are deliberately small; economy and politics engines handle the
// larger, persistent changes elsewhere.
const COMBAT_GDP_DISRUPTION = 0.001;
const COMBAT_GROWTH_PENALTY = 0.1;
const COMBAT_STABILITY_PENALTY = 1;
const COMBAT_EXHAUSTION_GAIN = 5;

// There is no war-duration field in Country.  Existing exhaustion is therefore
// the durable signal for a prolonged conflict.
const CAPITULATION_EXHAUSTION = 80;
const PROLONGED_EXHAUSTION = 70;
const PROLONGED_COMBINED_EXHAUSTION = 150;

function cloneCountries(countries: Record<string, Country>): Record<string, Country> {
  return JSON.parse(JSON.stringify(countries)) as Record<string, Country>;
}

function finiteOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function cloneTerritoryLedger(
  countries: Record<string, Country>,
  suppliedLedger?: Record<string, number>,
): Record<string, number> {
  const ledger: Record<string, number> = {};

  for (const [countryId, value] of Object.entries(suppliedLedger ?? {})) {
    ledger[countryId] = clamp(finiteOr(value, MIN_TERRITORY_PERCENT), MIN_TERRITORY_PERCENT, MAX_TERRITORY_PERCENT);
  }

  // A missing ledger is valid for callers that do not persist territorial
  // control yet.  Give every known country a stable, neutral starting value so
  // the returned record remains keyed by country id.
  for (const countryId of Object.keys(countries)) {
    if (!(countryId in ledger)) ledger[countryId] = MIN_TERRITORY_PERCENT;
  }

  return ledger;
}

function getOptions(
  input: ConflictProcessingInput | Record<string, Country>,
  second?: ConflictProcessingOptions | Record<string, number> | string | number,
  third?: Record<string, number> | string | number,
  fourth?: Record<string, number> | string | number,
): { countries: Record<string, Country>; options: ConflictProcessingOptions } {
  if (isConflictProcessingInput(input)) {
    return {
      countries: input.countries,
      options: {
        dateLabel: input.dateLabel,
        turnNumber: input.turnNumber,
        territoryLedger: input.territoryLedger,
      },
    };
  }

  const options: ConflictProcessingOptions = {};

  // Positional forms are kept small and permissive for engine callers that
  // already have a countries map.  The object form above is the preferred API.
  if (typeof second === 'string') {
    options.dateLabel = second;
    if (typeof third === 'number') options.turnNumber = third;
    if (isNumberRecord(third)) options.territoryLedger = third;
    if (isNumberRecord(fourth)) options.territoryLedger = fourth;
    if (typeof fourth === 'number') options.turnNumber = fourth;
  } else if (typeof second === 'number') {
    options.turnNumber = second;
    if (typeof third === 'string') options.dateLabel = third;
    if (isNumberRecord(third)) options.territoryLedger = third;
    if (isNumberRecord(fourth)) options.territoryLedger = fourth;
    if (typeof fourth === 'string') options.dateLabel = fourth;
  } else if (isConflictProcessingOptions(second)) {
    options.dateLabel = second.dateLabel;
    options.turnNumber = second.turnNumber;
    options.territoryLedger = second.territoryLedger;
  } else if (isNumberRecord(second)) {
    options.territoryLedger = second;
    if (typeof third === 'string') options.dateLabel = third;
    if (typeof third === 'number') options.turnNumber = third;
    if (typeof fourth === 'string') options.dateLabel = fourth;
    if (typeof fourth === 'number') options.turnNumber = fourth;
  }

  return { countries: input, options };
}

function isNumberRecord(value: unknown): value is Record<string, number> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isConflictProcessingOptions(value: unknown): value is ConflictProcessingOptions {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  return 'dateLabel' in value || 'turnNumber' in value || 'territoryLedger' in value;
}

function isConflictProcessingInput(value: unknown): value is ConflictProcessingInput {
  return typeof value === 'object' && value !== null && 'countries' in value;
}

function makePairKey(firstId: string, secondId: string): string {
  return [firstId, secondId].sort().join('::');
}

function collectBilateralWarPairs(countries: Record<string, Country>): Array<[string, string]> {
  const pairs: Array<[string, string]> = [];
  const seenPairs = new Set<string>();

  for (const countryId of Object.keys(countries).sort()) {
    const country = countries[countryId];
    for (const enemyId of country.atWarWith ?? []) {
      const enemy = countries[enemyId];
      if (!enemy || !(enemy.atWarWith ?? []).includes(countryId)) continue;

      const pairKey = makePairKey(countryId, enemyId);
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);

      // Country has no aggressor field.  Use sorted ids to make the combat
      // orientation stable regardless of object insertion order or array order.
      const [attackerId, defenderId] = [countryId, enemyId].sort();
      pairs.push([attackerId, defenderId]);
    }
  }

  return pairs.sort(([attackerA, defenderA], [attackerB, defenderB]) =>
    makePairKey(attackerA, defenderA).localeCompare(makePairKey(attackerB, defenderB)));
}

function applyCombatLosses(
  country: Country,
  losses: BattleLosses,
): void {
  const personnel = Math.max(0, Math.round(finiteOr(losses.personnel, 0)));
  const divisions = Math.max(0, Math.round(finiteOr(losses.divisions, 0)));
  const airWings = Math.max(0, Math.round(finiteOr(losses.airWings, 0)));
  const navalFleets = Math.max(0, Math.round(finiteOr(losses.navalFleets, 0)));
  const submarines = Math.max(0, Math.round(finiteOr(losses.submarines, 0)));
  const aircraftCarriers = Math.max(0, Math.round(finiteOr(losses.aircraftCarriers, 0)));

  country.armedForces.activePersonnel = Math.max(
    MIN_ACTIVE_PERSONNEL,
    country.armedForces.activePersonnel - personnel,
  );
  country.armedForces.armyDivisions = Math.max(
    MIN_ARMY_DIVISIONS,
    country.armedForces.armyDivisions - divisions,
  );
  country.armedForces.airWings = Math.max(0, country.armedForces.airWings - airWings);
  country.armedForces.navalFleets = Math.max(0, country.armedForces.navalFleets - navalFleets);
  country.armedForces.submarines = Math.max(0, country.armedForces.submarines - submarines);
  country.armedForces.aircraftCarriers = Math.max(0, country.armedForces.aircraftCarriers - aircraftCarriers);

  country.population = Math.max(0, country.population - personnel);
  country.gdp = Math.max(0, round(country.gdp * (1 - COMBAT_GDP_DISRUPTION)));
  country.gdpGrowth = round(country.gdpGrowth - COMBAT_GROWTH_PENALTY);
  country.stability = clamp(country.stability - COMBAT_STABILITY_PENALTY, 0, 100);
  country.warExhaustion = clamp(
    country.warExhaustion + COMBAT_EXHAUSTION_GAIN,
    0,
    100,
  );
}

function refreshEconomicDerivedFields(country: Country): void {
  if (country.population > 0) {
    country.gdpPerCapita = Math.max(0, round((country.gdp * 1_000_000_000) / country.population));
  } else {
    country.gdpPerCapita = 0;
  }

  country.debtToGdp = country.gdp > 0
    ? Math.max(0, round((country.publicDebt / country.gdp) * 100, 1))
    : 0;
}

function calculateReparations(
  loser: Country,
  reason: PeaceReason,
): number {
  const treasuryRate = reason === 'capitulation' ? 0.05 : 0.02;
  const gdpRate = reason === 'capitulation' ? 0.002 : 0.001;
  const treasuryLimit = Math.max(0, loser.treasury) * treasuryRate;
  const gdpLimit = Math.max(0, loser.gdp) * gdpRate;
  return round(Math.max(0, Math.min(treasuryLimit, gdpLimit)));
}

function applyReparations(
  winner: Country,
  loser: Country,
  reason: PeaceReason,
): number {
  const amount = calculateReparations(loser, reason);

  if (amount > 0) {
    loser.treasury = round(loser.treasury - amount);
    winner.treasury = round(winner.treasury + amount);
  }

  // A settlement has a small recovery effect for the victor and a small,
  // bounded reconstruction burden for the defeated side.  Do not invent new
  // fields or make a single automatic settlement decide the whole economy.
  winner.gdp = Math.max(0, round(winner.gdp * 1.001));
  winner.gdpGrowth = round(winner.gdpGrowth + 0.1);
  winner.stability = clamp(winner.stability + 1, 0, 100);

  loser.gdp = Math.max(0, round(loser.gdp * 0.997));
  loser.gdpGrowth = round(loser.gdpGrowth - 0.2);
  loser.stability = clamp(loser.stability - (reason === 'capitulation' ? 3 : 2), 0, 100);
  winner.warExhaustion = clamp(winner.warExhaustion - 15, 0, 100);
  loser.warExhaustion = clamp(loser.warExhaustion - 10, 0, 100);

  refreshEconomicDerivedFields(winner);
  refreshEconomicDerivedFields(loser);
  return amount;
}

function endBilateralWar(first: Country, second: Country): void {
  first.atWarWith = Array.from(new Set((first.atWarWith ?? []).filter(id => id !== second.id)));
  second.atWarWith = Array.from(new Set((second.atWarWith ?? []).filter(id => id !== first.id)));
}

function determinePeaceReason(
  attacker: Country,
  defender: Country,
  attackerExhaustionBeforeCombat: number,
  defenderExhaustionBeforeCombat: number,
  attackerWon: boolean,
): PeaceReason | null {
  const loser = attackerWon ? defender : attacker;
  const loserExhaustion = loser.warExhaustion;

  if (loserExhaustion >= CAPITULATION_EXHAUSTION) return 'capitulation';

  const bothWereAlreadyExhausted =
    attackerExhaustionBeforeCombat >= PROLONGED_EXHAUSTION &&
    defenderExhaustionBeforeCombat >= PROLONGED_EXHAUSTION;
  const bothAreExhausted =
    attacker.warExhaustion >= PROLONGED_EXHAUSTION &&
    defender.warExhaustion >= PROLONGED_EXHAUSTION;
  const combinedExhaustion = attacker.warExhaustion + defender.warExhaustion;
  const oneSideNearCollapse = Math.max(attacker.warExhaustion, defender.warExhaustion) >= 90;

  if (
    bothWereAlreadyExhausted ||
    bothAreExhausted ||
    combinedExhaustion >= PROLONGED_COMBINED_EXHAUSTION ||
    oneSideNearCollapse
  ) {
    return 'ceasefire';
  }

  return null;
}

function restoreReadinessForTouchedCountries(
  countries: Record<string, Country>,
  touchedCountryIds: Set<string>,
): void {
  for (const countryId of touchedCountryIds) {
    const country = countries[countryId];
    if (!country) continue;

    if ((country.atWarWith ?? []).length > 0) {
      country.defcon = Math.min(country.defcon, 2) as 1 | 2 | 3 | 4 | 5;
      country.mobilization = 'Geral';
    } else {
      // Match the existing diplomatic peace behavior: DEFCON 4 leaves a
      // modest post-conflict alert while mobilization returns to peacetime.
      country.defcon = 4;
      country.mobilization = 'Paz';
    }
  }
}

function reportId(
  turnNumber: number | undefined,
  attackerId: string,
  defenderId: string,
): string {
  const turn = turnNumber === undefined ? 'active' : String(turnNumber);
  return `battle_${turn}_${attackerId}_${defenderId}`;
}

/**
 * Resolve each active bilateral war once, independently of whether either
 * participant is the player.  The function never mutates its arguments.
 *
 * Preferred call form:
 *   processActiveConflicts({ countries, dateLabel, turnNumber, territoryLedger })
 *
 * A countries map plus a ledger/date/turn positional form is also accepted to
 * keep this engine easy to use from a turn simulator.
 */
export function processActiveConflicts(
  input: ConflictProcessingInput | Record<string, Country>,
  second?: ConflictProcessingOptions | Record<string, number> | string | number,
  third?: Record<string, number> | string | number,
  fourth?: Record<string, number> | string | number,
): ConflictProcessingResult {
  const { countries, options } = getOptions(input, second, third, fourth);
  const updatedCountries = cloneCountries(countries);
  const territoryLedger = cloneTerritoryLedger(updatedCountries, options.territoryLedger);
  const battleReports: BattleReport[] = [];
  const diplomaticUpdates: string[] = [];
  const touchedCountryIds = new Set<string>();
  const dateLabel = options.dateLabel ?? (
    options.turnNumber === undefined ? 'Conflito ativo' : `Turno ${options.turnNumber}`
  );

  for (const [attackerId, defenderId] of collectBilateralWarPairs(updatedCountries)) {
    const attacker = updatedCountries[attackerId];
    const defender = updatedCountries[defenderId];
    if (!attacker || !defender) continue;

    touchedCountryIds.add(attackerId);
    touchedCountryIds.add(defenderId);

    const attackerExhaustionBeforeCombat = attacker.warExhaustion;
    const defenderExhaustionBeforeCombat = defender.warExhaustion;
    const combat = simulateWarCombat(attacker, defender);

    applyCombatLosses(attacker, combat.attackerLosses);
    applyCombatLosses(defender, combat.defenderLosses);

    const shift = finiteOr(combat.territoryShiftPercent, 0);
    territoryLedger[attackerId] = clamp(
      finiteOr(territoryLedger[attackerId], MIN_TERRITORY_PERCENT) + shift,
      MIN_TERRITORY_PERCENT,
      MAX_TERRITORY_PERCENT,
    );
    territoryLedger[defenderId] = clamp(
      finiteOr(territoryLedger[defenderId], MIN_TERRITORY_PERCENT) - shift,
      MIN_TERRITORY_PERCENT,
      MAX_TERRITORY_PERCENT,
    );

    refreshEconomicDerivedFields(attacker);
    refreshEconomicDerivedFields(defender);

    battleReports.push({
      id: reportId(options.turnNumber, attackerId, defenderId),
      dateLabel,
      attackerId: combat.attackerId,
      defenderId: combat.defenderId,
      attackerWon: combat.attackerWon,
      attackerLosses: combat.attackerLosses,
      defenderLosses: combat.defenderLosses,
      theaterOutcomes: combat.theaterOutcomes,
      territoryShiftPercent: combat.territoryShiftPercent,
      report: combat.report,
    });

    const peaceReason = determinePeaceReason(
      attacker,
      defender,
      attackerExhaustionBeforeCombat,
      defenderExhaustionBeforeCombat,
      combat.attackerWon,
    );

    if (peaceReason) {
      const winner = combat.attackerWon ? attacker : defender;
      const loser = combat.attackerWon ? defender : attacker;
      const reparations = applyReparations(winner, loser, peaceReason);
      endBilateralWar(attacker, defender);

      const settlement = peaceReason === 'capitulation' ? 'CAPITULAÇÃO' : 'CESSAR-FOGO';
      const reparationText = reparations > 0
        ? ` ${loser.name} pagará reparações de $${reparations.toFixed(2)}B a ${winner.name}.`
        : ' Nenhuma transferência financeira foi exigida devido à capacidade fiscal limitada.';
      diplomaticUpdates.push(
        `${settlement} AUTOMÁTICO: ${attacker.name} e ${defender.name} encerraram as hostilidades.${reparationText}`,
      );
    }
  }

  restoreReadinessForTouchedCountries(updatedCountries, touchedCountryIds);

  return {
    updatedCountries,
    battleReports,
    diplomaticUpdates,
    territoryLedger,
  };
}

// Explicit aliases make the engine discoverable to callers that describe the
// operation as resolution rather than processing, without duplicating logic.
export const resolveActiveConflicts = processActiveConflicts;
export const resolveConflicts = processActiveConflicts;
export const processConflicts = processActiveConflicts;
