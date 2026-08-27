import { Country } from './country';
import { Alliance, BilateralRelation, DiplomaticLogEntry, UNResolution } from './diplomacy';
import { GameEvent, NewsFeedItem } from './events';
import { Policy } from './politics';
import { TradeState } from './trade';

export interface GameDate {
  month: number; // 1 to 12
  year: number;  // starts at 2026
}

export type GameDifficulty = 'Normal' | 'Realista' | 'Crise Global';

export interface Scenario {
  id: string;
  name: string;
  tagline: string;
  year: number;
  description: string;
  lore: string;
  difficulty: GameDifficulty;
  iconName: string;
  recommendedCountries: string[];
  initialDefconModifier?: number;
  initialInflationModifier?: number;
  initialCommodityShock?: Record<string, number>;
  initialChokepointStatus?: Record<string, 'open' | 'restricted' | 'blockaded' | 'high_risk'>;
  specialVictoryCondition?: string;
}

export interface TurnHistoryPoint {
  dateLabel: string;
  month: number;
  year: number;
  gdp: number;
  treasury: number;
  publicDebt: number;
  inflation: number;
  stability: number;
  approval: number;
  militaryPower: number;
}

export interface BattleLosses {
  personnel: number;
  divisions: number;
  airWings: number;
  navalFleets?: number;
  submarines?: number;
  aircraftCarriers?: number;
}

export interface TheaterOutcomes {
  airSuperiority: 'attacker' | 'defender' | 'contested';
  navalSuperiority: 'attacker' | 'defender' | 'none' | 'inapplicable';
  landOutcome: 'attacker_advance' | 'defender_repelled' | 'stalemate';
}

export interface BattleReport {
  id: string;
  dateLabel: string;
  attackerId: string;
  defenderId: string;
  attackerWon: boolean;
  attackerLosses: BattleLosses;
  defenderLosses: BattleLosses;
  theaterOutcomes?: TheaterOutcomes;
  territoryShiftPercent: number;
  report: string;
}

export interface TurnDebrief {
  turnNumber: number;
  date: GameDate;
  revenue: number;
  expenses: number;
  netBalance: number;
  tradeRevenue?: number;
  tradeExpenses?: number;
  tradeNetBalance?: number;
  gdpChange: number;
  inflationChange: number;
  stabilityChange: number;
  approvalChange: number;
  keyEvents: string[];
  diplomaticUpdates: string[];
  procurementDeliveries?: string[];
  nuclearAlerts?: string[];
  commodityAlerts?: string[];
  chokepointEvents?: string[];
  recentBattles?: BattleReport[];
}

export type AlertSeverity = 'critical' | 'warning' | 'info';
export type AlertCategory = 'election' | 'economy' | 'resource' | 'military' | 'stability' | 'diplomacy';

export interface GameAlert {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  category: AlertCategory;
  deadlineInMonths?: number;
  metricValue?: number;
  metricTarget?: number;
  targetTab?: 'overview' | 'politics' | 'economy' | 'trade' | 'military' | 'diplomacy' | 'intel';
  timestampTurn: number;
}

export interface GameState {
  isStarted: boolean;
  gameDate: GameDate;
  turnCount: number;
  playerCountryId: string;
  selectedScenarioId: string;
  difficulty: GameDifficulty;
  countries: Record<string, Country>;
  relations: Record<string, Record<string, number>>; // [fromCountryId][toCountryId] = score (-100 to +100)
  bilateralRelations?: Record<string, Record<string, BilateralRelation>>;
  diplomaticLog?: DiplomaticLogEntry[];
  alliances: Record<string, Alliance>;
  unResolutions: UNResolution[];
  policies: Policy[];
  activeEventsQueue: GameEvent[];
  currentEvent: GameEvent | null;
  newsFeed: NewsFeedItem[];
  history: TurnHistoryPoint[];
  turnDebrief: TurnDebrief | null;
  activeBattleReport: BattleReport | null;
  /** Abstract share of a country's pre-war territory kept under government control. */
  territoryControl?: Record<string, number>;
  /** Turn on which each bilateral war began, keyed by a stable sorted pair. */
  warStartTurns?: Record<string, number>;
  /** Recently surfaced event ids used to prevent repetitive crisis cards. */
  eventHistory?: string[];
  tradeState: TradeState;
  activeAlerts?: GameAlert[];
  gameOver: boolean;
  victory: boolean;
  endGameReason: string | null;
  selectedMapLayer: 'diplomacy' | 'alliances' | 'economy' | 'military' | 'stability' | 'trade';
}

