export type PolicyCategory = 'Economia' | 'Defesa' | 'Sociedade' | 'Energia' | 'Governança';

export interface PolicyEffects {
  gdpGrowthDelta?: number;       // Impacto em pontos percentuais (+0.5%)
  inflationDelta?: number;       // Impacto na inflação (+0.3%)
  stabilityDelta?: number;       // Impacto na estabilidade (+5)
  approvalDelta?: number;        // Impacto na aprovação geral (+3)
  corruptionDelta?: number;      // Impacto na corrupção (-5)
  pressFreedomDelta?: number;
  civilLibertiesDelta?: number;
  factionApproval?: {
    oligarchs?: number;
    workers?: number;
    military?: number;
    youth?: number;
    conservatives?: number;
    bureaucracy?: number;
  };
  factionInfluence?: {
    oligarchs?: number;
    workers?: number;
    military?: number;
    youth?: number;
    conservatives?: number;
    bureaucracy?: number;
  };
  budgetCostAnnual?: number;     // Custo anual em $B
}

export interface Policy {
  id: string;
  name: string;
  category: PolicyCategory;
  description: string;
  lore: string;
  upfrontCost: number;           // Custo inicial para decretar ($B)
  annualCost: number;            // Custo anual recorrente ($B)
  effects: PolicyEffects;
  isEnacted?: boolean;
  requiredStability?: number;
  incompatibleWith?: string[];
}
