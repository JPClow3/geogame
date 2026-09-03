import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { GameState, TurnHistoryPoint, GameDifficulty, GameAlert } from '../types/game';
import { detectGameAlerts } from '../engine/alertEngine';

import { Country, TaxRates, BudgetExpenses } from '../types/country';
import { INITIAL_MAJOR_COUNTRIES, generateFallbackCountry } from '../data/countries';
import { INITIAL_ALLIANCES } from '../data/alliances';
import { INITIAL_POLICIES } from '../data/policies';
import { INITIAL_UN_RESOLUTIONS } from '../data/unResolutions';
import { SCENARIOS_CATALOG } from '../data/scenarios';
import { advanceGameTurn } from '../engine/simulationEngine';
import { 
  executeDiplomaticAction, 
  voteOnUNResolution, 
  proposeNewUNResolution,
  initializeBilateralRelations,
  requestJoinAlliance,
  requestLeaveAlliance,
  triggerCollectiveDefense
} from '../engine/diplomacyEngine';
import { 
  orderMilitaryProcurement, 
  cancelMilitaryProcurement, 
  calculateMilitaryPowerScore, 
  executeNuclearStrike 
} from '../engine/militaryEngine';
import { MilitaryUnitType } from '../types/country';
import { 
  initializeTradeState, 
  executeSpotTrade, 
  proposeTradeDeal as engineProposeTradeDeal, 
  renegotiateTradeDeal as engineRenegotiateTradeDeal,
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
import { 
  saveGameToStorage, 
  loadGameFromStorage, 
  hasSavedGame, 
  exportSaveFile, 
  importSaveFile,
  getSaveSlotsList,
  saveGameToSlot,
  loadGameFromSlot,
  deleteSaveSlot,
  performAutoSave,
  performQuickSave,
  loadQuickSave,
  SaveSlotMetadata
} from '../utils/storage';
import { ActiveTab } from '../components/layout/Sidebar';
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
  joinAlliance: (allianceId: string) => { success: boolean; message: string };
  leaveAlliance: (allianceId: string) => { success: boolean; message: string };
  voteUNResolution: (resolutionId: string, vote: 'FOR' | 'AGAINST' | 'ABSTAIN' | 'VETO') => void;
  proposeUNResolution: (title: string, category: UNResolution['category'], description: string, effects: UNResolution['effects'], targetCountryId?: string) => void;
  dismissBattleReport: () => void;
  buyMilitaryUnit: (unitType: MilitaryUnitType) => { success: boolean; message: string };
  orderMilitaryUnit: (unitType: MilitaryUnitType) => { success: boolean; message: string };
  cancelMilitaryContract: (contractId: string) => { success: boolean; message: string };
  setMilitaryDoctrine: (doctrine: Country['armedForces']['doctrine']) => void;
  setNuclearDoctrine: (doctrine: 'NFU' | 'MAD' | 'PREEMPTIVE') => void;
  launchNuclearStrike: (targetId: string, strikeType: 'TACTICAL' | 'STRATEGIC') => { success: boolean; message: string };
  setDefcon: (level: 1 | 2 | 3 | 4 | 5) => void;
  setMobilization: (level: 'Paz' | 'Prontidão' | 'Parcial' | 'Geral') => void;
  handleEventChoice: (choice: EventChoice) => void;
  dismissTurnDebrief: () => void;
  setMapLayer: (layer: 'diplomacy' | 'alliances' | 'economy' | 'military' | 'stability' | 'trade') => void;
  // Métodos de Comércio e Recursos
  buySpotResource: (commodityId: CommodityId, amount: number) => { success: boolean; message: string };
  sellSpotResource: (commodityId: CommodityId, amount: number) => { success: boolean; message: string };
  proposeBilateralTrade: (targetId: string, commodityId: CommodityId, monthlyAmount: number, isImport: boolean, agreedPrice: number, durationMonths: number, currency: TradeCurrency) => { success: boolean; message: string };
  renegotiateBilateralTrade: (dealId: string, updates: { monthlyAmount?: number; agreedPricePerUnit?: number; currency?: TradeCurrency; durationMonths?: number; isAutoRenew?: boolean }) => { success: boolean; message: string };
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
  activeAlerts: GameAlert[];
  dismissAlert: (alertId: string) => void;
  saveSlots: SaveSlotMetadata[];
  refreshSaveSlots: () => void;
  saveToSlot: (slotId: string, customName?: string) => boolean;
  loadFromSlot: (slotId: string) => boolean;
  deleteSlot: (slotId: string) => boolean;
  quickSave: () => boolean;
  quickLoad: () => boolean;
  autoSaveFrequency: 'every_turn' | 'every_3_turns' | 'every_6_turns' | 'off';
  setAutoSaveFrequency: (freq: 'every_turn' | 'every_3_turns' | 'every_6_turns' | 'off') => void;
  simulationSpeed: '1x' | '2x' | '4x' | '8x';
  setSimulationSpeed: (speed: '1x' | '2x' | '4x' | '8x') => void;
  pauseOnCrisis: boolean;
  setPauseOnCrisis: (val: boolean) => void;
  isFastForwarding: boolean;
  fastForwardTurns: (months: number, onProgress?: (current: number, total: number) => void, untilEvent?: boolean) => Promise<{ turnsAdvanced: number; stoppedEarly: boolean; reason?: string; finalPlayer?: Country }>;
  stopFastForward: () => void;
  isAlertDrawerOpen: boolean;
  setIsAlertDrawerOpen: (open: boolean) => void;
  isFastForwardModalOpen: boolean;
  setIsFastForwardModalOpen: (open: boolean) => void;
  isGuideModalOpen: boolean;
  setIsGuideModalOpen: (open: boolean) => void;
  masterVolume: number;
  setMasterVolume: (val: number) => void;
  sfxVolume: number;
  setSfxVolume: (val: number) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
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

  const bilateralRelations = initializeBilateralRelations(countries, relations);

  return {
    isStarted: false,
    gameDate: { month: 1, year: 2026 },
    turnCount: 1,
    playerCountryId,
    selectedScenarioId,
    difficulty,
    countries,
    relations,
    bilateralRelations,
    diplomaticLog: [],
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
    territoryControl: Object.fromEntries(Object.keys(countries).map(id => [id, 100])),
    warStartTurns: {},
    eventHistory: [],
    tradeState,
    gameOver: false,
    victory: false,
    endGameReason: null,
    selectedMapLayer: 'diplomacy',
  };
}


export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<GameState>(() => {
    const init = createInitialState('BRA');
    init.activeAlerts = detectGameAlerts(init);
    return init;
  });
  const [selectedTargetCountry, setSelectedTargetCountry] = useState<Country | null>(null);
  const [hasSavedGameSlot, setHasSavedGameSlot] = useState<boolean>(hasSavedGame());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(soundManager.getMuted());
  const [masterVolume, setMasterVolumeState] = useState<number>(soundManager.getMasterVolume());
  const [sfxVolume, setSfxVolumeState] = useState<number>(soundManager.getSfxVolume());

  const [saveSlots, setSaveSlots] = useState<SaveSlotMetadata[]>(() => getSaveSlotsList());
  const [autoSaveFrequency, setAutoSaveFrequencyState] = useState<'every_turn' | 'every_3_turns' | 'every_6_turns' | 'off'>(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('PAX_NULLA_AUTOSAVE_FREQ');
      if (saved === 'every_turn' || saved === 'every_3_turns' || saved === 'every_6_turns' || saved === 'off') {
        return saved;
      }
    }
    return 'every_turn';
  });

  const [simulationSpeed, setSimulationSpeed] = useState<'1x' | '2x' | '4x' | '8x'>('1x');
  const [pauseOnCrisis, setPauseOnCrisis] = useState<boolean>(true);
  const [isFastForwarding, setIsFastForwarding] = useState<boolean>(false);
  const fastForwardCancelRef = React.useRef<boolean>(false);

  const [isAlertDrawerOpen, setIsAlertDrawerOpen] = useState<boolean>(false);
  const [isFastForwardModalOpen, setIsFastForwardModalOpen] = useState<boolean>(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('map');

  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);

  const activeAlerts = React.useMemo(() => {
    const rawAlerts = state.activeAlerts || detectGameAlerts(state);
    return rawAlerts.filter(a => !dismissedAlertIds.includes(a.id));
  }, [state, dismissedAlertIds]);

  const dismissAlert = useCallback((alertId: string) => {
    soundManager.playClick();
    setDismissedAlertIds(prev => [...prev, alertId]);
  }, []);

  const refreshSaveSlots = useCallback(() => {
    setSaveSlots(getSaveSlotsList());
  }, []);

  const setAutoSaveFrequency = useCallback((freq: 'every_turn' | 'every_3_turns' | 'every_6_turns' | 'off') => {
    setAutoSaveFrequencyState(freq);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('PAX_NULLA_AUTOSAVE_FREQ', freq);
    }
  }, []);

  const setMasterVolume = useCallback((val: number) => {
    soundManager.setMasterVolume(val);
    setMasterVolumeState(val);
  }, []);

  const setSfxVolume = useCallback((val: number) => {
    soundManager.setSfxVolume(val);
    setSfxVolumeState(val);
  }, []);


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


  const nextTurn = useCallback(() => {
    soundManager.playTurnAdvance();
    setState(prev => {
      const advanced = advanceGameTurn(prev);
      saveGameToStorage(advanced);

      if (autoSaveFrequency !== 'off') {
        const shouldSave = 
          autoSaveFrequency === 'every_turn' ||
          (autoSaveFrequency === 'every_3_turns' && advanced.turnCount % 3 === 0) ||
          (autoSaveFrequency === 'every_6_turns' && advanced.turnCount % 6 === 0);
        
        if (shouldSave) {
          performAutoSave(advanced);
        }
      }

      // Check for newly surfaced critical alerts
      const alerts = advanced.activeAlerts || detectGameAlerts(advanced);
      const criticalAlert = alerts.find(a => a.severity === 'critical');
      if (criticalAlert) {
        soundManager.playAlert();
        showToast('error', criticalAlert.title, criticalAlert.message);
      }

      setHasSavedGameSlot(true);
      return advanced;
    });
    setSaveSlots(getSaveSlotsList());
  }, [autoSaveFrequency, showToast]);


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
      // 1. Validar Estabilidade Mínima Exigida (requiredStability)
      if (typeof policy.requiredStability === 'number' && player.stability < policy.requiredStability) {
        showToast('error', 'Estabilidade Insuficiente', `Esta reforma exige estabilidade mínima de ${policy.requiredStability}% (atual: ${player.stability}%).`);
        return { success: false, message: `Estabilidade nacional insuficiente (${player.stability}% / ${policy.requiredStability}% necessários).` };
      }

      // 2. Validar Incompatibilidade de Políticas (incompatibleWith)
      const directIncompatibleId = (policy.incompatibleWith || []).find(id => player.activePolicies.includes(id));
      const reverseIncompatible = state.policies.find(p => player.activePolicies.includes(p.id) && (p.incompatibleWith || []).includes(policy.id));
      const conflictingPolicyId = directIncompatibleId || reverseIncompatible?.id;

      if (conflictingPolicyId) {
        const conflictPolicy = state.policies.find(p => p.id === conflictingPolicyId);
        const conflictName = conflictPolicy ? conflictPolicy.name : conflictingPolicyId;
        showToast('error', 'Incompatibilidade Política', `Esta lei entra em conflito direto com "${conflictName}". Revogue a lei conflitante antes.`);
        return { success: false, message: `Incompatível com a política ativa: "${conflictName}".` };
      }

      // 3. Validar Custo do Tesouro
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
        let newPressFreedom = Math.min(100, Math.max(0, (p.pressFreedom || 50) + (eff.pressFreedomDelta || 0)));
        let newCivilLiberties = Math.min(100, Math.max(0, (p.civilLiberties || 50) + (eff.civilLibertiesDelta || 0)));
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

        if (eff.factionInfluence) {
          for (const [fKey, delta] of Object.entries(eff.factionInfluence)) {
            const key = fKey as keyof typeof newFactions;
            if (newFactions[key]) {
              newFactions[key] = {
                ...newFactions[key],
                influence: Math.min(100, Math.max(10, newFactions[key].influence + (delta || 0))),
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
              pressFreedom: newPressFreedom,
              civilLiberties: newCivilLiberties,
              treasury: +newTreasury.toFixed(2),
              factions: newFactions,
            },
          },
        };
      });

      showToast('success', 'Decreto Promulgado', `Lei "${policy.name}" sancionada com sucesso!`, 'policy');
      return { success: true, message: `Decreto "${policy.name}" promulgado com sucesso!` };
    } else {
      // Revogação de Política com Reversão Integral dos Efeitos
      setState(prev => {
        const p = prev.countries[prev.playerCountryId];
        const eff = policy.effects;
        const newPolicies = p.activePolicies.filter(id => id !== policyId);

        let newGdpGrowth = p.gdpGrowth - (eff.gdpGrowthDelta || 0);
        let newInflation = Math.max(0.1, p.inflation - (eff.inflationDelta || 0));
        let newStability = Math.min(100, Math.max(0, p.stability - (eff.stabilityDelta || 0)));
        let newApproval = Math.min(100, Math.max(0, p.approvalRating - (eff.approvalDelta || 0)));
        let newCorruption = Math.min(100, Math.max(0, p.corruption - (eff.corruptionDelta || 0)));
        let newPressFreedom = Math.min(100, Math.max(0, (p.pressFreedom || 50) - (eff.pressFreedomDelta || 0)));
        let newCivilLiberties = Math.min(100, Math.max(0, (p.civilLiberties || 50) - (eff.civilLibertiesDelta || 0)));

        const newFactions = { ...p.factions };
        if (eff.factionApproval) {
          for (const [fKey, delta] of Object.entries(eff.factionApproval)) {
            const key = fKey as keyof typeof newFactions;
            if (newFactions[key]) {
              newFactions[key] = {
                ...newFactions[key],
                approval: Math.min(100, Math.max(0, newFactions[key].approval - (delta || 0))),
              };
            }
          }
        }

        if (eff.factionInfluence) {
          for (const [fKey, delta] of Object.entries(eff.factionInfluence)) {
            const key = fKey as keyof typeof newFactions;
            if (newFactions[key]) {
              newFactions[key] = {
                ...newFactions[key],
                influence: Math.min(100, Math.max(10, newFactions[key].influence - (delta || 0))),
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
              pressFreedom: newPressFreedom,
              civilLiberties: newCivilLiberties,
              factions: newFactions,
            },
          },
        };
      });
      showToast('warning', 'Lei Revogada', `Política "${policy.name}" revogada e seus efeitos foram revertidos.`);
      return { success: true, message: `Política "${policy.name}" revogada pelo governo.` };
    }
  };

  const triggerDiplomaticAction = (action: DiplomaticActionType, targetId: string): { success: boolean; message: string } => {
    const player = state.countries[state.playerCountryId];
    const target = state.countries[targetId];
    if (!player || !target) return { success: false, message: 'País de destino inválido.' };

    const currentRelation = state.relations[player.id]?.[target.id] ?? 0;
    const dateLabel = `${state.gameDate.month}/${state.gameDate.year}`;
    const result = executeDiplomaticAction(
      action,
      player,
      target,
      currentRelation,
      state.alliances,
      state.bilateralRelations,
      dateLabel
    );

    if (result.success) {
      setState(prev => {
        let updatedCountries = {
          ...prev.countries,
          [player.id]: result.updatedPlayerCountry,
          [target.id]: result.updatedTargetCountry,
        };

        const newRelations = { ...prev.relations };
        if (!newRelations[player.id]) newRelations[player.id] = {};
        if (!newRelations[target.id]) newRelations[target.id] = {};
        newRelations[player.id][target.id] = result.newRelationScore;
        newRelations[target.id][player.id] = result.newRelationScore;

        const newBilateral = prev.bilateralRelations ? { ...prev.bilateralRelations } : initializeBilateralRelations(prev.countries, newRelations);
        if (result.updatedBilateralRelation) {
          if (!newBilateral[player.id]) newBilateral[player.id] = {};
          if (!newBilateral[target.id]) newBilateral[target.id] = {};
          newBilateral[player.id][target.id] = { ...result.updatedBilateralRelation };
          newBilateral[target.id][player.id] = {
            ...result.updatedBilateralRelation,
            targetId: player.id,
          };
        }

        const newDiplomaticLog = [...(prev.diplomaticLog || [])];
        if (result.logEntry) {
          newDiplomaticLog.unshift(result.logEntry);
        }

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

        // Trigger Collective Defense if player declares war on a defender with defensive alliances or pacts
        if (action === 'DECLARE_WAR') {
          const cdResult = triggerCollectiveDefense(
            player.id,
            target.id,
            updatedCountries,
            prev.alliances,
            newBilateral
          );
          updatedCountries = cdResult.updatedCountries;
          for (const alert of cdResult.alerts) {
            newNews.unshift({
              id: `news_cd_${Date.now()}_${Math.random()}`,
              month: prev.gameDate.month,
              year: prev.gameDate.year,
              headline: alert,
              category: 'Guerra',
              importance: 'Crítica',
            });
          }
          if (cdResult.logEntries.length > 0) {
            newDiplomaticLog.unshift(...cdResult.logEntries);
          }
        }

        return {
          ...prev,
          countries: updatedCountries,
          relations: newRelations,
          bilateralRelations: newBilateral,
          diplomaticLog: newDiplomaticLog,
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

  const joinAlliance = (allianceId: string): { success: boolean; message: string } => {
    const result = requestJoinAlliance(
      allianceId,
      state.playerCountryId,
      state.alliances,
      state.countries,
      state.relations
    );

    if (result.success) {
      setState(prev => {
        const newDiplomaticLog = [...(prev.diplomaticLog || [])];
        if (result.logEntry) newDiplomaticLog.unshift(result.logEntry);
        return {
          ...prev,
          alliances: result.updatedAlliances,
          countries: result.updatedCountries,
          diplomaticLog: newDiplomaticLog,
        };
      });
      showToast('success', 'Adesão Ratificada', result.message, 'treaty');
    } else {
      showToast('error', 'Adesão Negada', result.message);
    }
    return { success: result.success, message: result.message };
  };

  const leaveAlliance = (allianceId: string): { success: boolean; message: string } => {
    const result = requestLeaveAlliance(
      allianceId,
      state.playerCountryId,
      state.alliances,
      state.countries
    );

    if (result.success) {
      setState(prev => {
        const newDiplomaticLog = [...(prev.diplomaticLog || [])];
        if (result.logEntry) newDiplomaticLog.unshift(result.logEntry);
        return {
          ...prev,
          alliances: result.updatedAlliances,
          countries: result.updatedCountries,
          diplomaticLog: newDiplomaticLog,
        };
      });
      showToast('warning', 'Desfiliação Concluída', result.message);
    } else {
      showToast('error', 'Erro ao Desfiliar', result.message);
    }
    return { success: result.success, message: result.message };
  };


  const orderMilitaryUnit = (unitType: MilitaryUnitType) => {
    const player = state.countries[state.playerCountryId];
    if (!player) return { success: false, message: 'Jogador inválido.' };

    const result = orderMilitaryProcurement(player, unitType, state.turnCount);
    if (result.success) {
      setState(prev => ({
        ...prev,
        countries: {
          ...prev.countries,
          [prev.playerCountryId]: result.updatedCountry,
        },
      }));
      showToast('success', 'Contrato Militar Firmado', result.message, 'war');
    } else {
      showToast('error', 'Contrato Negado', result.message);
    }
    return { success: result.success, message: result.message };
  };

  const cancelMilitaryContract = (contractId: string) => {
    const player = state.countries[state.playerCountryId];
    if (!player) return { success: false, message: 'Jogador inválido.' };

    const result = cancelMilitaryProcurement(player, contractId);
    if (result.success) {
      setState(prev => ({
        ...prev,
        countries: {
          ...prev.countries,
          [prev.playerCountryId]: result.updatedCountry,
        },
      }));
      showToast('warning', 'Contrato Cancelado', result.message);
    } else {
      showToast('error', 'Erro ao Cancelar', result.message);
    }
    return { success: result.success, message: result.message };
  };

  const buyMilitaryUnit = (unitType: MilitaryUnitType) => {
    return orderMilitaryUnit(unitType);
  };

  const setMilitaryDoctrine = (doctrine: Country['armedForces']['doctrine']) => {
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
            armedForces: {
              ...player.armedForces,
              doctrine,
            },
          },
        },
      };
    });
    showToast('info', 'Doutrina Militar Reestruturada', `Nova diretriz estratégica das Forças Armadas: ${doctrine}.`);
  };

  const setNuclearDoctrine = (doctrine: 'NFU' | 'MAD' | 'PREEMPTIVE') => {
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
            armedForces: {
              ...player.armedForces,
              nuclearDoctrine: doctrine,
            },
          },
        },
      };
    });
    const label = doctrine === 'NFU' ? 'Não Primeiro Uso (NFU)' : doctrine === 'MAD' ? 'Destruição Mútua Assegurada (MAD)' : 'Ataque Preventivo';
    showToast('warning', 'Doutrina Nuclear Atualizada', `Diretriz da Tríade Nuclear definida para: ${label}.`);
  };

  const launchNuclearStrike = (targetId: string, strikeType: 'TACTICAL' | 'STRATEGIC') => {
    const player = state.countries[state.playerCountryId];
    const target = state.countries[targetId];
    if (!player || !target) return { success: false, message: 'Alvo ou atacante inválido.' };

    if (player.armedForces.nuclearWarheads <= 0) {
      showToast('error', 'Sem Ogivas', 'Sua nação não possui ogivas nucleares operacionais.');
      return { success: false, message: 'Sem ogivas nucleares disponíveis.' };
    }

    soundManager.playWarning();
    const result = executeNuclearStrike(player, target, strikeType);
    if (result.success) {
      setState(prev => {
        const newRelations = { ...prev.relations };
        for (const cId of Object.keys(prev.countries)) {
          if (cId !== player.id) {
            if (!newRelations[cId]) newRelations[cId] = {};
            newRelations[cId][player.id] = -100;
            if (!newRelations[player.id]) newRelations[player.id] = {};
            newRelations[player.id][cId] = Math.max(-100, (newRelations[player.id][cId] || 0) - 50);
          }
        }

        const newNews = [...prev.newsFeed];
        newNews.unshift({
          id: `news_nuc_${Date.now()}`,
          month: prev.gameDate.month,
          year: prev.gameDate.year,
          headline: result.newsHeadline,
          countryId: targetId,
          category: 'Guerra',
          importance: 'Crítica',
        });

        return {
          ...prev,
          countries: {
            ...prev.countries,
            [player.id]: result.updatedAttacker,
            [target.id]: result.updatedTarget,
          },
          relations: newRelations,
          newsFeed: newNews,
        };
      });

      showToast('error', result.secondStrikeExecuted ? 'Guerra Nuclear Total (MAD)' : 'Ataque Nuclear Concluído', result.message, 'war');
    } else {
      showToast('error', 'Ordem Cancelada', result.message);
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
              approval: Math.min(100, Math.max(0, newFactions[key].approval + (Number(delta) || 0))),
            };
          }
        }
      }

      if (eff.factionInfluenceDelta) {
        for (const [fKey, delta] of Object.entries(eff.factionInfluenceDelta)) {
          const key = fKey as keyof typeof newFactions;
          if (newFactions[key]) {
            newFactions[key] = {
              ...newFactions[key],
              influence: Math.min(100, Math.max(10, newFactions[key].influence + (Number(delta) || 0))),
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

      const newArmedForces = { ...player.armedForces };
      if (eff.readinessDelta) {
        newArmedForces.readiness = Math.min(100, Math.max(0, newArmedForces.readiness + eff.readinessDelta));
      }
      if (eff.militaryCasualties) {
        newArmedForces.activePersonnel = Math.max(1000, newArmedForces.activePersonnel - eff.militaryCasualties);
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
            armedForces: newArmedForces,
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

  const renegotiateBilateralTrade = (
    dealId: string,
    updates: {
      monthlyAmount?: number;
      agreedPricePerUnit?: number;
      currency?: TradeCurrency;
      durationMonths?: number;
      isAutoRenew?: boolean;
    }
  ) => {
    soundManager.playClick();
    const res = engineRenegotiateTradeDeal(state, dealId, updates);
    if (res.success) {
      setState(res.updatedState);
      showToast('success', 'Tratado Comercial Renegociado', res.message, 'treaty');
    } else {
      showToast('error', 'Renegociação Rejeitada', res.message);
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
      showToast('error', 'Falha ao Importar', 'O arquivo selecionado não é um save válido de Pax Nulla.');
      return false;
    }
  };

  const saveGame = (): boolean => {
    const success = saveGameToStorage(state);
    if (success) {
      refreshSaveSlots();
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

  const saveToSlot = useCallback((slotId: string, customName?: string): boolean => {
    soundManager.playClick();
    const success = saveGameToSlot(slotId, customName, state);
    if (success) {
      refreshSaveSlots();
      setHasSavedGameSlot(true);
      showToast('success', 'Jogo Salvo', `Partida gravada no slot "${customName || slotId}".`);
    } else {
      showToast('error', 'Falha ao Salvar', 'Não foi possível gravar no slot especificado.');
    }
    return success;
  }, [state, refreshSaveSlots, showToast]);

  const loadFromSlot = useCallback((slotId: string): boolean => {
    soundManager.playClick();
    const loaded = loadGameFromSlot(slotId);
    if (loaded) {
      setState(loaded);
      setHasSavedGameSlot(true);
      showToast('success', 'Partida Carregada', `Retomando mandato de ${loaded.countries[loaded.playerCountryId]?.name || 'seu país'}.`);
      return true;
    }
    showToast('error', 'Erro ao Carregar', 'Slot corrompido ou inexistente.');
    return false;
  }, [showToast]);

  const deleteSlot = useCallback((slotId: string): boolean => {
    soundManager.playClick();
    const success = deleteSaveSlot(slotId);
    if (success) {
      refreshSaveSlots();
      showToast('info', 'Slot Removido', `O arquivo do slot ${slotId} foi excluído.`);
    }
    return success;
  }, [refreshSaveSlots, showToast]);

  const quickSave = useCallback((): boolean => {
    soundManager.playClick();
    const success = performQuickSave(state);
    if (success) {
      refreshSaveSlots();
      setHasSavedGameSlot(true);
      showToast('success', 'Quicksave Efetuado', `Partida salva rapidamente (Turno #${state.turnCount}).`);
    } else {
      showToast('error', 'Erro no Quicksave', 'Falha ao salvar partida.');
    }
    return success;
  }, [state, refreshSaveSlots, showToast]);

  const quickLoad = useCallback((): boolean => {
    soundManager.playClick();
    const loaded = loadQuickSave();
    if (loaded) {
      setState(loaded);
      showToast('success', 'Quickload Concluído', `Partida retomada no turno #${loaded.turnCount}.`);
      return true;
    }
    showToast('warning', 'Sem Quicksave', 'Nenhum salvamento rápido anterior encontrado.');
    return false;
  }, [showToast]);

  const fastForwardTurns = async (
    months: number, 
    onProgress?: (current: number, total: number) => void, 
    untilEvent: boolean = false
  ): Promise<{ turnsAdvanced: number; stoppedEarly: boolean; reason?: string; finalPlayer?: Country }> => {
    setIsFastForwarding(true);
    fastForwardCancelRef.current = false;

    let currentState = state;
    let count = 0;
    let stopReason: string | undefined;

    for (let i = 0; i < months; i++) {
      if (fastForwardCancelRef.current) {
        stopReason = 'Simulação interrompida manualmente pelo jogador.';
        break;
      }

      currentState = advanceGameTurn(currentState);
      count++;
      onProgress?.(count, months);

      // Check safety pause conditions
      const playerCountry = currentState.countries[currentState.playerCountryId];
      if (currentState.gameOver || currentState.victory) {
        stopReason = currentState.endGameReason || 'Fim da simulação atingido.';
        break;
      }
      if (currentState.currentEvent) {
        stopReason = `Crise Geopolítica: "${currentState.currentEvent.title}".`;
        break;
      }
      if (playerCountry) {
        if (playerCountry.treasury <= 0) {
          stopReason = 'Alerta de Tesouro Esgotado: Reservas líquidas chegaram a zero!';
          break;
        }
        if (playerCountry.stability <= 20) {
          stopReason = 'Alerta Crítico de Estabilidade: Risco imediato de golpe ou revolução!';
          break;
        }
        if (playerCountry.electionInMonths === 48) {
          stopReason = 'Pleito Eleitoral Realizado: Nova legislatura/mandato iniciado.';
          break;
        }
      }

      if (untilEvent && i >= 1 && (currentState.currentEvent || (playerCountry && playerCountry.electionInMonths && playerCountry.electionInMonths <= 1))) {
        stopReason = 'Ponto de decisão eleitoral ou crise detectado.';
        break;
      }

      // Small yield to let React render progress
      await new Promise(res => setTimeout(res, 40));
    }

    setState(currentState);
    if (autoSaveFrequency !== 'off') {
      performAutoSave(currentState);
    }
    refreshSaveSlots();
    setIsFastForwarding(false);

    return {
      turnsAdvanced: count,
      stoppedEarly: Boolean(stopReason),
      reason: stopReason,
      finalPlayer: currentState.countries[currentState.playerCountryId],
    };
  };

  const stopFastForward = useCallback(() => {
    fastForwardCancelRef.current = true;
    setIsFastForwarding(false);
  }, []);

  const resetGame = () => {
    soundManager.playClick();
    const init = createInitialState('BRA');
    init.activeAlerts = detectGameAlerts(init);
    setState(init);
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
        joinAlliance,
        leaveAlliance,
        voteUNResolution,
        proposeUNResolution,

        dismissBattleReport,
        buyMilitaryUnit,
        orderMilitaryUnit,
        cancelMilitaryContract,
        setMilitaryDoctrine,
        setNuclearDoctrine,
        launchNuclearStrike,
        setDefcon,
        setMobilization,
        handleEventChoice,
        dismissTurnDebrief,
        setMapLayer,
        buySpotResource,
        sellSpotResource,
        proposeBilateralTrade,
        renegotiateBilateralTrade,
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
        activeAlerts,
        dismissAlert,
        saveSlots,
        refreshSaveSlots,
        saveToSlot,
        loadFromSlot,
        deleteSlot,
        quickSave,
        quickLoad,
        autoSaveFrequency,
        setAutoSaveFrequency,
        simulationSpeed,
        setSimulationSpeed,
        pauseOnCrisis,
        setPauseOnCrisis,
        isFastForwarding,
        fastForwardTurns,
        stopFastForward,
        isAlertDrawerOpen,
        setIsAlertDrawerOpen,
        isFastForwardModalOpen,
        setIsFastForwardModalOpen,
        isGuideModalOpen,
        setIsGuideModalOpen,
        masterVolume,
        setMasterVolume,
        sfxVolume,
        setSfxVolume,
        activeTab,
        setActiveTab,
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
