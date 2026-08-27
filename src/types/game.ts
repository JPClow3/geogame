import { Country } from './country';
import { Alliance, UNResolution } from './diplomacy';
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

export interface BattleReport {
  id: string;
  dateLabel: string;
  attackerId: string;
  defenderId: string;
  attackerWon: boolean;
  attackerLosses: { personnel: number; divisions: number; airWings: number };
  defenderLosses: { personnel: number; divisions: number; airWings: number };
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
  commodityAlerts?: string[];
  chokepointEvents?: string[];
  recentBattles?: BattleReport[];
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
  alliances: Record<string, Alliance>;
  unResolutions: UNResolution[];
  policies: Policy[];
  activeEventsQueue: GameEvent[];
  currentEvent: GameEvent | null;
  newsFeed: NewsFeedItem[];
  history: TurnHistoryPoint[];
  turnDebrief: TurnDebrief | null;
  activeBattleReport: BattleReport | null;
  tradeState: TradeState;
  gameOver: boolean;
  victory: boolean;
  endGameReason: string | null;
  selectedMapLayer: 'diplomacy' | 'alliances' | 'economy' | 'military' | 'stability' | 'trade';
}

