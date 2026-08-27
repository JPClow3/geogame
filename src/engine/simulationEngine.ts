import { GameState, TurnDebrief, TurnHistoryPoint, BattleReport } from '../types/game';
import { processCountryEconomy } from './economyEngine';
import { processCountryPolitics } from './politicsEngine';
import { calculateAlliancePerks, initializeBilateralRelations, processDiplomaticDrift, processUNResolutionsTurn } from './diplomacyEngine';
import { calculateMilitaryPowerScore, processMilitaryProcurementTurn } from './militaryEngine';
import { simulateGlobalTradeTurn } from './tradeEngine';
import { processAITurn } from './aiEngine';
import { processActiveConflicts } from './conflictEngine';
import { enqueueEventSuccessor, selectNextEvent } from './eventEngine';
import { evaluateVictory } from './victoryEngine';
import { detectGameAlerts } from './alertEngine';
import { BilateralTradeDeal, CommodityId, CountryResourceProfile, TradeState } from '../types/trade';
import { DiplomaticLogEntry } from '../types/diplomacy';
import { NewsFeedItem } from '../types/events';
import { Country } from '../types/country';


const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const GLOBAL_TRADE_COMMODITIES: CommodityId[] = [
  'oil', 'gas', 'rareEarths', 'criticalMinerals', 'techChips',
  'agriculture', 'uranium', 'heavyMachinery', 'pharmaceuticals', 'greenTech', 'fertilizers',
];

const EVENT_SUCCESSORS: Record<string, string> = {
  EVT_TAIWAN_STRAIT_BLOCKADE: 'EVT_SPACE_SATELLITE_ASAT_CRISIS',
  EVT_SPACE_SATELLITE_ASAT_CRISIS: 'EVT_QUANTUM_COMPUTING_ENCRYPTION_BREACH',
  EVT_GLOBAL_ENERGY_CRUNCH: 'EVT_GLOBAL_FERTILIZER_CHOKE',
  EVT_GLOBAL_FERTILIZER_CHOKE: 'EVT_GRAIN_EXPORT_EMBARGO',
  EVT_STRAIT_OF_HORMUZ_MINING: 'EVT_GLOBAL_ENERGY_CRUNCH',
  EVT_SUBSEA_INTERNET_CABLE_SABOTAGE: 'EVT_MAJOR_CYBERATTACK_GRID',
  EVT_MAJOR_CYBERATTACK_GRID: 'EVT_MASSIVE_DIPLOMATIC_CABLES_LEAK',
  EVT_GLOBAL_BANKING_PANIC: 'EVT_CURRENCY_SPECULATIVE_ATTACK',
  EVT_CURRENCY_SPECULATIVE_ATTACK: 'EVT_SOVEREIGN_DEBT_DEFAULT_CONTAGION',
  EVT_SOVEREIGN_DEBT_DEFAULT_CONTAGION: 'EVT_HYPERINFLATION_SPIRAL_ALARM',
  EVT_GLOBAL_PANDEMIC_OUTBREAK: 'EVT_MASS_CLIMATE_MIGRATION_WAVE',
  EVT_COVERT_URANIUM_ENRICHMENT_SCANDAL: 'EVT_HYPERSONIC_MISSILE_DEPLOYMENT',
  EVT_HYPERSONIC_MISSILE_DEPLOYMENT: 'EVT_TACTICAL_NUKE_ACCIDENT_SCARE',
  EVT_LITHIUM_TRIANGLE_NATIONALIZATION: 'EVT_RARE_EARTH_MINING_DISCOVERY',
  EVT_TRANSBOUNDARY_DAM_WATER_WAR: 'EVT_CONTINENTAL_MEGA_HEATWAVE',
  EVT_DOMESTIC_TERRORISM_ATTACK: 'EVT_EXTREMIST_INSURGENCY_CELLS',
  EVT_AGI_SUPERINTELLIGENCE_BREAKTHROUGH: 'EVT_NEURAL_INTERFACE_SECURITY_LEAK',
  EVT_RED_SEA_HOUTHI_ATTACKS: 'EVT_MALACCA_STRAIT_PIRACY_CRISIS',
};

const LANDLOCKED_COUNTRY_IDS = [
  'AFG', 'AUT', 'BOL', 'BWA', 'BFA', 'CAF', 'TCD', 'CZE', 'ETH', 'HUN',
  'KAZ', 'LAO', 'LUX', 'MWI', 'MLI', 'MNG', 'NER', 'PRY', 'RWA', 'SRB',
  'SVK', 'SSD', 'CHE', 'UGA', 'UZB', 'ZMB', 'ZWE',
];

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function applyDifficultyModifiers(country: Country, difficulty: GameState['difficulty']): Country {
  const updated = { ...country };
  if (difficulty === 'Realista') {
    updated.inflation = +(updated.inflation + 0.1).toFixed(2);
  } else if (difficulty === 'Crise Global') {
    updated.inflation = +(updated.inflation + 0.25).toFixed(2);
    updated.gdpGrowth = +(updated.gdpGrowth - 0.2).toFixed(2);
  }
  return updated;
}

function warPairKey(firstId: string, secondId: string): string {
  return [firstId, secondId].sort().join('::');
}

function collectWarPairs(countries: Record<string, Country>): Set<string> {
  const pairs = new Set<string>();
  for (const country of Object.values(countries)) {
    for (const enemyId of country.atWarWith || []) {
      if (countries[enemyId]?.atWarWith?.includes(country.id)) {
        pairs.add(warPairKey(country.id, enemyId));
      }
    }
  }
  return pairs;
}

function normalizeWarState(countries: Record<string, Country>): Record<string, Country> {
  const normalized = clone(countries);
  for (const country of Object.values(normalized)) {
    country.atWarWith = (country.atWarWith || []).filter(enemyId =>
      Boolean(normalized[enemyId]) && (normalized[enemyId].atWarWith || []).includes(country.id)
    );
  }
  return normalized;
}

function hasActiveDeal(
  tradeState: TradeState,
  importerId: string,
  exporterId: string,
  commodityId: CommodityId,
): boolean {
  return Object.values(tradeState.activeBilateralDeals || {}).some(deal =>
    deal.status === 'active' &&
    deal.importerId === importerId &&
    deal.exporterId === exporterId &&
    deal.commodityId === commodityId
  );
}

function getExportSurplus(profile: CountryResourceProfile): number {
  return Math.max(0, profile.exportSurplus ?? profile.production - profile.consumption);
}

/**
 * Give AI countries a small, stateful trade policy pass before the market
 * clears. This creates actual bilateral contracts instead of only changing a
 * preference flag, so the existing trade engine can deliver the consequences.
 */
function processAITradeStrategy(
  countries: Record<string, Country>,
  relations: Record<string, Record<string, number>>,
  tradeState: TradeState,
  playerCountryId: string,
  turnNumber: number,
): { updatedCountries: Record<string, Country>; updatedTradeState: TradeState; alerts: string[] } {
  const updatedCountries = clone(countries);
  const updatedTradeState = clone(tradeState);
  const alerts: string[] = [];
  updatedTradeState.activeBilateralDeals = updatedTradeState.activeBilateralDeals || {};

  for (const importer of Object.values(updatedCountries).sort((a, b) => a.id.localeCompare(b.id))) {
    if (importer.id === playerCountryId || !importer.resourceProfiles) continue;

    const profiles = importer.resourceProfiles;
    if (!profiles) continue;
    const importNeed = GLOBAL_TRADE_COMMODITIES
      .map(commodityId => {
        const profile = profiles[commodityId];
        return profile ? { commodityId, profile } : null;
      })
      .filter((entry): entry is { commodityId: CommodityId; profile: CountryResourceProfile } =>
        entry !== null &&
        entry.profile.importDependency >= 55 &&
        entry.profile.stockpile < entry.profile.maxStockpile * 0.65
      )
      .sort((a, b) => b.profile.importDependency - a.profile.importDependency)[0];

    if (!importNeed) continue;

    const exporterCandidates = Object.values(updatedCountries)
      .filter(exporter => exporter.id !== importer.id && exporter.resourceProfiles?.[importNeed.commodityId])
      .map(exporter => ({
        exporter,
        profile: exporter.resourceProfiles![importNeed.commodityId],
        relation: relations[importer.id]?.[exporter.id] ?? relations[exporter.id]?.[importer.id] ?? 0,
      }))
      .filter(candidate => candidate.relation >= -15 && getExportSurplus(candidate.profile) > 0)
      .sort((a, b) => getExportSurplus(b.profile) - getExportSurplus(a.profile) || a.exporter.id.localeCompare(b.exporter.id));

    const exporterCandidate = exporterCandidates.find(candidate =>
      !candidate.exporter.targetedEmbargoes?.some(embargo =>
        embargo.targetCountryId === importer.id && embargo.commodityId === importNeed.commodityId
      ) && !hasActiveDeal(updatedTradeState, importer.id, candidate.exporter.id, importNeed.commodityId)
    );
    if (!exporterCandidate) continue;

    const amount = Math.max(1, Math.min(
      Math.floor(importNeed.profile.maxStockpile - importNeed.profile.stockpile),
      Math.floor(getExportSurplus(exporterCandidate.profile) * 0.25),
      Math.floor(importNeed.profile.consumption * 0.2),
    ));
    const marketPrice = updatedTradeState.commodityMarkets[importNeed.commodityId]?.currentPrice ?? 1;
    const dealId = `ai_trade_${turnNumber}_${importer.id}_${exporterCandidate.exporter.id}_${importNeed.commodityId}`;
    const deal: BilateralTradeDeal = {
      id: dealId,
      exporterId: exporterCandidate.exporter.id,
      importerId: importer.id,
      commodityId: importNeed.commodityId,
      monthlyAmount: amount,
      agreedPricePerUnit: marketPrice,
      currency: importer.tradeCurrencyPreference || ((importer.alliances || []).includes('BRICS') ? 'LOCAL_BRICS' : 'USD'),
      durationMonths: 12,
      remainingMonths: 12,
      isAutoRenew: true,
      status: 'active',
    };
    updatedTradeState.activeBilateralDeals[dealId] = deal;
    importer.activeTradeDeals = Array.from(new Set([...(importer.activeTradeDeals || []), dealId]));
    exporterCandidate.exporter.activeTradeDeals = Array.from(new Set([...(exporterCandidate.exporter.activeTradeDeals || []), dealId]));
    alerts.push(`${importer.name} diversifica importações de ${importNeed.commodityId} com um acordo de ${amount} unidades/mês com ${exporterCandidate.exporter.name}.`);
  }

  return { updatedCountries, updatedTradeState, alerts };
}

export function advanceGameTurn(state: GameState): GameState {
  // 1. Avançar Data
  let nextMonth = state.gameDate.month + 1;
  let nextYear = state.gameDate.year;
  if (nextMonth > 12) {
    nextMonth = 1;
    nextYear += 1;
  }
  const nextTurnCount = state.turnCount + 1;
  const dateLabel = `${MONTH_NAMES[nextMonth - 1]} ${nextYear}`;

  const keyEvents: string[] = [];
  const diplomaticUpdates: string[] = [];
  const recentBattles: BattleReport[] = [];
  const newNewsFeed: NewsFeedItem[] = [...(state.newsFeed || [])];
  const currentDiplomaticLog: DiplomaticLogEntry[] = [...(state.diplomaticLog || [])];
  const initialBilateral = state.bilateralRelations || initializeBilateralRelations(state.countries, state.relations);

  // 2. Processar Economia do Jogador
  const playerCountry = state.countries[state.playerCountryId];
  if (!playerCountry) return state;

  // Benefícios estruturais de Alianças e Blocos Econômicos para o jogador
  const playerAlliancePerks = calculateAlliancePerks(playerCountry, state.alliances || {});
  if (playerAlliancePerks.gdpGrowthBonus > 0) {
    playerCountry.gdpGrowth = +(playerCountry.gdpGrowth + playerAlliancePerks.gdpGrowthBonus).toFixed(2);
  }
  if (playerAlliancePerks.readinessBonus > 0) {
    playerCountry.armedForces.readiness = Math.min(100, playerCountry.armedForces.readiness + playerAlliancePerks.readinessBonus);
  }

  const ecoResult = processCountryEconomy(playerCountry);
  let updatedPlayer = ecoResult.updatedCountry;

  // Modificador de Dificuldade na Economia
  updatedPlayer = applyDifficultyModifiers(updatedPlayer, state.difficulty);

  // 3. Processar Política do Jogador
  const polResult = processCountryPolitics(updatedPlayer, true);
  updatedPlayer = polResult.updatedCountry;

  if (polResult.electionEvent) {
    keyEvents.push(polResult.electionEvent.message);
    newNewsFeed.unshift({
      id: `news_elec_${nextTurnCount}`,
      month: nextMonth,
      year: nextYear,
      headline: polResult.electionEvent.message,
      countryId: playerCountry.id,
      category: 'Urgente',
      importance: 'Crítica',
    });
  }

  if (polResult.regimeChangeEvent) {
    keyEvents.push(polResult.regimeChangeEvent.message);
    newNewsFeed.unshift({
      id: `news_regime_${nextTurnCount}`,
      month: nextMonth,
      year: nextYear,
      headline: polResult.regimeChangeEvent.message,
      countryId: playerCountry.id,
      category: 'Urgente',
      importance: 'Crítica',
    });
  }

  if (polResult.warning) {
    keyEvents.push(polResult.warning);
  }

  let electionDefeatReason: string | null = null;
  if (polResult.electionEvent && !polResult.electionEvent.reElected && playerCountry.regimeType === 'Democracia') {
    electionDefeatReason = `Seu governo foi derrotado nas urnas devido à baixa aprovação popular (${updatedPlayer.approvalRating}%). Fim do mandato presidencial.`;
  }

  // 4. Processar Economia e decisões autônomas da IA
  let updatedCountries: Record<string, Country> = {
    ...state.countries,
    [state.playerCountryId]: updatedPlayer,
  };

  for (const [id, c] of Object.entries(updatedCountries)) {
    if (id === state.playerCountryId) continue;
    const aiAlliancePerks = calculateAlliancePerks(c, state.alliances || {});
    if (aiAlliancePerks.gdpGrowthBonus > 0) {
      c.gdpGrowth = +(c.gdpGrowth + aiAlliancePerks.gdpGrowthBonus).toFixed(2);
    }
    if (aiAlliancePerks.readinessBonus > 0) {
      c.armedForces.readiness = Math.min(100, c.armedForces.readiness + aiAlliancePerks.readinessBonus);
    }
    const aiEco = processCountryEconomy(c);
    updatedCountries[id] = applyDifficultyModifiers(aiEco.updatedCountry, state.difficulty);
  }

  const aiResult = processAITurn({
    countries: updatedCountries,
    relations: state.relations,
    bilateralRelations: initialBilateral,
    alliances: state.alliances,
    policies: state.policies,
    playerCountryId: state.playerCountryId,
    turnCount: nextTurnCount,
  });
  updatedCountries = aiResult.updatedCountries;
  updatedPlayer = updatedCountries[state.playerCountryId];

  const aiHighImpactActions = new Set([
    'DECLARE_WAR', 'OFFER_PEACE', 'SANCTION', 'LIFT_SANCTION', 'DEFENSE_PACT',
    'NON_AGGRESSION', 'SIGN_FTA', 'ADOPT_POLICY', 'PROCURE_MILITARY_UNIT',
    'REGIME_CHANGE',
  ]);
  for (const action of aiResult.actionLog) {
    if (!action.success || !aiHighImpactActions.has(action.action)) continue;
    keyEvents.push(`IA: ${action.message}`);
    const category: NewsFeedItem['category'] = action.action === 'DECLARE_WAR' || action.action === 'OFFER_PEACE'
      ? 'Guerra'
      : action.action === 'SANCTION' || action.action === 'DEFENSE_PACT' || action.action === 'NON_AGGRESSION'
        ? 'Diplomacia'
        : action.action === 'ADOPT_POLICY' || action.action === 'PROCURE_MILITARY_UNIT'
          ? 'Economia'
          : 'Diplomacia';
    newNewsFeed.unshift({
      id: `news_ai_${nextTurnCount}_${action.actorId}_${action.action}`,
      month: nextMonth,
      year: nextYear,
      headline: action.newsHeadline || action.message,
      countryId: action.actorId,
      category,
      importance: action.action === 'DECLARE_WAR' ? 'Crítica' : 'Alta',
    });
  }
  for (const aiNews of aiResult.news) {
    keyEvents.push(`IA: ${aiNews}`);
    newNewsFeed.unshift({
      id: `news_ai_event_${nextTurnCount}_${newNewsFeed.length}`,
      month: nextMonth,
      year: nextYear,
      headline: aiNews,
      category: 'Urgente',
      importance: 'Alta',
    });
  }

  // 5. Estratégia comercial autônoma e Comércio Global, Recursos Estratégicos & Estreitos Marítimos
  const aiTrade = processAITradeStrategy(
    updatedCountries,
    aiResult.updatedRelations,
    state.tradeState,
    state.playerCountryId,
    nextTurnCount,
  );
  updatedCountries = aiTrade.updatedCountries;
  for (const alert of aiTrade.alerts) {
    keyEvents.push(`COMÉRCIO IA: ${alert}`);
    newNewsFeed.unshift({
      id: `news_ai_trade_${nextTurnCount}_${newNewsFeed.length}`,
      month: nextMonth,
      year: nextYear,
      headline: alert,
      category: 'Economia',
      importance: 'Alta',
    });
  }

  const tradeResult = simulateGlobalTradeTurn({
    ...state,
    countries: updatedCountries,
    relations: aiResult.updatedRelations,
    alliances: aiResult.updatedAlliances,
    tradeState: aiTrade.updatedTradeState,
  });
  updatedCountries = tradeResult.updatedCountries;
  updatedPlayer = updatedCountries[state.playerCountryId];

  if (tradeResult.tradeAlerts.length > 0) {
    keyEvents.push(...tradeResult.tradeAlerts);
    for (const alert of tradeResult.tradeAlerts) {
      newNewsFeed.unshift({
        id: `news_trade_${nextTurnCount}_${Math.random()}`,
        month: nextMonth,
        year: nextYear,
        headline: alert,
        countryId: updatedPlayer.id,
        category: 'Economia',
        importance: 'Alta',
      });
    }
  }

  if (tradeResult.chokepointEvents.length > 0) {
    keyEvents.push(...tradeResult.chokepointEvents);
    for (const cpEvt of tradeResult.chokepointEvents) {
      newNewsFeed.unshift({
        id: `news_cp_${nextTurnCount}_${Math.random()}`,
        month: nextMonth,
        year: nextYear,
        headline: cpEvt,
        category: 'Urgente',
        importance: 'Crítica',
      });
    }
  }

  // 5.5. Processar Contratos Militares em Andamento (Temporizadores de Construção)
  const procurementDeliveries: string[] = [];
  for (const [cId, country] of Object.entries(updatedCountries)) {
    if (country.militaryProcurementQueue && country.militaryProcurementQueue.length > 0) {
      const procResult = processMilitaryProcurementTurn(country);
      updatedCountries[cId] = procResult.updatedCountry;
      if (cId === state.playerCountryId) {
        updatedPlayer = procResult.updatedCountry;
        procurementDeliveries.push(...procResult.completedDeliveries);
        for (const delivery of procResult.completedDeliveries) {
          keyEvents.push(delivery);
          newNewsFeed.unshift({
            id: `news_proc_${nextTurnCount}_${Math.random()}`,
            month: nextMonth,
            year: nextYear,
            headline: delivery,
            countryId: cId,
            category: 'Economia',
            importance: 'Alta',
          });
        }
      } else if (procResult.completedDeliveries.length > 0) {
        for (const delivery of procResult.completedDeliveries) {
          newNewsFeed.unshift({
            id: `news_proc_ai_${nextTurnCount}_${Math.random()}`,
            month: nextMonth,
            year: nextYear,
            headline: delivery,
            countryId: cId,
            category: 'Global',
            importance: 'Normal',
          });
        }
      }
    }
  }

  // 6. Processar todos os fronts ativos & Relatórios de Batalha
  const territoryLedger: Record<string, number> = Object.fromEntries(
    Object.keys(updatedCountries).map(id => [id, state.territoryControl?.[id] ?? 100])
  );
  const warPairsBeforeConflict = collectWarPairs(updatedCountries);
  const conflictResult = processActiveConflicts({
    countries: updatedCountries,
    dateLabel,
    turnNumber: nextTurnCount,
    territoryLedger,
  });
  updatedCountries = normalizeWarState(conflictResult.updatedCountries);
  updatedPlayer = updatedCountries[state.playerCountryId];
  const relationsAfterConflict = clone(aiResult.updatedRelations);
  for (const pairKey of warPairsBeforeConflict) {
    const [firstId, secondId] = pairKey.split('::');
    const stillAtWar = updatedCountries[firstId]?.atWarWith?.includes(secondId) &&
      updatedCountries[secondId]?.atWarWith?.includes(firstId);
    if (!stillAtWar) {
      if (!relationsAfterConflict[firstId]) relationsAfterConflict[firstId] = {};
      if (!relationsAfterConflict[secondId]) relationsAfterConflict[secondId] = {};
      relationsAfterConflict[firstId][secondId] = -20;
      relationsAfterConflict[secondId][firstId] = -20;
    }
  }
  recentBattles.push(...conflictResult.battleReports);
  diplomaticUpdates.push(...conflictResult.diplomaticUpdates);

  for (const battle of conflictResult.battleReports) {
    const attacker = updatedCountries[battle.attackerId];
    const defender = updatedCountries[battle.defenderId];
    keyEvents.push(`Combate no Front entre ${attacker?.name || battle.attackerId} e ${defender?.name || battle.defenderId}: ${battle.report}`);
    newNewsFeed.unshift({
      id: battle.id,
      month: nextMonth,
      year: nextYear,
      headline: battle.report,
      countryId: battle.attackerId === state.playerCountryId || battle.defenderId === state.playerCountryId
        ? state.playerCountryId
        : battle.attackerId,
      category: 'Guerra',
      importance: 'Crítica',
    });
  }
  for (const settlement of conflictResult.diplomaticUpdates) {
    keyEvents.push(settlement);
    newNewsFeed.unshift({
      id: `news_settlement_${nextTurnCount}_${newNewsFeed.length}`,
      month: nextMonth,
      year: nextYear,
      headline: settlement,
      category: 'Diplomacia',
      importance: 'Alta',
    });
  }

  const warStartTurns: Record<string, number> = { ...(state.warStartTurns || {}) };
  const activeWarPairs = collectWarPairs(updatedCountries);
  for (const pairKey of activeWarPairs) {
    if (warStartTurns[pairKey] === undefined) warStartTurns[pairKey] = nextTurnCount;
  }
  for (const pairKey of Object.keys(warStartTurns)) {
    if (!activeWarPairs.has(pairKey)) delete warStartTurns[pairKey];
  }
  const activeBattleReport = recentBattles.find(report =>
    report.attackerId === state.playerCountryId || report.defenderId === state.playerCountryId
  ) || recentBattles[recentBattles.length - 1] || null;

  // 7. Processar Resoluções da ONU (com votação autônoma de membros e veto P5)
  const warPairsBeforeUN = collectWarPairs(updatedCountries);
  const unResult = processUNResolutionsTurn(
    state.unResolutions || [],
    updatedCountries,
    nextTurnCount,
    aiResult.updatedRelations,
    state.playerCountryId
  );
  updatedCountries = normalizeWarState(unResult.updatedCountries);
  updatedPlayer = updatedCountries[state.playerCountryId];
  const warsAfterUN = collectWarPairs(updatedCountries);
  for (const pairKey of warPairsBeforeUN) {
    if (warsAfterUN.has(pairKey)) continue;
    const [firstId, secondId] = pairKey.split('::');
    if (!relationsAfterConflict[firstId]) relationsAfterConflict[firstId] = {};
    if (!relationsAfterConflict[secondId]) relationsAfterConflict[secondId] = {};
    relationsAfterConflict[firstId][secondId] = -20;
    relationsAfterConflict[secondId][firstId] = -20;
  }
  for (const pairKey of Object.keys(warStartTurns)) {
    if (!warsAfterUN.has(pairKey)) delete warStartTurns[pairKey];
  }

  if (unResult.resolutionAlerts.length > 0) {
    keyEvents.push(...unResult.resolutionAlerts);
    diplomaticUpdates.push(...unResult.resolutionAlerts);
    for (const unAlert of unResult.resolutionAlerts) {
      newNewsFeed.unshift({
        id: `news_un_${nextTurnCount}_${Math.random()}`,
        month: nextMonth,
        year: nextYear,
        headline: unAlert,
        category: 'Diplomacia',
        importance: 'Alta',
      });
      currentDiplomaticLog.unshift({
        id: `diplog_un_${nextTurnCount}_${Math.random()}`,
        date: dateLabel,
        actorId: 'UN_SECURITY_COUNCIL',
        action: 'UN_RESOLUTION_VOTE',
        details: unAlert,
        impact: 0,
      });
    }
  }

  // 8. Processar Deriva Diplomática Passiva & Relações Bilaterais
  const driftResult = processDiplomaticDrift(
    relationsAfterConflict,
    updatedCountries,
    aiResult.updatedAlliances,
    aiResult.updatedBilateralRelations
  );
  const updatedRelations = driftResult.updatedRelations;
  const updatedBilateralRelations = driftResult.updatedBilateralRelations;

  // 9. Selecionar ou Enfileirar Novo Evento Geopolítico
  let currentEvent = state.currentEvent;
  const activeEventsQueue = [...(state.activeEventsQueue || [])];
  const eventHistory = [...(state.eventHistory || [])];
  let surfacedEvent = false;
  const eventChance = state.difficulty === 'Crise Global' ? 0.70 : state.difficulty === 'Realista' ? 0.55 : 0.40;

  if (!currentEvent) {
    currentEvent = activeEventsQueue.shift() || null;
    surfacedEvent = Boolean(currentEvent);
  }
  if (!currentEvent && Math.random() < eventChance) {
    currentEvent = selectNextEvent({
      ...state,
      countries: updatedCountries,
      relations: updatedRelations,
      bilateralRelations: updatedBilateralRelations,
      currentEvent: null,
      activeEventsQueue,
    }, {
      recentEventIds: eventHistory,
      playerCountryId: state.playerCountryId,
      landlockedCountryIds: LANDLOCKED_COUNTRY_IDS,
    });
    surfacedEvent = Boolean(currentEvent);
  }
  if (currentEvent && surfacedEvent) {
    if (!eventHistory.includes(currentEvent.id)) eventHistory.push(currentEvent.id);
    const successorId = EVENT_SUCCESSORS[currentEvent.id];
    const nextQueue = enqueueEventSuccessor(
      activeEventsQueue,
      currentEvent,
      successorId && !eventHistory.includes(successorId) ? successorId : null,
    );
    activeEventsQueue.splice(0, activeEventsQueue.length, ...nextQueue);
    newNewsFeed.unshift({
      id: `news_evt_${nextTurnCount}`,
      month: nextMonth,
      year: nextYear,
      headline: `CRISE INTERNACIONAL: ${currentEvent.title}`,
      category: 'Urgente',
      importance: 'Alta',
    });
  }

  // 10. Gerar Notícias Globais de Fundo
  if (Math.random() < 0.7) {
    const globalHeadlines = [
      'Cúpula de líderes do G20 debate transição energética e regulação de inteligência artificial quântica.',
      'Mercados acionários globais registram volatilidade após flutuação nas taxas de juros de títulos soberanos.',
      'Avanços na fusão nuclear comercial atraem novos fundos soberanos de investimento.',
      'Agência Internacional de Energia publica relatório sobre aumento das reservas de lítio e cobalto.',
      'Conselho de Segurança da ONU realiza sessão de emergência para mediar disputas fronteiriças marítimas.',
      'Bancos Centrais debatem criação de protocolos de liquidação internacional com moedas digitais soberanas.',
      'Aumento nas tensões geopolíticas no Ártico impulsiona investimentos em quebra-gelos polares.',
    ];
    const pickedHeadline = globalHeadlines[Math.floor(Math.random() * globalHeadlines.length)];
    newNewsFeed.unshift({
      id: `news_bg_${nextTurnCount}`,
      month: nextMonth,
      year: nextYear,
      headline: pickedHeadline,
      category: 'Global',
      importance: 'Normal',
    });
  }

  if (newNewsFeed.length > 60) {
    newNewsFeed.length = 60;
  }
  if (eventHistory.length > 30) {
    eventHistory.splice(0, eventHistory.length - 30);
  }
  if (currentDiplomaticLog.length > 100) {
    currentDiplomaticLog.length = 100;
  }

  // 11. Registrar Ponto no Histórico para Gráficos
  const historyPoint: TurnHistoryPoint = {
    dateLabel,
    month: nextMonth,
    year: nextYear,
    gdp: updatedPlayer.gdp,
    treasury: updatedPlayer.treasury,
    publicDebt: updatedPlayer.publicDebt,
    inflation: updatedPlayer.inflation,
    stability: updatedPlayer.stability,
    approval: updatedPlayer.approvalRating,
    militaryPower: calculateMilitaryPowerScore(updatedPlayer),
  };

  const newHistory = [...(state.history || []), historyPoint];

  // 12. Compilar TurnDebrief
  const turnDebrief: TurnDebrief = {
    turnNumber: nextTurnCount,
    date: { month: nextMonth, year: nextYear },
    revenue: ecoResult.monthlyRevenue,
    expenses: ecoResult.monthlyExpenses + ecoResult.monthlyDebtInterest,
    netBalance: ecoResult.monthlyNetBalance + (tradeResult.monthlyTradeRevenue - tradeResult.monthlyTradeExpenses),
    tradeRevenue: tradeResult.monthlyTradeRevenue,
    tradeExpenses: tradeResult.monthlyTradeExpenses,
    tradeNetBalance: +(tradeResult.monthlyTradeRevenue - tradeResult.monthlyTradeExpenses).toFixed(2),
    gdpChange: ecoResult.gdpDeltaPercent,
    inflationChange: ecoResult.inflationDelta,
    stabilityChange: polResult.stabilityDelta,
    approvalChange: polResult.approvalDelta,
    keyEvents,
    diplomaticUpdates,
    procurementDeliveries,
    commodityAlerts: tradeResult.tradeAlerts,
    chokepointEvents: tradeResult.chokepointEvents,
    recentBattles,
  };

  // 13. Verificar Condições de Derrota / Vitória
  const outcomeState: GameState = {
    ...state,
    gameDate: { month: nextMonth, year: nextYear },
    turnCount: nextTurnCount,
    countries: updatedCountries,
    relations: updatedRelations,
    bilateralRelations: updatedBilateralRelations,
    diplomaticLog: currentDiplomaticLog,
    alliances: aiResult.updatedAlliances,
    unResolutions: unResult.updatedResolutions,
    tradeState: tradeResult.updatedTradeState,
    currentEvent,
    activeEventsQueue,
    history: newHistory,
    territoryControl: conflictResult.territoryLedger,
    warStartTurns,
    eventHistory,
  };
  const activeAlerts = detectGameAlerts(outcomeState);
  outcomeState.activeAlerts = activeAlerts;

  const outcome = evaluateVictory(outcomeState);
  const gameOver = Boolean(electionDefeatReason) || outcome.gameOver;
  const victory = !electionDefeatReason && outcome.victory;
  const endGameReason = electionDefeatReason || (gameOver ? outcome.reason : null);

  return {
    ...state,
    gameDate: { month: nextMonth, year: nextYear },
    turnCount: nextTurnCount,
    countries: updatedCountries,
    relations: updatedRelations,
    bilateralRelations: updatedBilateralRelations,
    diplomaticLog: currentDiplomaticLog,
    alliances: aiResult.updatedAlliances,
    unResolutions: unResult.updatedResolutions,
    tradeState: tradeResult.updatedTradeState,
    currentEvent,
    activeEventsQueue,
    territoryControl: conflictResult.territoryLedger,
    warStartTurns,
    eventHistory,
    newsFeed: newNewsFeed,
    history: newHistory,
    turnDebrief,
    activeBattleReport,
    activeAlerts,
    gameOver,
    victory,
    endGameReason,
  };
}


