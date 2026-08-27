export type RegimeType = 'Democracia' | 'Semi-Democracia' | 'Autocracia' | 'Monarquia' | 'Junta Militar';

export type CreditRating = 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'D';

export type MobilizationLevel = 'Paz' | 'Prontidão' | 'Parcial' | 'Geral';

export type NuclearStatus = 'Nenhum' | 'Latente' | 'Potência Nuclear';

export interface TaxRates {
  incomeTax: number;      // Imposto de Renda (%)
  corporateTax: number;   // Imposto Corporativo (%)
  vat: number;            // Imposto sobre Consumo (IVA/ICMS) (%)
  tariffs: number;        // Tarifas de Importação (%)
  carbonTax: number;      // Taxa de Carbono ($/tonelada ou %)
}

export interface BudgetExpenses {
  defense: number;        // Defesa ($B/ano)
  healthcare: number;     // Saúde ($B/ano)
  education: number;      // Educação ($B/ano)
  infrastructure: number; // Infraestrutura & Transporte ($B/ano)
  socialSafety: number;   // Previdência & Auxílios ($B/ano)
  researchTech: number;   // Ciência, Tecnologia & Espaço ($B/ano)
  intelligence: number;   // Inteligência & Cibersegurança ($B/ano)
  greenTransition: number;// Transição Energética & Clima ($B/ano)
}

export interface StrategicResources {
  oil: number;          // -100 a +100 (balanço energético petroquímico)
  gas: number;          // -100 a +100 (gás natural)
  agriculture: number;  // -100 a +100 (soberania alimentar)
  minerals: number;     // -100 a +100 (minerais críticos / terras raras)
  techChips: number;    // -100 a +100 (semicondutores e alta tecnologia)
}

export interface FactionState {
  approval: number;     // 0 a 100
  influence: number;    // 0 a 100
  name: string;
  description: string;
}

export interface CountryFactions {
  oligarchs: FactionState;     // Elites Financeiras & Indústria
  workers: FactionState;       // Classe Trabalhadora & Sindicatos
  military: FactionState;      // Forças Armadas & Falcões
  youth: FactionState;         // Juventude, Universitários & Progressistas
  conservatives: FactionState; // Conservadores & Religiosos
  bureaucracy: FactionState;   // Serviço Público & Mídia Estatal
}

export type MilitaryUnitType =
  | 'division'
  | 'airWing'
  | 'navalFleet'
  | 'submarine'
  | 'carrier'
  | 'airDefense'
  | 'cyber';

export interface MilitaryProcurementContract {
  id: string;
  countryId: string;
  unitType: MilitaryUnitType;
  name: string;
  costTreasury: number;
  costBudgetAnnual: number;
  totalMonths: number;
  monthsRemaining: number;
  quantity: number;
  orderedTurn?: number;
}

export interface ArmedForces {
  activePersonnel: number;    // Efetivo ativo
  reservePersonnel: number;   // Reservistas
  armyDivisions: number;      // Divisões mecanizadas / blindadas
  navalFleets: number;        // Navios de guerra principais (fragatas/destróieres)
  aircraftCarriers: number;   // Porta-aviões / Porta-helicópteros
  submarines: number;         // Submarinos convencionais e nucleares
  airWings: number;           // Esquadrões de caças e caças-bombardeiros
  airDefenseLevel: number;    // 1 a 5 (defesa antiaérea multicamada)
  nuclearWarheads: number;    // Ogivas nucleares operacionais
  nuclearStatus: NuclearStatus;
  nuclearDoctrine?: 'NFU' | 'MAD' | 'PREEMPTIVE';
  cyberPower: number;         // 1 a 100
  readiness: number;          // 0 a 100 (% prontidão de combate)
  doctrine: 'Defensiva' | 'Projeção Global' | 'Dissuasão Nuclear' | 'Guerra Híbrida';
}

import { 
  CommodityId, 
  CountryResourceProfile, 
  TargetedEmbargo, 
  TradeCurrency, 
  IndustrialFacility 
} from './trade';

export interface Country {
  id: string;                 // ISO-3 (ex: BRA, USA, CHN)
  name: string;               // Nome em Português
  formalName: string;         // Nome Oficial
  continent: string;
  flag: string;               // Emoji ou código de bandeira
  capital: string;
  leaderName: string;
  regimeType: RegimeType;

  // Demografia & Sociedade
  population: number;         // Habitantes
  hdi: number;                // 0 a 1.00
  unemployment: number;       // %
  lifeExpectancy: number;     // Anos

  // Macroeconomia
  gdp: number;                // PIB Nominal em Bilhões USD
  gdpGrowth: number;          // % anual estimado
  gdpPerCapita: number;       // USD
  inflation: number;          // % anual
  treasury: number;           // Reservas líquidas do Tesouro ($B)
  publicDebt: number;         // Dívida bruta ($B)
  debtToGdp: number;          // % da dívida em relação ao PIB
  creditRating: CreditRating; // Rating de crédito soberano
  interestRate: number;       // Taxa básica de juros (%)
  taxRates: TaxRates;
  budgetExpenses: BudgetExpenses;
  strategicResources: StrategicResources;
  resourceProfiles?: Record<CommodityId, CountryResourceProfile>;
  activeTradeDeals?: string[];
  targetedEmbargoes?: TargetedEmbargo[];
  tradeCurrencyPreference?: TradeCurrency;
  tradeBalanceMonthly?: number;
  industrialProjects?: IndustrialFacility[];
  currencyName: string;
  currencyStrength: number;   // 100 = base USD

  // Política Interna & Estabilidade
  stability: number;          // 0 a 100
  approvalRating: number;     // 0 a 100
  corruption: number;         // 0 a 100
  pressFreedom: number;       // 0 a 100
  civilLiberties: number;     // 0 a 100
  factions: CountryFactions;
  activePolicies: string[];   // IDs de decretos e leis aprovadas
  electionInMonths?: number;  // Meses até a próxima eleição

  // Forças Armadas & Defesa
  armedForces: ArmedForces;
  militaryProcurementQueue?: MilitaryProcurementContract[];
  defcon: 1 | 2 | 3 | 4 | 5;  // 1 = Guerra Nuclear Iminente, 5 = Paz Normal
  mobilization: MobilizationLevel;
  warExhaustion: number;      // 0 a 100
  atWarWith: string[];        // Array de IDs de países

  // Diplomacia & Alinhamentos
  alliances: string[];        // IDs de blocos (NATO, BRICS, EU, etc.)
  sanctionsImposedOn: string[]; // Países sancionados por esta nação
  sanctionsSufferedFrom: string[]; // Países que sancionaram esta nação
  foreignAidBudget: number;   // $B/ano de ajuda externa enviada
  unVetoPower: boolean;       // Membro Permanente do Conselho de Segurança da ONU
  influenceScore: number;     // Poder geopolítico global (0 a 100)
}
