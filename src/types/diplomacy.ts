export type DiplomaticActionType = 
  | 'IMPROVE_RELATIONS'
  | 'EXPEL_DIPLOMATS'
  | 'SIGN_FTA'
  | 'CANCEL_FTA'
  | 'DEFENSE_PACT'
  | 'NON_AGGRESSION'
  | 'SANCTION'
  | 'LIFT_SANCTION'
  | 'FOREIGN_AID'
  | 'COVERT_CYBER'
  | 'COVERT_ESPIONAGE'
  | 'COVERT_TECH_THEFT'
  | 'COVERT_DESTABILIZE'
  | 'COVERT_SABOTAGE'
  | 'DECLARE_WAR'
  | 'OFFER_PEACE';

export interface Alliance {
  id: string;
  name: string;
  acronym: string;
  type: 'Militar' | 'Econômico' | 'Político' | 'Energético';
  description: string;
  members: string[]; // ISO-3 codes
  leaderId?: string;
  color: string;
  iconName: string;
}

export type UNResolutionCategory = 'Paz' | 'Sanções' | 'Clima' | 'Não-Proliferação' | 'Comércio' | 'Direitos';
export type UNResolutionStatus = 'voting' | 'passed' | 'vetoed' | 'rejected';

export interface UNResolution {
  id: string;
  title: string;
  category: UNResolutionCategory;
  description: string;
  proposerId: string;
  targetCountryId?: string;
  status: UNResolutionStatus;
  votesFor: string[]; // Country IDs
  votesAgainst: string[];
  votesAbstain: string[];
  p5VetoedBy?: string; // Country ID of P5 vetoing member
  turnProposed: number;
  effectDescription: string;
  effects: {
    sanctionTarget?: boolean;
    forcePeaceTarget?: boolean;
    climateFundPaymentPerCountry?: number;
    globalTensionDelta?: number;
    gdpGrowthBoostAll?: number;
  };
}

export interface BilateralRelation {
  targetId: string;
  score: number;             // -100 (Inimigo Declarado) a +100 (Aliado Incondicional)
  treaties: string[];        // ['FTA', 'DEFENSE_PACT', 'NON_AGGRESSION', etc.]
  tradeVolume: number;       // $B por ano
  intelNetworkLevel: number; // 0 a 100
  embargo: boolean;
  historicalGrievances: string[];
}

export interface DiplomaticLogEntry {
  id: string;
  date: string;
  actorId: string;
  targetId: string;
  action: DiplomaticActionType;
  details: string;
  impact: number;
}

