import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { GameState, TurnHistoryPoint, GameDifficulty } from '../types/game';

import { Country, TaxRates, BudgetExpenses } from '../types/country';
import { INITIAL_MAJOR_COUNTRIES, generateFallbackCountry } from '../data/countries';
import { INITIAL_ALLIANCES } from '../data/alliances';
import { INITIAL_POLICIES } from '../data/policies';
import { INITIAL_UN_RESOLUTIONS } from '../data/unResolutions';
import { SCENARIOS_CATALOG } from '../data/scenarios';
import { advanceGameTurn } from '../engine/simulationEngine';
import { executeDiplomaticAction, voteOnUNResolution, proposeNewUNResolution } from '../engine/diplomacyEngine';
import { procureMilitaryUnit, calculateMilitaryPowerScore } from '../engine/militaryEngine';
import { 
  initializeTradeState, 
  executeSpotTrade, 
  proposeTradeDeal as engineProposeTradeDeal, 
  toggleTargetedEmbargo as engineToggleTargetedEmbargo, 
  setChokepointStance as engineSetChokepointStance, 
  deployChokepointPatrol as engineDeployChokepointPatrol, 
  orderIndustrialFacility as engineOrderIndustrialFacility 
} from '../engine/tradeEngine';
import { enrichCountryWithTradeDefaults } from '../data/resourceInitializer';
import { 
  CommodityId, 
  ChokepointId, 
  ChokepointStatus, 
  TradeCurrency, 
  IndustrialFacility 
} from '../types/trade';
import { DiplomaticActionType, UNResolution } from '../types/diplomacy';
import { EventChoice } from '../types/events';
import { saveGameToStorage, loadGameFromStorage, hasSavedGame, exportSaveFile, importSaveFile } from '../utils/storage';
import { ToastMessage, ToastContainer } from '../components/common/ToastContainer';
import { soundManager } from '../utils/audio';

interface GameContextType {
  state: GameState;
  startGame: (selectedCountryId: string, scenarioId?: string, difficulty?: GameDifficulty) => void;
  nextTurn: () => void;
  updateTaxRates: (taxes: Partial<TaxRates>) => void;
  updateBudgetExpenses: (expenses: Partial<BudgetExpenses>) => void;
  updateInterestRate: (rate: number) => void;
  togglePolicy: (policyId: string) => { success: boolean; message: string };
  triggerDiplomaticAction: (action: DiplomaticActionType, targetId: string) => { success: boolean; message: string };
  voteUNResolution: (resolutionId: string, vote: 'FOR' | 'AGAINST' | 'ABSTAIN' | 'VETO') => void;
  proposeUNResolution: (title: string, category: UNResolution['category'], description: string, effects: UNResolution['effects'], targetCountryId?: string) => void;
  dismissBattleReport: () => void;
  buyMilitaryUnit: (unitType: 'division' | 'airWing' | 'navalFleet' | 'submarine' | 'carrier' | 'airDefense' | 'cyber') => { success: boolean; message: string };
  setDefcon: (level: 1 | 2 | 3 | 4 | 5) => void;
  setMobilization: (level: 'Paz' | 'Prontidão' | 'Parcial' | 'Geral') => void;
  handleEventChoice: (choice: EventChoice) => void;
  dismissTurnDebrief: () => void;
  setMapLayer: (layer: 'diplomacy' | 'alliances' | 'economy' | 'military' | 'stability' | 'trade') => void;
  // Métodos de Comércio e Recursos
  buySpotResource: (commodityId: CommodityId, amount: number) => { success: boolean; message: string };
  sellSpotResource: (commodityId: CommodityId, amount: number) => { success: boolean; message: string };
  proposeBilateralTrade: (targetId: string, commodityId: CommodityId, monthlyAmount: number, isImport: boolean, agreedPrice: number, durationMonths: number, currency: TradeCurrency) => { success: boolean; message: string };
  cancelBilateralTrade: (dealId: string) => void;
  toggleCommodityEmbargo: (targetId: string, commodityId: CommodityId) => { success: boolean; message: string };
  updateChokepointStatus: (chokepointId: ChokepointId, status: ChokepointStatus, transitFee: number, blockadedTarget?: string) => { success: boolean; message: string };
  deployChokepointNavalPatrol: (chokepointId: ChokepointId, fleets: number, submarines: number) => { success: boolean; message: string };
  commissionIndustrialFacility: (type: IndustrialFacility['type'], commodityId: CommodityId) => { success: boolean; message: string };
  setTradeCurrencyPreference: (currency: TradeCurrency) => void;
  saveGame: () => boolean;
  loadGame: () => boolean;
  exportGameSave: () => void;
  importGameSave: (file: File) => Promise<boolean>;
  resetGame: () => void;
  hasSavedGameSlot: boolean;
  selectedTargetCountry: Country | null;
  setSelectedTargetCountry: (country: Country | null) => void;
  showToast: (type: ToastMessage['type'], title: string, message: string, iconType?: ToastMessage['iconType']) => void;
  isAudioMuted: boolean;
  toggleAudioMute: () => void;
}


const GameContext = createContext<GameContextType | undefined>(undefined);

function createInitialState(
  playerCountryId: string = 'BRA',
  selectedScenarioId: string = 'SCENARIO_2026_DEFAULT',
  difficulty: GameDifficulty = 'Normal'
): GameState {
  const rawCountries = { ...INITIAL_MAJOR_COUNTRIES };
  const countries: Record<string, Country> = {};
  for (const [id, c] of Object.entries(rawCountries)) {
    countries[id] = enrichCountryWithTradeDefaults(c);
  }

  const scenario = SCENARIOS_CATALOG.find(s => s.id === selectedScenarioId) || SCENARIOS_CATALOG[0];

  const relations: Record<string, Record<string, number>> = {};
  const countryIds = Object.keys(countries);

  for (const c1 of countryIds) {
    relations[c1] = {};
    for (const c2 of countryIds) {
      if (c1 === c2) {
        relations[c1][c2] = 100;
        continue;
      }
      const country1 = countries[c1];
      const country2 = countries[c2];

      let baseScore = 20;

      const sharedAlliance = country1.alliances?.some(a => country2.alliances?.includes(a));
      if (sharedAlliance) baseScore += 50;

      if ((c1 === 'RUS' && c2 === 'UKR') || (c1 === 'UKR' && c2 === 'RUS')) baseScore = -100;
      if ((c1 === 'ISR' && c2 === 'IRN') || (c1 === 'IRN' && c2 === 'ISR')) baseScore = -90;
      if ((c1 === 'USA' && c2 === 'RUS') || (c1 === 'RUS' && c2 === 'USA')) baseScore = -65;
      if ((c1 === 'USA' && c2 === 'CHN') || (c1 === 'CHN' && c2 === 'USA')) baseScore = -30;
      if ((c1 === 'USA' && c2 === 'GBR') || (c1 === 'GBR' && c2 === 'USA')) baseScore = 95;
      if ((c1 === 'BRA' && c2 === 'ARG') || (c1 === 'ARG' && c2 === 'BRA')) baseScore = 65;

      relations[c1][c2] = Math.max(-100, Math.min(100, baseScore));
    }
  }

  // Modificadores de Cenário
  if (scenario.initialDefconModifier) {
    for (const c of Object.values(countries)) {
      c.defcon = Math.max(1, Math.min(5, c.defcon + scenario.initialDefconModifier)) as any;
    }
  }
  if (scenario.initialInflationModifier) {
    for (const c of Object.values(countries)) {
      c.inflation = +(c.inflation + scenario.initialInflationModifier).toFixed(2);
    }
  }

  const initialHistory: TurnHistoryPoint[] = [{
    dateLabel: 'Jan 2026',
    month: 1,
    year: 2026,
    gdp: countries[playerCountryId]?.gdp || 2300,
    treasury: countries[playerCountryId]?.treasury || 350,
    publicDebt: countries[playerCountryId]?.publicDebt || 1700,
    inflation: countries[playerCountryId]?.inflation || 4.0,
    stability: countries[playerCountryId]?.stability || 70,
    approval: countries[playerCountryId]?.approvalRating || 55,
    militaryPower: countries[playerCountryId] ? calculateMilitaryPowerScore(countries[playerCountryId]) : 400,
  }];

  const tradeState = initializeTradeState(countries);

  if (scenario.initialCommodityShock) {
    for (const [cId, mult] of Object.entries(scenario.initialCommodityShock)) {
      if (tradeState.commodityMarkets[cId as CommodityId]) {
        const m = tradeState.commodityMarkets[cId as CommodityId];
        m.currentPrice = Math.round(m.currentPrice * mult);
      }
    }
  }

  if (scenario.initialChokepointStatus) {
    for (const [cpId, st] of Object.entries(scenario.initialChokepointStatus)) {
      if (tradeState.chokepoints[cpId as ChokepointId]) {
        tradeState.chokepoints[cpId as ChokepointId].status = st as any;
      }
    }
  }

  return {
    isStarted: false,
    gameDate: { month: 1, year: 2026 },
    turnCount: 1,
    playerCountryId,
    selectedScenarioId,
    difficulty,
    countries,
    relations,
    alliances: INITIAL_ALLIANCES,
    unResolutions: INITIAL_UN_RESOLUTIONS,
    policies: INITIAL_POLICIES,
    activeEventsQueue: [],
    currentEvent: null,
    newsFeed: [
      {
        id: 'news_init_1',
        month: 1,
        year: 2026,
        headline: `ORDEM GLOBAL 2026: Novo governo assume o comando soberano sob o cenário "${scenario.name}".`,
        countryId: playerCountryId,
        category: 'Urgente',
        importance: 'Crítica',
      },
      {
        id: 'news_init_2',
        month: 1,
        year: 2026,
        headline: 'Fórum Econômico Mundial e Conselho da ONU debatem fragmentação de cadeias de suprimentos.',
        countryId: 'CHE',
        category: 'Economia',
        importance: 'Normal',
      },
      {
        id: 'news_init_3',
        month: 1,
        year: 2026,
        headline: 'Inteligência militar monitora novos pontos de fricção no Pacífico, Leste Europeu e Oriente Médio.',
        countryId: 'TWN',
        category: 'Inteligência',
        importance: 'Alta',
      },
    ],
    history: initialHistory,
    turnDebrief: null,
    activeBattleReport: null,
    tradeState,
    gameOver: false,
    victory: false,
    endGameReason: null,
    selectedMapLayer: 'diplomacy',
  };
}


export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GameState>(() => createInitialState('BRA'));
  const [selectedTargetCountry, setSelectedTargetCountry] = useState<Country | null>(null);
  const [hasSavedGameSlot, setHasSavedGameSlot] = useState<boolean>(hasSavedGame());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(soundManager.getMuted());

  const showToast = useCallback((type: ToastMessage['type'], title: string, message: string, iconType?: ToastMessage['iconType']) => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    const newToast: ToastMessage = { id, type, title, message, iconType };
    setToasts(prev => [...prev.slice(-3), newToast]);

    if (type === 'success') soundManager.playSuccess();
    else if (type === 'warning' || type === 'error') soundManager.playWarning();
    else soundManager.playClick();

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toggleAudioMute = () => {
    const nextMuted = soundManager.toggleMute();
    setIsAudioMuted(nextMuted);
    showToast('info', nextMuted ? 'Áudio Silenciado' : 'Efeitos Sonoros Ativados', 'Configuração de microinterações de áudio atualizada.');
  };

  useEffect(() => {
    fetch('/world-110m.json')
      .then(res => res.json())
      .then(geoData => {
        if (!geoData?.features) return;
        setState(prev => {
          const updatedCountries = { ...prev.countries };
          for (const feature of geoData.features) {
            const props = feature.properties;
            const iso = (props.ISO_A3 && props.ISO_A3 !== '-99') 
              ? props.ISO_A3 
              : (props.ADM0_A3 || props.ISO_A3_EH || props.SOV_A3);
            
            if (iso && !updatedCountries[iso]) {
              const fallback = generateFallbackCountry(
                iso,
                props.NAME || props.ADMIN || iso,
                props.CONTINENT || 'Mundo',
                props.POP_EST,
                props.GDP_MD
              );
              updatedCountries[iso] = enrichCountryWithTradeDefaults(fallback);
            }
          }
          return { ...prev, countries: updatedCountries };
        });
      })
      .catch(err => console.error('Erro ao carregar dados GeoJSON de países:', err));
  }, []);

  const startGame = (
    selectedCountryId: string,
    scenarioId: string = 'SCENARIO_2026_DEFAULT',
    difficulty: GameDifficulty = 'Normal'
  ) => {
    soundManager.playTurnAdvance();
    const newState = createInitialState(selectedCountryId, scenarioId, difficulty);
    newState.isStarted = true;
    setState(newState);
    showToast('success', 'Mandato Iniciado', `Você assumiu o comando de ${newState.countries[selectedCountryId]?.name || selectedCountryId}!`);
  };


  const nextTurn = () => {
    soundManager.playTurnAdvance();
    setState(prev => {
      const advanced = advanceGameTurn(prev);
      saveGameToStorage(advanced);
      setHasSavedGameSlot(true);
      return advanced;
    });
  };

  const updateTaxRates = (taxes: Partial<TaxRates>) => {
    soundManager.playClick();
    setState(prev => {
      const player = prev.countries[prev.playerCountryId];
      if (!player) return prev;
      return {
        ...prev,
        countries: {
          ...prev.countries,
          [prev.playerCountryId]: {
            ...player,
            taxRates: { ...player.taxRates, ...taxes },
          },
        },
      };
    });
  };

  const updateBudgetExpenses = (expenses: Partial<BudgetExpenses>) => {
    soundManager.playClick();
    setState(prev => {
      const player = prev.countries[prev.playerCountryId];
      if (!player) return prev;
      return {
        ...prev,
        countries: {
          ...prev.countries,
          [prev.playerCountryId]: {
            ...player,
            budgetExpenses: { ...player.budgetExpenses, ...expenses },
          },
        },
      };
    });
  };

  const updateInterestRate = (rate: number) => {
    soundManager.playClick();
    setState(prev => {
      const player = prev.countries[prev.playerCountryId];
      if (!player) return prev;
      return {
        ...prev,
        countries: {
          ...prev.countries,
          [prev.playerCountryId]: {
            ...player,
            interestRate: Math.max(0.1, +rate.toFixed(2)),
          },
        },
      };
    });
    showToast('info', 'Taxa de Juros Ajustada', `Banco Central definiu nova taxa Selic/Juros em ${rate.toFixed(2)}% a.a.`);
  };

  const togglePolicy = (policyId: string): { success: boolean; message: string } => {
    const player = state.countries[state.playerCountryId];
    const policy = state.policies.find(p => p.id === policyId);
    if (!player || !policy) return { success: false, message: 'Política não encontrada.' };

    const isEnacted = player.activePolicies.includes(policyId);

    if (!isEnacted) {
      if (player.treasury < policy.upfrontCost) {
        showToast('error', 'Recursos Insuficientes', `Tesouro insuficiente para aprovar esta reforma ($${policy.upfrontCost}B necessários).`);
        return { success: false, message: `Tesouro insuficiente para aprovar esta reforma ($${policy.upfrontCost}B necessários).` };
      }

      setState(prev => {
        const p = prev.countries[prev.playerCountryId];
        const eff = policy.effects;
        const newPolicies = [...p.activePolicies, policyId];
        
        let newGdpGrowth = p.gdpGrowth + (eff.gdpGrowthDelta || 0);
        let newInflation = Math.max(0.1, p.inflation + (eff.inflationDelta || 0));
        let newStability = Math.min(100, Math.max(0, p.stability + (eff.stabilityDelta || 0)));
        let newApproval = Math.min(100, Math.max(0, p.approvalRating + (eff.approvalDelta || 0)));
        let newCorruption = Math.min(100, Math.max(0, p.corruption + (eff.corruptionDelta || 0)));
        let newTreasury = p.treasury - policy.upfrontCost;

        const newFactions = { ...p.factions };
        if (eff.factionApproval) {
          for (const [fKey, delta] of Object.entries(eff.factionApproval)) {
            const key = fKey as keyof typeof newFactions;
            if (newFactions[key]) {
              newFactions[key] = {
                ...newFactions[key],
                approval: Math.min(100, Math.max(0, newFactions[key].approval + (delta || 0))),
              };
            }
          }
        }

        return {
          ...prev,
          countries: {
            ...prev.countries,
            [prev.playerCountryId]: {
              ...p,
              activePolicies: newPolicies,
              gdpGrowth: +newGdpGrowth.toFixed(2),
              inflation: +newInflation.toFixed(2),
              stability: newStability,
              approvalRating: newApproval,
              corruption: newCorruption,
              treasury: +newTreasury.toFixed(2),
              factions: newFactions,
            },
          },
        };
      });

      showToast('success', 'Decreto Promulgado', `Lei "${policy.name}" sancionada com sucesso!`, 'policy');
      return { success: true, message: `Decreto "${policy.name}" promulgado com sucesso!` };
    } else {
      setState(prev => {
        const p = prev.countries[prev.playerCountryId];
        return {
          ...prev,
          countries: {
            ...prev.countries,
            [prev.playerCountryId]: {
              ...p,
              activePolicies: p.activePolicies.filter(id => id !== policyId),
            },
          },
        };
      });
      showToast('warning', 'Lei Revogada', `Política "${policy.name}" revogada pelo Executivo.`);
      return { success: true, message: `Política "${policy.name}" revogada pelo governo.` };
    }
  };

  const triggerDiplomaticAction = (action: DiplomaticActionType, targetId: string): { success: boolean; message: string } => {
    const player = state.countries[state.playerCountryId];
    const target = state.countries[targetId];
    if (!player || !target) return { success: false, message: 'País de destino inválido.' };

    const currentRelation = state.relations[player.id]?.[target.id] ?? 0;
    const result = executeDiplomaticAction(action, player, target, currentRelation, state.alliances);

    if (result.success) {
      setState(prev => {
        const newRelations = { ...prev.relations };
        if (!newRelations[player.id]) newRelations[player.id] = {};
        if (!newRelations[target.id]) newRelations[target.id] = {};

        newRelations[player.id][target.id] = result.newRelationScore;
        newRelations[target.id][player.id] = result.newRelationScore;

        const newNews = [...prev.newsFeed];
        if (result.newsHeadline) {
          newNews.unshift({
            id: `news_dip_${Date.now()}`,
            month: prev.gameDate.month,
            year: prev.gameDate.year,
            headline: result.newsHeadline,
            countryId: targetId,
            category: 'Diplomacia',
            importance: 'Alta',
          });
        }

        return {
          ...prev,
          countries: {
            ...prev.countries,
            [player.id]: result.updatedPlayerCountry,
            [target.id]: result.updatedTargetCountry,
          },
          relations: newRelations,
          newsFeed: newNews,
        };
      });

      if (selectedTargetCountry && selectedTargetCountry.id === targetId) {
        setSelectedTargetCountry(result.updatedTargetCountry);
      }

      showToast(
        action === 'DECLARE_WAR' ? 'error' : action === 'SANCTION' ? 'warning' : 'success',
        action === 'DECLARE_WAR' ? 'Estado de Guerra!' : 'Ação Diplomática',
        result.message,
        action === 'DECLARE_WAR' ? 'war' : action === 'SANCTION' ? 'sanction' : 'treaty'
      );
    } else {
      showToast('error', 'Ação Não Efetuada', result.message);
    }

    return { success: result.success, message: result.message };
  };

  const buyMilitaryUnit = (unitType: 'division' | 'airWing' | 'navalFleet' | 'submarine' | 'carrier' | 'airDefense' | 'cyber') => {
    const player = state.countries[state.playerCountryId];
    if (!player) return { success: false, message: 'Jogador inválido.' };

    const result = procureMilitaryUnit(player, unitType);
    if (result.success) {
      setState(prev => ({
        ...prev,
        countries: {
          ...prev.countries,
          [prev.playerCountryId]: result.updatedCountry,
        },
      }));
      showToast('success', 'Aquisição Concluída', result.message, 'war');
    } else {
      showToast('error', 'Contrato Negado', result.message);
    }
    return { success: result.success, message: result.message };
  };

  const setDefcon = (level: 1 | 2 | 3 | 4 | 5) => {
    soundManager.playWarning();
    setState(prev => {
      const player = prev.countries[prev.playerCountryId];
      if (!player) return prev;
      return {
        ...prev,
        countries: {
          ...prev.countries,
          [prev.playerCountryId]: {
            ...player,
            defcon: level,
          },
        },
      };
    });
    showToast(level <= 2 ? 'error' : level === 3 ? 'warning' : 'info', `Alerta DEFCON ${level}`, `Prontidão militar nacional atualizada para DEFCON ${level}.`);
  };

  const setMobilization = (level: 'Paz' | 'Prontidão' | 'Parcial' | 'Geral') => {
    soundManager.playClick();
    setState(prev => {
      const player = prev.countries[prev.playerCountryId];
      if (!player) return prev;
      return {
        ...prev,
        countries: {
          ...prev.countries,
          [prev.playerCountryId]: {
            ...player,
            mobilization: level,
          },
        },
      };
    });
    showToast('info', 'Mobilização Atualizada', `Forças armadas em estado de mobilização: ${level}.`);
  };

  const handleEventChoice = (choice: EventChoice) => {
    soundManager.playClick();
    setState(prev => {
      const player = prev.countries[prev.playerCountryId];
      if (!player) return prev;

      const eff = choice.effects;
      let newTreasury = player.treasury + (eff.treasuryDelta || 0);
      let newDebt = player.publicDebt + (eff.publicDebtDelta || 0);
      let newStability = Math.min(100, Math.max(0, player.stability + (eff.stabilityDelta || 0)));
      let newApproval = Math.min(100, Math.max(0, player.approvalRating + (eff.approvalDelta || 0)));
      let newGdpGrowth = +(player.gdpGrowth + (eff.gdpGrowthDelta || 0)).toFixed(2);
      let newInflation = Math.max(0.1, +(player.inflation + (eff.inflationDelta || 0)).toFixed(2));
      let newDefcon = (eff.defconDelta ? Math.max(1, Math.min(5, player.defcon + eff.defconDelta)) : player.defcon) as 1 | 2 | 3 | 4 | 5;

      const newFactions = { ...player.factions };
      if (eff.factionDelta) {
        for (const [fKey, delta] of Object.entries(eff.factionDelta)) {
          const key = fKey as keyof typeof newFactions;
          if (newFactions[key]) {
            newFactions[key] = {
              ...newFactions[key],
              approval: Math.min(100, Math.max(0, newFactions[key].approval + (delta || 0))),
            };
          }
        }
      }

      const newRelations = { ...prev.relations };
      if (eff.relationsDelta) {
        if (!newRelations[player.id]) newRelations[player.id] = {};
        for (const [targetId, delta] of Object.entries(eff.relationsDelta)) {
          const cur = newRelations[player.id][targetId] ?? 0;
          const updated = Math.max(-100, Math.min(100, cur + delta));
          newRelations[player.id][targetId] = updated;
          if (!newRelations[targetId]) newRelations[targetId] = {};
          newRelations[targetId][player.id] = updated;
        }
      }

      const newNews = [...prev.newsFeed];
      if (eff.newsHeadline) {
        newNews.unshift({
          id: `news_choice_${Date.now()}`,
          month: prev.gameDate.month,
          year: prev.gameDate.year,
          headline: eff.newsHeadline,
          countryId: player.id,
          category: 'Urgente',
          importance: 'Alta',
        });
      }

      return {
        ...prev,
        currentEvent: null,
        countries: {
          ...prev.countries,
          [player.id]: {
            ...player,
            treasury: +newTreasury.toFixed(2),
            publicDebt: +newDebt.toFixed(2),
            stability: newStability,
            approvalRating: newApproval,
            gdpGrowth: newGdpGrowth,
            inflation: newInflation,
            defcon: newDefcon,
            factions: newFactions,
          },
        },
        relations: newRelations,
        newsFeed: newNews,
      };
    });
    showToast('success', 'Diretriz Executada', 'A decisão governamental foi despachada para cumprimento imediato.');
  };

  const dismissTurnDebrief = () => {
    soundManager.playClick();
    setState(prev => ({ ...prev, turnDebrief: null }));
  };

  const setMapLayer = (layer: 'diplomacy' | 'alliances' | 'economy' | 'military' | 'stability' | 'trade') => {
    soundManager.playClick();
    setState(prev => ({ ...prev, selectedMapLayer: layer }));
  };

  // Funções de Negociação e Comércio Global
  const buySpotResource = (commodityId: CommodityId, amount: number) => {
    const res = executeSpotTrade(state, commodityId, amount, true);
    if (res.success) {
      setState(res.updatedState);
      showToast('success', 'Ordem de Compra Executada', res.message, 'treaty');
    } else {
      showToast('error', 'Falha na Compra', res.message);
    }
    return { success: res.success, message: res.message };
  };

  const sellSpotResource = (commodityId: CommodityId, amount: number) => {
    const res = executeSpotTrade(state, commodityId, amount, false);
    if (res.success) {
      setState(res.updatedState);
      showToast('success', 'Ordem de Venda Executada', res.message, 'treaty');
    } else {
      showToast('error', 'Falha na Venda', res.message);
    }
    return { success: res.success, message: res.message };
  };

  const proposeBilateralTrade = (
    targetId: string,
    commodityId: CommodityId,
    monthlyAmount: number,
    isImport: boolean,
    agreedPrice: number,
    durationMonths: number,
    currency: TradeCurrency
  ) => {
    const res = engineProposeTradeDeal(state, targetId, commodityId, monthlyAmount, isImport, agreedPrice, durationMonths, currency);
    if (res.success) {
      setState(res.updatedState);
      showToast('success', 'Tratado Comercial Ratificado', res.message, 'treaty');
    } else {
      showToast('error', 'Acordo Rejeitado', res.message);
    }
    return { success: res.success, message: res.message };
  };

  const cancelBilateralTrade = (dealId: string) => {
    soundManager.playClick();
    setState(prev => {
      const nextDeals = { ...prev.tradeState.activeBilateralDeals };
      delete nextDeals[dealId];
      return {
        ...prev,
        tradeState: {
          ...prev.tradeState,
          activeBilateralDeals: nextDeals,
        },
      };
    });
    showToast('warning', 'Contrato Rescindido', 'O acordo de fornecimento bilateral foi cancelado.');
  };

  const toggleCommodityEmbargo = (targetId: string, commodityId: CommodityId) => {
    const res = engineToggleTargetedEmbargo(state, targetId, commodityId);
    if (res.success) {
      setState(res.updatedState);
      showToast('warning', 'Diretriz de Embargo', res.message, 'sanction');
    } else {
      showToast('error', 'Erro no Embargo', res.message);
    }
    return { success: res.success, message: res.message };
  };

  const updateChokepointStatus = (chokepointId: ChokepointId, status: ChokepointStatus, transitFee: number, blockadedTarget?: string) => {
    const res = engineSetChokepointStance(state, chokepointId, status, transitFee, blockadedTarget);
    if (res.success) {
      setState(res.updatedState);
      showToast('info', 'Estreito Atualizado', res.message);
    }
    return { success: res.success, message: res.message };
  };

  const deployChokepointNavalPatrol = (chokepointId: ChokepointId, fleets: number, submarines: number) => {
    const res = engineDeployChokepointPatrol(state, chokepointId, fleets, submarines);
    if (res.success) {
      setState(res.updatedState);
      showToast('success', 'Desdobramento Naval', res.message, 'war');
    } else {
      showToast('error', 'Erro de Desdobramento', res.message);
    }
    return { success: res.success, message: res.message };
  };

  const commissionIndustrialFacility = (type: IndustrialFacility['type'], commodityId: CommodityId) => {
    const res = engineOrderIndustrialFacility(state, type, commodityId);
    if (res.success) {
      setState(res.updatedState);
      showToast('success', 'Megaprojeto Aprovado', res.message, 'policy');
    } else {
      showToast('error', 'Investimento Não Autorizado', res.message);
    }
    return { success: res.success, message: res.message };
  };

  const setTradeCurrencyPreference = (currency: TradeCurrency) => {
    soundManager.playClick();
    setState(prev => {
      const p = prev.countries[prev.playerCountryId];
      if (!p) return prev;
      return {
        ...prev,
        countries: {
          ...prev.countries,
          [prev.playerCountryId]: {
            ...p,
            tradeCurrencyPreference: currency,
          },
        },
      };
    });
    showToast('info', 'Padrão Monetário de Comércio', `Liquidação preferencial definida para: ${currency === 'USD' ? 'Dólar (USD Reserve Standard)' : 'Moedas Locais / BRICS Pay'}.`);
  };

  const voteUNResolution = (resolutionId: string, vote: 'FOR' | 'AGAINST' | 'ABSTAIN' | 'VETO') => {
    soundManager.playClick();
    const player = state.countries[state.playerCountryId];
    if (!player) return;

    const isP5 = ['USA', 'RUS', 'CHN', 'GBR', 'FRA'].includes(player.id);
    const result = voteOnUNResolution(state.unResolutions || [], resolutionId, player.id, vote, isP5);

    setState(prev => ({
      ...prev,
      unResolutions: result.updatedResolutions,
    }));

    showToast('info', 'Conselho da ONU', result.message, 'treaty');
  };

  const proposeUNResolution = (
    title: string,
    category: UNResolution['category'],
    description: string,
    effects: UNResolution['effects'],
    targetCountryId?: string
  ) => {
    soundManager.playClick();
    const player = state.countries[state.playerCountryId];
    if (!player) return;

    const result = proposeNewUNResolution(
      state.unResolutions || [],
      player.id,
      title,
      category,
      description,
      state.turnCount,
      effects,
      targetCountryId
    );

    setState(prev => ({
      ...prev,
      unResolutions: result.updatedResolutions,
    }));

    showToast('success', 'Resolução Submetida', result.message, 'treaty');
  };

  const dismissBattleReport = () => {
    setState(prev => ({ ...prev, activeBattleReport: null }));
  };

  const exportGameSave = () => {
    exportSaveFile(state);
    showToast('success', 'Download Iniciado', 'Arquivo de save .json exportado com sucesso.');
  };

  const importGameSave = async (file: File): Promise<boolean> => {
    try {
      const loaded = await importSaveFile(file);
      setState(loaded);
      setHasSavedGameSlot(true);
      showToast('success', 'Save Importado', `Jogo carregado com sucesso! Nação: ${loaded.countries[loaded.playerCountryId]?.name || 'N/A'}.`);
      return true;
    } catch {
      showToast('error', 'Falha ao Importar', 'O arquivo selecionado não é um save válido de Realpolitik.');
      return false;
    }
  };

  const saveGame = (): boolean => {
    const success = saveGameToStorage(state);
    if (success) {
      setHasSavedGameSlot(true);
      showToast('success', 'Jogo Salvo', 'Estado da simulação gravado com sucesso no navegador.');
    } else {
      showToast('error', 'Erro ao Salvar', 'Não foi possível salvar a partida.');
    }
    return success;
  };

  const loadGame = (): boolean => {
    const loaded = loadGameFromStorage();
    if (loaded) {
      setState(loaded);
      showToast('success', 'Partida Carregada', `Retomando liderança de ${loaded.countries[loaded.playerCountryId]?.name || 'seu país'}.`);
      return true;
    }
    showToast('warning', 'Nenhum Save Encontrado', 'Não há partidas salvas no armazenamento local.');
    return false;
  };

  const resetGame = () => {
    soundManager.playClick();
    setState(createInitialState('BRA'));
    showToast('info', 'Reiniciando', 'Selecione uma nova nação para governar.');
  };

  return (
    <GameContext.Provider
      value={{
        state,
        startGame,
        nextTurn,
        updateTaxRates,
        updateBudgetExpenses,
        updateInterestRate,
        togglePolicy,
        triggerDiplomaticAction,
        voteUNResolution,
        proposeUNResolution,
        dismissBattleReport,
        buyMilitaryUnit,
        setDefcon,
        setMobilization,
        handleEventChoice,
        dismissTurnDebrief,
        setMapLayer,
        buySpotResource,
        sellSpotResource,
        proposeBilateralTrade,
        cancelBilateralTrade,
        toggleCommodityEmbargo,
        updateChokepointStatus,
        deployChokepointNavalPatrol,
        commissionIndustrialFacility,
        setTradeCurrencyPreference,
        saveGame,
        loadGame,
        exportGameSave,
        importGameSave,
        resetGame,
        hasSavedGameSlot,
        selectedTargetCountry,
        setSelectedTargetCountry,
        showToast,
        isAudioMuted,
        toggleAudioMute,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame deve ser usado dentro de GameProvider');
  return context;
};

