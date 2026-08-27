export type EventCategory = 
  | 'Geopolítica'
  | 'Economia'
  | 'Conflito'
  | 'Crise Interna'
  | 'Tecnologia'
  | 'Energia'
  | 'Espionagem'
  | 'Sociedade'
  | 'Comércio'
  | 'Agricultura';


export interface EventEffect {
  treasuryDelta?: number;
  publicDebtDelta?: number;
  stabilityDelta?: number;
  approvalDelta?: number;
  gdpGrowthDelta?: number;
  inflationDelta?: number;
  defconDelta?: number;
  relationsDelta?: Record<string, number>; // CountryId -> delta
  factionDelta?: {
    oligarchs?: number;
    workers?: number;
    military?: number;
    youth?: number;
    conservatives?: number;
    bureaucracy?: number;
  };
  factionInfluenceDelta?: {
    oligarchs?: number;
    workers?: number;
    military?: number;
    youth?: number;
    conservatives?: number;
    bureaucracy?: number;
  };
  newsHeadline?: string;
  militaryCasualties?: number;
  readinessDelta?: number;
}

export interface EventChoice {
  id: string;
  text: string;
  description: string;
  effects: EventEffect;
  requirements?: {
    minTreasury?: number;
    minStability?: number;
    minMilitaryPower?: number;
  };
}

export interface GameEvent {
  id: string;
  title: string;
  category: EventCategory;
  description: string;
  lore: string;
  sourceCountryId?: string;
  involvedCountryIds?: string[];
  choices: EventChoice[];
  urgency: 'Crítica' | 'Alta' | 'Média';
  icon?: string;
}

export interface NewsFeedItem {
  id: string;
  month: number;
  year: number;
  headline: string;
  category: 'Urgente' | 'Diplomacia' | 'Guerra' | 'Economia' | 'Global' | 'Inteligência';
  countryId?: string;
  importance: 'Normal' | 'Alta' | 'Crítica';
}
