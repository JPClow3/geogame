import { GameState, TurnDebrief, TurnHistoryPoint, BattleReport } from '../types/game';
import { processCountryEconomy } from './economyEngine';
import { processCountryPolitics } from './politicsEngine';
import { processDiplomaticDrift, processUNResolutionsTurn } from './diplomacyEngine';
import { simulateWarCombat, calculateMilitaryPowerScore } from './militaryEngine';
import { simulateGlobalTradeTurn } from './tradeEngine';
import { EVENTS_CATALOG } from '../data/eventsCatalog';
import { NewsFeedItem } from '../types/events';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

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
  const newNewsFeed: NewsFeedItem[] = [...state.newsFeed];

  // 2. Processar Economia do Jogador
  const playerCountry = state.countries[state.playerCountryId];
  if (!playerCountry) return state;

  const ecoResult = processCountryEconomy(playerCountry);
  let updatedPlayer = ecoResult.updatedCountry;

  // Modificador de Dificuldade na Economia
  if (state.difficulty === 'Realista') {
    updatedPlayer.inflation = +(updatedPlayer.inflation + 0.1).toFixed(2);
  } else if (state.difficulty === 'Crise Global') {
    updatedPlayer.inflation = +(updatedPlayer.inflation + 0.25).toFixed(2);
    updatedPlayer.gdpGrowth = +(updatedPlayer.gdpGrowth - 0.2).toFixed(2);
  }

  // 3. Processar Política do Jogador
  const polResult = processCountryPolitics(updatedPlayer);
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

    if (!polResult.electionEvent.reElected && playerCountry.regimeType === 'Democracia') {
      return {
        ...state,
        gameOver: true,
        victory: false,
        endGameReason: `Seu governo foi derrotado nas urnas devido à baixa aprovação popular (${playerCountry.approvalRating}%). Fim do mandato presidencial.`,
      };
    }
  }

  if (polResult.warning) {
    keyEvents.push(polResult.warning);
  }

  // 4. Processar IA dos outros países
  let updatedCountries: Record<string, typeof playerCountry> = {
    ...state.countries,
    [state.playerCountryId]: updatedPlayer,
  };

  for (const [id, c] of Object.entries(updatedCountries)) {
    if (id === state.playerCountryId) continue;
    const aiEco = processCountryEconomy(c);
    updatedCountries[id] = aiEco.updatedCountry;
  }

  // 5. Processar Comércio Global, Recursos Estratégicos & Estreitos Marítimos
  const tradeResult = simulateGlobalTradeTurn({
    ...state,
    countries: updatedCountries,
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

  // 6. Processar Guerras Ativas & Relatórios de Batalha
  let activeBattleReport: BattleReport | null = null;
  if (updatedPlayer.atWarWith && updatedPlayer.atWarWith.length > 0) {
    for (const enemyId of updatedPlayer.atWarWith) {
      const enemy = updatedCountries[enemyId];
      if (!enemy) continue;

      const combat = simulateWarCombat(updatedPlayer, enemy);
      const bReport: BattleReport = {
        id: `battle_${nextTurnCount}_${enemyId}`,
        dateLabel,
        attackerId: combat.attackerId,
        defenderId: combat.defenderId,
        attackerWon: combat.attackerWon,
        attackerLosses: combat.attackerLosses,
        defenderLosses: combat.defenderLosses,
        territoryShiftPercent: combat.territoryShiftPercent,
        report: combat.report,
      };

      recentBattles.push(bReport);
      activeBattleReport = bReport;
      keyEvents.push(`Combate no Front contra ${enemy.name}: ${combat.report}`);
      
      updatedPlayer.armedForces.activePersonnel = Math.max(1000, updatedPlayer.armedForces.activePersonnel - combat.attackerLosses.personnel);
      updatedPlayer.armedForces.armyDivisions = Math.max(1, updatedPlayer.armedForces.armyDivisions - combat.attackerLosses.divisions);
      updatedPlayer.armedForces.airWings = Math.max(0, updatedPlayer.armedForces.airWings - combat.attackerLosses.airWings);
      updatedPlayer.warExhaustion = Math.min(100, updatedPlayer.warExhaustion + 5);
      
      enemy.armedForces.activePersonnel = Math.max(1000, enemy.armedForces.activePersonnel - combat.defenderLosses.personnel);
      enemy.armedForces.armyDivisions = Math.max(1, enemy.armedForces.armyDivisions - combat.defenderLosses.divisions);
      enemy.armedForces.airWings = Math.max(0, enemy.armedForces.airWings - combat.defenderLosses.airWings);
      enemy.warExhaustion = Math.min(100, enemy.warExhaustion + 5);
      
      updatedCountries[enemyId] = enemy;
      updatedCountries[state.playerCountryId] = updatedPlayer;

      newNewsFeed.unshift({
        id: `news_war_${nextTurnCount}_${enemyId}`,
        month: nextMonth,
        year: nextYear,
        headline: `Combates intensos entre as forças de ${updatedPlayer.name} e ${enemy.name}.`,
        countryId: updatedPlayer.id,
        category: 'Guerra',
        importance: 'Crítica',
      });
    }
  }

  // 7. Processar Resoluções da ONU
  const unResult = processUNResolutionsTurn(state.unResolutions || [], updatedCountries, nextTurnCount);
  updatedCountries = unResult.updatedCountries;
  updatedPlayer = updatedCountries[state.playerCountryId];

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
    }
  }

  // 8. Processar Deriva Diplomática Passiva
  const updatedRelations = processDiplomaticDrift(state.relations, updatedCountries, state.alliances);

  // 9. Selecionar ou Enfileirar Novo Evento Geopolítico
  let currentEvent = state.currentEvent;
  const activeEventsQueue = [...state.activeEventsQueue];
  const eventChance = state.difficulty === 'Crise Global' ? 0.70 : state.difficulty === 'Realista' ? 0.55 : 0.40;

  if (!currentEvent && Math.random() < eventChance && EVENTS_CATALOG.length > 0) {
    const randomEvent = EVENTS_CATALOG[Math.floor(Math.random() * EVENTS_CATALOG.length)];
    currentEvent = randomEvent;
    newNewsFeed.unshift({
      id: `news_evt_${nextTurnCount}`,
      month: nextMonth,
      year: nextYear,
      headline: `CRISE INTERNACIONAL: ${randomEvent.title}`,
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

  const newHistory = [...state.history, historyPoint];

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
    commodityAlerts: tradeResult.tradeAlerts,
    chokepointEvents: tradeResult.chokepointEvents,
    recentBattles,
  };

  // 13. Verificar Condições de Derrota / Vitória
  let gameOver = false;
  let victory = false;
  let endGameReason: string | null = null;

  if (updatedPlayer.stability < 8) {
    gameOver = true;
    victory = false;
    endGameReason = 'GOLPE DE ESTADO & COLAPSO NACIONAL: A estabilidade despencou para níveis catastróficos. Forças rebeldes e militares tomaram o Palácio Presidencial!';
  } else if (updatedPlayer.debtToGdp > 280 && updatedPlayer.treasury <= 0) {
    gameOver = true;
    victory = false;
    endGameReason = 'DEFAULT SOBERANO & FALÊNCIA NACIONAL: A dívida pública atingiu patamar impagável e o país entrou em moratória internacional catastrófica.';
  } else if (nextTurnCount >= 48 && updatedPlayer.gdp > 25000 && updatedPlayer.stability > 75 && updatedPlayer.approvalRating > 70) {
    gameOver = true;
    victory = true;
    endGameReason = 'ERA DE OURO & HEGEMONIA GLOBAL: Sob sua liderança visionária, a nação atingiu prosperidade sem precedentes e liderança geopolítica mundial indiscutível!';
  }

  return {
    ...state,
    gameDate: { month: nextMonth, year: nextYear },
    turnCount: nextTurnCount,
    countries: updatedCountries,
    relations: updatedRelations,
    unResolutions: unResult.updatedResolutions,
    tradeState: tradeResult.updatedTradeState,
    currentEvent,
    activeEventsQueue,
    newsFeed: newNewsFeed,
    history: newHistory,
    turnDebrief,
    activeBattleReport,
    gameOver,
    victory,
    endGameReason,
  };
}

