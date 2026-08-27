import { SCENARIOS_CATALOG } from '../data/scenarios';
import { INITIAL_CHOKEPOINTS } from '../data/chokepoints';
import { calculateMilitaryPowerScore } from './militaryEngine';
import { Country } from '../types/country';
import { GameState, Scenario } from '../types/game';
import { ChokepointState, CountryResourceProfile } from '../types/trade';

/**
 * Common guardrails for a normal (non-special) scenario.
 *
 * The GDP target deliberately has no absolute-dollar ceiling. A country must
 * grow from its own starting point, with the required gain adjusted slightly
 * by its observed/current growth rate.
 */
export const VICTORY_RULES = {
  minimumTurns: 48,
  minimumGdpIncrease: 0.1,
  maximumGdpIncrease: 0.25,
  growthTargetMinimum: 0.5,
  growthTargetScale: 0.01,
  stabilityMinimum: 60,
  approvalMinimum: 55,
  sovereignChipFacilitiesMinimum: 1,
  fullChokepointSecurityMinimum: 95,
  foodReserveMinimum: 500,
  coldWarInfluenceMinimum: 75,
  debtToGdpMaximum: 60,
  debtSpiralStabilityMinimum: 75,
} as const;

type MetricValue = number | string | boolean | null;

export interface VictoryMetric {
  id: string;
  label: string;
  value: MetricValue;
  target: MetricValue;
  met: boolean;
  available: boolean;
  unit?: string;
  note?: string;
}

export interface VictoryConditionProgress {
  id: string;
  label: string;
  met: boolean;
  available: boolean;
  completed: number;
  total: number;
  metrics: VictoryMetric[];
}

export interface VictoryProgress {
  scenarioId: string;
  scenarioName: string;
  turnCount: number;
  startingGdp: number;
  currentGdp: number;
  gdpTarget: number;
  gdpProgressPercent: number;
  currentGdpGrowth: number;
  referenceGdpGrowth: number;
  general: VictoryConditionProgress;
  special?: VictoryConditionProgress;
}

export interface VictoryDiagnostics {
  scenarioResolved: boolean;
  specialConditionId: string | null;
  allRequiredMetricsAvailable: boolean;
  limitations: string[];
}

export interface VictoryEvaluation {
  gameOver: boolean;
  victory: boolean;
  reason: string;
  progress: VictoryProgress;
  diagnostics: VictoryDiagnostics;
}

interface MetricEvaluation {
  metric: VictoryMetric;
  limitation?: string;
}

interface ConditionEvaluation {
  condition: VictoryConditionProgress;
  limitations: string[];
}

const CREDIT_RATING_VICTORY_SET = new Set(['AAA', 'AA']);

function finiteNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function formatNumber(value: number, maximumFractionDigits = 1): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits });
}

function getPlayer(state: GameState): Country | undefined {
  return state.countries?.[state.playerCountryId];
}

function getScenario(state: GameState): Scenario | undefined {
  return SCENARIOS_CATALOG.find(scenario => scenario.id === state.selectedScenarioId);
}

function getStartingGdp(state: GameState, player: Country): { value: number; source: string } {
  const historyStartingGdp = finiteNumber(state.history?.[0]?.gdp);
  if (historyStartingGdp > 0) {
    return { value: historyStartingGdp, source: 'history[0].gdp' };
  }

  return { value: Math.max(1, finiteNumber(player.gdp, 1)), source: 'player.gdp (history unavailable)' };
}

function getReferenceGdpGrowth(state: GameState, player: Country, startingGdp: number): number {
  const history = state.history || [];
  const lastHistoryPoint = history[history.length - 1];
  const historyMonths = history.length > 1 && lastHistoryPoint
    ? Math.max(1, (lastHistoryPoint.year - history[0].year) * 12 + (lastHistoryPoint.month - history[0].month))
    : 0;

  if (historyMonths > 0 && history[0].gdp > 0 && lastHistoryPoint.gdp > 0) {
    const annualizedGrowth = (Math.pow(lastHistoryPoint.gdp / startingGdp, 12 / historyMonths) - 1) * 100;
    if (Number.isFinite(annualizedGrowth)) {
      // Blend the observed history with the player's current forward-looking rate.
      return (annualizedGrowth + finiteNumber(player.gdpGrowth)) / 2;
    }
  }

  return finiteNumber(player.gdpGrowth);
}

function makeMetric(
  id: string,
  label: string,
  value: MetricValue,
  target: MetricValue,
  met: boolean,
  available = true,
  unit?: string,
  note?: string
): VictoryMetric {
  return { id, label, value, target, met: available && met, available, unit, note };
}

function unavailableMetric(
  id: string,
  label: string,
  target: MetricValue,
  note: string,
  value: MetricValue = null,
  unit?: string
): MetricEvaluation {
  return {
    metric: makeMetric(id, label, value, target, false, false, unit, note),
    limitation: note,
  };
}

function countCompleted(metrics: VictoryMetric[]): number {
  return metrics.filter(metric => metric.met).length;
}

function toCondition(
  id: string,
  label: string,
  metrics: MetricEvaluation[],
  limitations: string[] = []
): ConditionEvaluation {
  const evaluatedMetrics = metrics.map(item => item.metric);
  const allAvailable = evaluatedMetrics.every(metric => metric.available);

  for (const item of metrics) {
    if (item.limitation && !limitations.includes(item.limitation)) {
      limitations.push(item.limitation);
    }
  }

  return {
    condition: {
      id,
      label,
      met: allAvailable && evaluatedMetrics.every(metric => metric.met),
      available: allAvailable,
      completed: countCompleted(evaluatedMetrics),
      total: evaluatedMetrics.length,
      metrics: evaluatedMetrics,
    },
    limitations,
  };
}

function getGeneralCondition(
  state: GameState,
  player: Country,
  startingGdp: number,
  referenceGdpGrowth: number
): ConditionEvaluation {
  const currentGdp = finiteNumber(player.gdp);
  const currentGrowth = finiteNumber(player.gdpGrowth);
  const targetIncrease = clamp(
    VICTORY_RULES.minimumGdpIncrease + Math.max(0, referenceGdpGrowth) * VICTORY_RULES.growthTargetScale,
    VICTORY_RULES.minimumGdpIncrease,
    VICTORY_RULES.maximumGdpIncrease
  );
  const gdpTarget = startingGdp * (1 + targetIncrease);

  const metrics: MetricEvaluation[] = [
    {
      metric: makeMetric(
        'minimum_turns',
        'Mandato mínimo cumprido',
        state.turnCount,
        VICTORY_RULES.minimumTurns,
        state.turnCount >= VICTORY_RULES.minimumTurns,
        true,
        'turnos'
      ),
    },
    {
      metric: makeMetric(
        'gdp_growth_from_start',
        'PIB relativo ao início',
        currentGdp,
        gdpTarget,
        currentGdp >= gdpTarget,
        true,
        '$B',
        `Alvo = PIB inicial de ${formatNumber(startingGdp)} × ${(1 + targetIncrease).toFixed(3)}.`
      ),
    },
    {
      metric: makeMetric(
        'positive_growth',
        'Crescimento anual sustentável',
        currentGrowth,
        VICTORY_RULES.growthTargetMinimum,
        currentGrowth >= VICTORY_RULES.growthTargetMinimum,
        true,
        '% a.a.'
      ),
    },
    {
      metric: makeMetric(
        'stability',
        'Estabilidade nacional',
        finiteNumber(player.stability),
        VICTORY_RULES.stabilityMinimum,
        finiteNumber(player.stability) >= VICTORY_RULES.stabilityMinimum,
        true,
        '%'
      ),
    },
    {
      metric: makeMetric(
        'approval',
        'Aprovação popular',
        finiteNumber(player.approvalRating),
        VICTORY_RULES.approvalMinimum,
        finiteNumber(player.approvalRating) >= VICTORY_RULES.approvalMinimum,
        true,
        '%'
      ),
    },
  ];

  return toCondition('general_prosperity', 'Prosperidade e governabilidade', metrics);
}

function getAlliancePower(
  state: GameState,
  allianceId: string
): { power: number; knownMembers: number; declaredMembers: number } {
  const alliance = state.alliances?.[allianceId];
  if (!alliance) return { power: 0, knownMembers: 0, declaredMembers: 0 };

  const declaredMemberIds = new Set(alliance.members || []);
  const memberIds = new Set(declaredMemberIds);

  // Country.alliances is authoritative when a dynamically loaded country has
  // not yet been added to the alliance's static member list.
  for (const country of Object.values(state.countries || {})) {
    if (country.alliances?.includes(allianceId)) memberIds.add(country.id);
  }

  let power = 0;
  let knownMembers = 0;
  for (const memberId of memberIds) {
    const member = state.countries?.[memberId];
    if (!member) continue;
    knownMembers += 1;
    power += calculateMilitaryPowerScore(member);
  }

  return { power, knownMembers, declaredMembers: declaredMemberIds.size };
}

function getColdWarCondition(state: GameState, player: Country): ConditionEvaluation {
  const playerInfluence = finiteNumber(player.influenceScore);
  const influenceMetric: MetricEvaluation = {
    metric: makeMetric(
      'geopolitical_influence',
      'Influência geopolítica',
      playerInfluence,
      VICTORY_RULES.coldWarInfluenceMinimum,
      playerInfluence > VICTORY_RULES.coldWarInfluenceMinimum,
      true,
      'pontos'
    ),
  };

  const playerAllianceIds = (player.alliances || []).filter(allianceId => Boolean(state.alliances?.[allianceId]));
  const alliancePowers = Object.keys(state.alliances || {}).map(allianceId => ({
    allianceId,
    ...getAlliancePower(state, allianceId),
  }));
  const bestAlliance = alliancePowers.reduce(
    (best, current) => current.power > best.power ? current : best,
    { allianceId: '', power: 0, knownMembers: 0, declaredMembers: 0 }
  );
  const playerAlliance = alliancePowers
    .filter(item => playerAllianceIds.includes(item.allianceId))
    .sort((left, right) => right.power - left.power)[0];

  if (!playerAlliance || alliancePowers.length === 0) {
    const missingAllianceMetric = unavailableMetric(
      'largest_military_alliance',
      'Aliança com maior poder militar',
      true,
      'Nenhuma aliança válida do jogador está disponível para comparação militar.'
    );
    return toCondition('cold_war_hegemony', 'Hegemonia da aliança', [influenceMetric, missingAllianceMetric]);
  }

  const hasMissingDeclaredMembers = playerAlliance.knownMembers < playerAlliance.declaredMembers;
  const comparedPower = playerAlliance.power;
  const isLargest = playerAlliance.allianceId === bestAlliance.allianceId && comparedPower > 0;
  const allianceNote = hasMissingDeclaredMembers
    ? `Comparação parcial: ${playerAlliance.knownMembers}/${playerAlliance.declaredMembers} membros declarados carregados.`
    : undefined;

  return toCondition('cold_war_hegemony', 'Hegemonia da aliança', [
    influenceMetric,
    {
      metric: makeMetric(
        'largest_military_alliance',
        'Aliança com maior poder militar',
        comparedPower,
        bestAlliance.power,
        isLargest,
        !hasMissingDeclaredMembers,
        'poder militar agregado',
        allianceNote
      ),
      limitation: hasMissingDeclaredMembers ? allianceNote : undefined,
    },
  ]);
}

function getChipSecurityCondition(state: GameState, player: Country): ConditionEvaluation {
  const projects = player.industrialProjects;
  const completedChipFacilities = projects?.filter(project =>
    project.countryId === player.id && project.type === 'semiconductor_fab' && project.isCompleted
  ).length ?? 0;

  const chipMetric: MetricEvaluation = projects
    ? {
        metric: makeMetric(
          'sovereign_chip_facilities',
          'Fábricas soberanas de chips concluídas',
          completedChipFacilities,
          VICTORY_RULES.sovereignChipFacilitiesMinimum,
          completedChipFacilities >= VICTORY_RULES.sovereignChipFacilitiesMinimum,
          true,
          'fábrica(s)'
        ),
      }
    : unavailableMetric(
        'sovereign_chip_facilities',
        'Fábricas soberanas de chips concluídas',
        VICTORY_RULES.sovereignChipFacilitiesMinimum,
        'industrialProjects não está disponível; não é possível confirmar uma fábrica soberana concluída.',
        null,
        'fábrica(s)'
      );

  const chokepoints = state.tradeState?.chokepoints;
  const definedChokepointIds = Object.keys(INITIAL_CHOKEPOINTS);
  const availableChokepoints = definedChokepointIds
    .map(id => chokepoints?.[id as keyof typeof chokepoints])
    .filter((chokepoint): chokepoint is ChokepointState => Boolean(chokepoint));
  const missingChokepoints = definedChokepointIds.length - availableChokepoints.length;
  const secureChokepoints = availableChokepoints.filter(chokepoint =>
    chokepoint.status === 'open' && finiteNumber(chokepoint.transitSecurity) >= VICTORY_RULES.fullChokepointSecurityMinimum
  ).length;
  const allChokepointsSecure = missingChokepoints === 0 && secureChokepoints === definedChokepointIds.length;
  const chokepointNote = missingChokepoints > 0
    ? `${missingChokepoints} estreito(s) ainda não está(ão) presente(s) no estado da partida.`
    : 'Todos os estreitos catalogados estão sendo avaliados por status e segurança de trânsito.';

  const chokepointMetric: MetricEvaluation = availableChokepoints.length > 0
    ? {
        metric: makeMetric(
          'full_chokepoint_security',
          'Segurança plena dos estreitos marítimos',
          secureChokepoints,
          definedChokepointIds.length,
          allChokepointsSecure,
          missingChokepoints === 0,
          'estreitos seguros',
          chokepointNote
        ),
        limitation: missingChokepoints > 0 ? chokepointNote : undefined,
      }
    : unavailableMetric(
        'full_chokepoint_security',
        'Segurança plena dos estreitos marítimos',
        definedChokepointIds.length,
        'tradeState.chokepoints não está disponível; não é possível verificar a segurança dos estreitos.',
        0,
        'estreitos seguros'
      );

  return toCondition('chips_and_straits', 'Autonomia tecnológica e segurança marítima', [chipMetric, chokepointMetric]);
}

function getAgricultureExportSurplus(profile: CountryResourceProfile): number {
  const production = finiteNumber(profile.production, Number.NaN);
  const consumption = finiteNumber(profile.consumption, Number.NaN);
  if (Number.isFinite(production) && Number.isFinite(consumption)) {
    return production - consumption;
  }

  return finiteNumber(profile.exportSurplus);
}

function getFoodCondition(state: GameState, player: Country): ConditionEvaluation {
  const playerProfile = player.resourceProfiles?.agriculture;
  const profileCountries = Object.values(state.countries || {}).filter(country => Boolean(country.resourceProfiles?.agriculture));
  const stockpileMetric: MetricEvaluation = playerProfile
    ? {
        metric: makeMetric(
          'food_reserve',
          'Reserva estratégica de alimentos',
          finiteNumber(playerProfile.stockpile),
          VICTORY_RULES.foodReserveMinimum,
          finiteNumber(playerProfile.stockpile) > VICTORY_RULES.foodReserveMinimum,
          true,
          'unidades'
        ),
      }
    : unavailableMetric(
        'food_reserve',
        'Reserva estratégica de alimentos',
        VICTORY_RULES.foodReserveMinimum,
        'resourceProfiles.agriculture não está disponível para o país do jogador.',
        null,
        'unidades'
      );

  if (!playerProfile) {
    const exportMetric = unavailableMetric(
      'food_export_leadership',
      'Liderança mundial nas exportações de alimentos',
      true,
      'Sem perfil agrícola do jogador, não é possível calcular a liderança exportadora.'
    );
    return toCondition('climate_food_security', 'Soberania alimentar e liderança exportadora', [stockpileMetric, exportMetric]);
  }

  if (profileCountries.length < 2) {
    const exportMetric = unavailableMetric(
      'food_export_leadership',
      'Liderança mundial nas exportações de alimentos',
      true,
      'Há dados agrícolas de menos de dois países; liderança mundial não pode ser comprovada.'
    );
    return toCondition('climate_food_security', 'Soberania alimentar e liderança exportadora', [stockpileMetric, exportMetric]);
  }

  const playerExportSurplus = getAgricultureExportSurplus(playerProfile);
  const otherExports = profileCountries
    .filter(country => country.id !== player.id && country.resourceProfiles?.agriculture)
    .map(country => getAgricultureExportSurplus(country.resourceProfiles!.agriculture));
  const largestOtherExport = Math.max(...otherExports, 0);
  const isExportLeader = playerExportSurplus > 0 && playerExportSurplus > largestOtherExport;

  return toCondition('climate_food_security', 'Soberania alimentar e liderança exportadora', [
    stockpileMetric,
    {
      metric: makeMetric(
        'food_export_leadership',
        'Liderança mundial nas exportações de alimentos',
        playerExportSurplus,
        largestOtherExport,
        isExportLeader,
        true,
        'unidades/mês de excedente',
        'Calculado como produção agrícola menos consumo; acordos comerciais ativos não alteram este excedente estrutural.'
      ),
      limitation: 'Calculado como produção agrícola menos consumo; acordos comerciais ativos não alteram este excedente estrutural.',
    },
  ]);
}

function getDebtCondition(player: Country): ConditionEvaluation {
  const debtToGdp = finiteNumber(player.debtToGdp);
  const rating = player.creditRating;
  const stability = finiteNumber(player.stability);

  return toCondition('debt_stabilization', 'Estabilização fiscal e institucional', [
    {
      metric: makeMetric(
        'debt_to_gdp',
        'Dívida pública relativa ao PIB',
        debtToGdp,
        VICTORY_RULES.debtToGdpMaximum,
        debtToGdp < VICTORY_RULES.debtToGdpMaximum,
        true,
        '%'
      ),
    },
    {
      metric: makeMetric(
        'credit_rating',
        'Rating soberano',
        rating,
        'AAA ou AA',
        CREDIT_RATING_VICTORY_SET.has(rating),
        true
      ),
    },
    {
      metric: makeMetric(
        'fiscal_stability',
        'Estabilidade nacional',
        stability,
        VICTORY_RULES.debtSpiralStabilityMinimum,
        stability > VICTORY_RULES.debtSpiralStabilityMinimum,
        true,
        '%'
      ),
    },
  ]);
}

function getSpecialCondition(
  state: GameState,
  scenario: Scenario | undefined,
  player: Country
): ConditionEvaluation | undefined {
  if (!scenario?.specialVictoryCondition) return undefined;

  switch (scenario.id) {
    case 'SCENARIO_COLD_WAR_2':
      return getColdWarCondition(state, player);
    case 'SCENARIO_CHIPS_AND_STRAITS':
      return getChipSecurityCondition(state, player);
    case 'SCENARIO_GREAT_CLIMATE_SHOCK':
      return getFoodCondition(state, player);
    case 'SCENARIO_DEBT_SPIRAL':
      return getDebtCondition(player);
    default:
      return {
        ...toCondition('unsupported_special_condition', 'Condição especial não reconhecida', [
          unavailableMetric(
            'unsupported_special_condition',
            'Condição especial reconhecida pelo motor',
            true,
            `O cenário ${scenario.id} possui uma condição especial sem regra implementada.`
          ),
        ]),
      };
  }
}

function getDefeatReason(player: Country): string | null {
  if (finiteNumber(player.stability) <= 5) {
    return `COLAPSO ESTATAL & ANARQUIA TOTAL: A estabilidade despencou para patamares irrecuperáveis (${formatNumber(player.stability)}%). O Estado nacional desintegrou-se completamente!`;
  }

  if (player.creditRating === 'D' || (finiteNumber(player.debtToGdp) > 280 && finiteNumber(player.treasury) <= 0)) {
    return 'DEFAULT SOBERANO & FALÊNCIA NACIONAL: A dívida pública atingiu patamar impagável e o país entrou em moratória internacional catastrófica.';
  }

  return null;
}

function getVictoryReason(scenario: Scenario | undefined, special: VictoryConditionProgress | undefined): string {
  if (!scenario?.specialVictoryCondition || !special) {
    return 'ERA DE OURO & HEGEMONIA GLOBAL: O país superou seu alvo de crescimento escalado e consolidou estabilidade e apoio popular sustentáveis.';
  }

  switch (scenario.id) {
    case 'SCENARIO_COLD_WAR_2':
      return 'HEGEMONIA BIPOLAR: Sua influência e sua aliança agora dominam o equilíbrio militar mundial.';
    case 'SCENARIO_CHIPS_AND_STRAITS':
      return 'SOBERANIA TECNOLÓGICA: Fábricas nacionais de chips e segurança plena dos estreitos restauraram a autonomia estratégica.';
    case 'SCENARIO_GREAT_CLIMATE_SHOCK':
      return 'CELEIRO DO MUNDO: Reservas alimentares soberanas e liderança exportadora superaram a crise climática.';
    case 'SCENARIO_DEBT_SPIRAL':
      return 'REESTRUTURAÇÃO FISCAL: A dívida foi domada sem sacrificar o rating soberano nem a estabilidade nacional.';
    default:
      return `VITÓRIA DE CENÁRIO: A condição especial de ${scenario.name} foi cumprida.`;
  }
}

function getProgressPercent(current: number, target: number): number {
  if (target <= 0) return 100;
  return clamp(Math.round((current / target) * 100), 0, 100);
}

/**
 * Evaluates the player's current outcome without mutating the supplied state.
 * Scenario objectives intentionally use scenario IDs instead of parsing their
 * display text, so copy changes do not silently change game rules.
 */
export function evaluateVictory(state: GameState): VictoryEvaluation {
  const player = getPlayer(state);
  if (!player) {
    const emptyCondition: VictoryConditionProgress = {
      id: 'invalid_state',
      label: 'Estado de jogo válido',
      met: false,
      available: false,
      completed: 0,
      total: 1,
      metrics: [makeMetric('player_country', 'País do jogador', null, true, false, false, undefined, 'playerCountryId não aponta para um país carregado.')],
    };
    const progress: VictoryProgress = {
      scenarioId: state.selectedScenarioId,
      scenarioName: 'Cenário indisponível',
      turnCount: finiteNumber(state.turnCount),
      startingGdp: 0,
      currentGdp: 0,
      gdpTarget: 0,
      gdpProgressPercent: 0,
      currentGdpGrowth: 0,
      referenceGdpGrowth: 0,
      general: emptyCondition,
    };
    return {
      gameOver: true,
      victory: false,
      reason: 'FIM DE JOGO: O país do jogador não está disponível no estado atual.',
      progress,
      diagnostics: {
        scenarioResolved: false,
        specialConditionId: null,
        allRequiredMetricsAvailable: false,
        limitations: ['playerCountryId não aponta para um país carregado.'],
      },
    };
  }

  const scenario = getScenario(state);
  const startingGdpInfo = getStartingGdp(state, player);
  const referenceGdpGrowth = getReferenceGdpGrowth(state, player, startingGdpInfo.value);
  const generalEvaluation = getGeneralCondition(state, player, startingGdpInfo.value, referenceGdpGrowth);
  const specialEvaluation = getSpecialCondition(state, scenario, player);
  const limitations = [
    `PIB inicial obtido de ${startingGdpInfo.source}.`,
    ...(generalEvaluation.limitations || []),
    ...(specialEvaluation?.limitations || []),
  ];

  const defeatReason = getDefeatReason(player);
  const specialMet = specialEvaluation?.condition.met ?? false;
  // Special scenarios define their own victory objective. They still require
  // a minimum mandate length, which prevents an already-strong starting state
  // from ending the game before the player has made a decision.
  const victory = !defeatReason && (
    specialEvaluation
      ? state.turnCount >= VICTORY_RULES.minimumTurns && specialMet
      : generalEvaluation.condition.met
  );
  const gameOver = Boolean(defeatReason) || victory;
  const reason = defeatReason || (victory
    ? getVictoryReason(scenario, specialEvaluation?.condition)
    : specialEvaluation
      ? `Vitória pendente: ${specialEvaluation.condition.completed}/${specialEvaluation.condition.total} objetivos especiais concluídos.`
      : `Vitória pendente: ${generalEvaluation.condition.completed}/${generalEvaluation.condition.total} objetivos gerais concluídos.`);

  const progress: VictoryProgress = {
    scenarioId: scenario?.id || state.selectedScenarioId,
    scenarioName: scenario?.name || 'Cenário desconhecido',
    turnCount: finiteNumber(state.turnCount),
    startingGdp: startingGdpInfo.value,
    currentGdp: finiteNumber(player.gdp),
    gdpTarget: startingGdpInfo.value * (1 + clamp(
      VICTORY_RULES.minimumGdpIncrease + Math.max(0, referenceGdpGrowth) * VICTORY_RULES.growthTargetScale,
      VICTORY_RULES.minimumGdpIncrease,
      VICTORY_RULES.maximumGdpIncrease
    )),
    gdpProgressPercent: getProgressPercent(
      finiteNumber(player.gdp),
      startingGdpInfo.value * (1 + clamp(
        VICTORY_RULES.minimumGdpIncrease + Math.max(0, referenceGdpGrowth) * VICTORY_RULES.growthTargetScale,
        VICTORY_RULES.minimumGdpIncrease,
        VICTORY_RULES.maximumGdpIncrease
      ))
    ),
    currentGdpGrowth: finiteNumber(player.gdpGrowth),
    referenceGdpGrowth,
    general: generalEvaluation.condition,
    ...(specialEvaluation ? { special: specialEvaluation.condition } : {}),
  };

  const specialMetricsAvailable = specialEvaluation?.condition.available ?? true;
  return {
    gameOver,
    victory,
    reason,
    progress,
    diagnostics: {
      scenarioResolved: Boolean(scenario),
      specialConditionId: specialEvaluation?.condition.id || null,
      allRequiredMetricsAvailable: specialMetricsAvailable && generalEvaluation.condition.available,
      limitations: Array.from(new Set(limitations)),
    },
  };
}

// Explicit aliases keep the engine easy to discover for callers using either
// “victory” or “outcome” terminology without introducing another implementation.
export const evaluateVictoryConditions = evaluateVictory;
export const evaluateGameOutcome = evaluateVictory;
