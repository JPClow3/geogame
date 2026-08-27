export type CommodityId = 
  | 'oil'
  | 'gas'
  | 'rareEarths'
  | 'criticalMinerals'
  | 'techChips'
  | 'agriculture'
  | 'uranium'
  | 'heavyMachinery'
  | 'pharmaceuticals'
  | 'greenTech'
  | 'fertilizers';

export type ChokepointId = 
  | 'hormuz'
  | 'malacca'
  | 'suez'
  | 'panama'
  | 'taiwanStrait'
  | 'bosphorus'
  | 'baltic';

export type ChokepointStatus = 'open' | 'restricted' | 'blockaded' | 'high_risk';

export type TradeCurrency = 'USD' | 'LOCAL_BRICS';

export interface CommodityInfo {
  id: CommodityId;
  name: string;
  category: 'Energia' | 'Minerais & Metais' | 'Tecnologia' | 'Alimentos & Bio' | 'Indústria';
  unit: string;
  basePrice: number;       // Preço base de referência em USD
  description: string;
  color: string;
  iconName: string;
  strategicImportance: 'Crítica' | 'Alta' | 'Média';
  impactDescription: string;
}

export interface CommodityPriceHistory {
  dateLabel: string;
  month: number;
  year: number;
  price: number;
}

export interface CommodityMarketData {
  commodityId: CommodityId;
  currentPrice: number;       // Preço spot atual por unidade
  basePrice: number;
  priceHistory: CommodityPriceHistory[];
  globalProduction: number;   // Oferta agregada global por mês
  globalConsumption: number;  // Demanda agregada global por mês
  priceChangePercent: number; // Variação em relação ao mês anterior
  shockFactor: number;        // Multiplicador de choque de guerra/sanções
}

export interface CountryResourceProfile {
  commodityId: CommodityId;
  production: number;         // Produção mensal (em unidades/mês)
  consumption: number;        // Consumo doméstico mensal
  stockpile: number;          // Reserva estratégica atual
  maxStockpile: number;       // Capacidade máxima de armazenamento
  exportSurplus: number;      // Saldo líquido (produção - consumo)
  importDependency: number;   // % de dependência de importações externas (0 a 100)
}

export interface BilateralTradeDeal {
  id: string;
  exporterId: string;
  importerId: string;
  commodityId: CommodityId;
  monthlyAmount: number;      // Unidades por mês
  agreedPricePerUnit: number; // Preço fixo acordado em USD
  currency: TradeCurrency;
  durationMonths: number;
  remainingMonths: number;
  isAutoRenew: boolean;
  status: 'active' | 'suspended_embargo' | 'suspended_blockade' | 'broken';
}

export interface TargetedEmbargo {
  id: string;
  initiatorCountryId: string;
  targetCountryId: string;
  commodityId: CommodityId;
  createdAtTurn: number;
}

export interface ChokepointState {
  id: ChokepointId;
  name: string;
  region: string;
  coordinates: { x: number; y: number; lat: number; lng: number };
  sovereignControllers: string[]; // Países com soberania geográfica ou bases no estreito
  status: ChokepointStatus;
  transitSecurity: number;       // 0 a 100% de segurança da navegação
  transitFeePerUnit: number;     // Tarifa de pedágio aduaneiro por trânsito ($B)
  patrollingNavies: Record<string, { fleets: number; submarines: number }>; // Forças navais por país
  blockadedAgainst: string[];    // Países alvo de bloqueio naval ativo
  criticalCommodities: CommodityId[];
  reroutingCostMultiplier: number; // Sobrecusto de frete se fechado (ex: 1.45 = +45%)
  description: string;
}

export interface IndustrialFacility {
  id: string;
  countryId: string;
  name: string;
  type: 'semiconductor_fab' | 'oil_rig' | 'lithium_refinery' | 'grain_silo' | 'nuclear_enrichment' | 'green_megafarm' | 'steel_mill' | 'pharma_complex' | 'fertilizer_plant';
  commodityId: CommodityId;
  costTreasury: number;
  totalMonths: number;
  monthsRemaining: number;
  isCompleted: boolean;
  monthlyOutputBoost: number;
  stockpileCapacityBoost: number;
  maintenanceCost: number;     // $B por ano
}

export interface TradeState {
  commodityMarkets: Record<CommodityId, CommodityMarketData>;
  chokepoints: Record<ChokepointId, ChokepointState>;
  activeBilateralDeals: Record<string, BilateralTradeDeal>;
  globalFreightCostIndex: number; // 100 = normal, sobrecusto por estreitos bloqueados
}
