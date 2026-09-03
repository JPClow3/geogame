import { GameState } from '../types/game';
import { Country } from '../types/country';
import { 
  CommodityId, 
  CommodityMarketData, 
  TradeState, 
  BilateralTradeDeal, 
  ChokepointId, 
  ChokepointStatus,
  IndustrialFacility,
  TradeCurrency
} from '../types/trade';
import { COMMODITIES_CATALOG } from '../data/commodities';
import { INITIAL_CHOKEPOINTS } from '../data/chokepoints';
import { createCountryResourceProfiles } from '../data/resourceInitializer';


export function initializeTradeState(countries: Record<string, Country>): TradeState {
  const commodityMarkets: Record<CommodityId, CommodityMarketData> = {} as any;

  const commodityIds = Object.keys(COMMODITIES_CATALOG) as CommodityId[];

  for (const cId of commodityIds) {
    const info = COMMODITIES_CATALOG[cId];
    let totalProd = 0;
    let totalCons = 0;

    for (const c of Object.values(countries)) {
      const profile = c.resourceProfiles?.[cId];
      if (profile) {
        totalProd += profile.production;
        totalCons += profile.consumption;
      }
    }

    const priceHistory = [];
    const baseP = info.basePrice;
    for (let i = 11; i >= 0; i--) {
      const month = ((12 - i - 1) % 12) + 1;
      const year = 2025 + Math.floor((12 - i - 1) / 12);
      const variance = 1 + (Math.sin(i) * 0.08) + (Math.random() * 0.04 - 0.02);
      priceHistory.push({
        dateLabel: `Mês ${month}/${year}`,
        month,
        year,
        price: +(baseP * variance).toFixed(2),
      });
    }

    commodityMarkets[cId] = {
      commodityId: cId,
      currentPrice: baseP,
      basePrice: baseP,
      priceHistory,
      globalProduction: totalProd || 5000,
      globalConsumption: totalCons || 5000,
      priceChangePercent: 0,
      shockFactor: 1.0,
    };
  }

  // Acordos bilaterais iniciais autênticos
  const activeBilateralDeals: Record<string, BilateralTradeDeal> = {
    deal_init_1: {
      id: 'deal_init_1',
      exporterId: 'SAU',
      importerId: 'USA',
      commodityId: 'oil',
      monthlyAmount: 30,
      agreedPricePerUnit: 80.0,
      currency: 'USD',
      durationMonths: 24,
      remainingMonths: 18,
      isAutoRenew: true,
      status: 'active',
    },
    deal_init_2: {
      id: 'deal_init_2',
      exporterId: 'BRA',
      importerId: 'CHN',
      commodityId: 'agriculture',
      monthlyAmount: 85,
      agreedPricePerUnit: 275.0,
      currency: 'LOCAL_BRICS',
      durationMonths: 36,
      remainingMonths: 30,
      isAutoRenew: true,
      status: 'active',
    },
    deal_init_3: {
      id: 'deal_init_3',
      exporterId: 'TWN',
      importerId: 'USA',
      commodityId: 'techChips',
      monthlyAmount: 50,
      agreedPricePerUnit: 16000.0,
      currency: 'USD',
      durationMonths: 24,
      remainingMonths: 14,
      isAutoRenew: true,
      status: 'active',
    },
    deal_init_4: {
      id: 'deal_init_4',
      exporterId: 'RUS',
      importerId: 'BRA',
      commodityId: 'fertilizers',
      monthlyAmount: 40,
      agreedPricePerUnit: 490.0,
      currency: 'LOCAL_BRICS',
      durationMonths: 24,
      remainingMonths: 20,
      isAutoRenew: true,
      status: 'active',
    },
  };

  return {
    commodityMarkets,
    chokepoints: JSON.parse(JSON.stringify(INITIAL_CHOKEPOINTS)),
    activeBilateralDeals,
    globalFreightCostIndex: 100,
  };
}

export function simulateGlobalTradeTurn(state: GameState): {
  updatedTradeState: TradeState;
  updatedCountries: Record<string, Country>;
  tradeAlerts: string[];
  chokepointEvents: string[];
  monthlyTradeRevenue: number;
  monthlyTradeExpenses: number;
} {
  const tradeState: TradeState = JSON.parse(JSON.stringify(state.tradeState || initializeTradeState(state.countries)));
  const updatedCountries: Record<string, Country> = JSON.parse(JSON.stringify(state.countries));
  const tradeAlerts: string[] = [];
  const chokepointEvents: string[] = [];

  const playerCountryId = state.playerCountryId;
  let playerTradeRevenue = 0;
  let playerTradeExpenses = 0;

  // 1. Processar Estreitos Marítimos e Segurança de Navegação
  let freightMultiplier = 1.0;
  for (const cp of Object.values(tradeState.chokepoints)) {
    // Calcular forças patrulhando
    let totalPatrolFleets = 0;
    for (const p of Object.values(cp.patrollingNavies)) {
      totalPatrolFleets += p.fleets;
    }

    // Se houver bloqueio ativo ou guerra entre controladores
    const hasBlockade = cp.blockadedAgainst.length > 0 || cp.status === 'blockaded';
    if (hasBlockade) {
      cp.status = 'blockaded';
      cp.transitSecurity = Math.max(10, cp.transitSecurity - 25);
      freightMultiplier += (cp.reroutingCostMultiplier - 1.0) * 0.6;
      chokepointEvents.push(`BLOQUEIO NAVAL NO ${cp.name.toUpperCase()}: Rotas marítimas interrompidas; sobrecusto de frete e desvios de navegação.`);
    } else if (totalPatrolFleets > 0) {
      cp.transitSecurity = Math.min(100, cp.transitSecurity + 5);
      if (cp.transitSecurity >= 90) cp.status = 'open';
    }

    // Cobrança de pedágios aduaneiros pelos controladores soberanos
    if (cp.status === 'open' && cp.transitFeePerUnit > 0) {
      for (const ctrlId of cp.sovereignControllers) {
        if (updatedCountries[ctrlId]) {
          const tollIncome = cp.transitFeePerUnit * 0.4; // $B
          updatedCountries[ctrlId].treasury += tollIncome;
          if (ctrlId === playerCountryId) {
            playerTradeRevenue += tollIncome;
          }
        }
      }
    }
  }
  tradeState.globalFreightCostIndex = Math.round(100 * freightMultiplier);

  // 2. Processar Projetos Industriais das Nações
  for (const country of Object.values(updatedCountries)) {
    if (!country.resourceProfiles) {
      country.resourceProfiles = createCountryResourceProfiles(country);
    }

    if (country.industrialProjects && country.industrialProjects.length > 0) {
      country.industrialProjects = country.industrialProjects.map(proj => {
        if (proj.isCompleted) return proj;
        proj.monthsRemaining -= 1;
        if (proj.monthsRemaining <= 0) {
          proj.isCompleted = true;
          // Aplicar bônus permanente de produção e capacidade
          const profile = country.resourceProfiles![proj.commodityId];
          if (profile) {
            profile.production += proj.monthlyOutputBoost;
            profile.maxStockpile += proj.stockpileCapacityBoost;
          }
          if (country.id === playerCountryId) {
            tradeAlerts.push(`MEGA-PROJETO CONCLUÍDO: ${proj.name} entrou em operação total! (+${proj.monthlyOutputBoost}/mês em produção de ${COMMODITIES_CATALOG[proj.commodityId].name})`);
          }
        }
        return proj;
      });
    }

    // Dinâmica do Setor Privado: Se impostos corporativos forem moderados/baixos e o país estiver estável, o setor privado expande levemente a produção
    if (country.stability > 65 && country.taxRates.corporateTax <= 28) {
      const randomCommodity = (Object.keys(COMMODITIES_CATALOG) as CommodityId[])[Math.floor(Math.random() * 11)];
      const prof = country.resourceProfiles[randomCommodity];
      if (prof && prof.production > 0 && Math.random() < 0.15) {
        prof.production += Math.max(1, Math.round(prof.production * 0.015));
      }
    }
  }

  // 3. Processar Acordos Bilaterais de Comércio
  for (const deal of Object.values(tradeState.activeBilateralDeals)) {
    if (deal.status !== 'active') continue;

    const exporter = updatedCountries[deal.exporterId];
    const importer = updatedCountries[deal.importerId];

    if (!exporter || !importer) continue;

    // Verificar se há embargo recíproco
    const isEmbargoed = exporter.targetedEmbargoes?.some(e => e.targetCountryId === importer.id && e.commodityId === deal.commodityId);
    if (isEmbargoed) {
      deal.status = 'suspended_embargo';
      if (importer.id === playerCountryId || exporter.id === playerCountryId) {
        tradeAlerts.push(`ACORDO SUSPENSO: O contrato de fornecimento de ${COMMODITIES_CATALOG[deal.commodityId].name} com ${exporter.name} foi congelado devido a embargos.`);
      }
      continue;
    }

    // Execução da entrega do acordo com mecânicas de moeda (USD vs LOCAL_BRICS)
    const baseCostBillions = (deal.monthlyAmount * deal.agreedPricePerUnit) / 1000; // Normalizado em $B

    const isBricsExporter = (exporter.alliances || []).includes('BRICS') || exporter.tradeCurrencyPreference === 'LOCAL_BRICS';
    const isBricsImporter = (importer.alliances || []).includes('BRICS') || importer.tradeCurrencyPreference === 'LOCAL_BRICS';

    let importerPayment = baseCostBillions;
    let exporterRevenue = baseCostBillions;

    if (deal.currency === 'LOCAL_BRICS') {
      if (isBricsExporter && isBricsImporter) {
        // Sinergia BRICS: Liquidação direta sem taxas de câmbio ocidentais / SWIFT (desconto de transação de 3% para importador)
        importerPayment = +(baseCostBillions * 0.97).toFixed(3);
        exporterRevenue = baseCostBillions;
      } else {
        // Fricção de moeda não-reserva com parceiro não-alinhado (spread de conversão de 3%)
        importerPayment = +(baseCostBillions * 1.03).toFixed(3);
        exporterRevenue = +(baseCostBillions * 0.98).toFixed(3);
      }
    }

    if (importer.treasury >= importerPayment) {
      importer.treasury = Math.max(0, +(importer.treasury - importerPayment).toFixed(2));
      exporter.treasury = +(exporter.treasury + exporterRevenue).toFixed(2);

      // Transferência de estoques
      if (exporter.resourceProfiles?.[deal.commodityId]) {
        exporter.resourceProfiles[deal.commodityId].stockpile = Math.max(0, exporter.resourceProfiles[deal.commodityId].stockpile - deal.monthlyAmount);
      }
      if (importer.resourceProfiles?.[deal.commodityId]) {
        importer.resourceProfiles[deal.commodityId].stockpile = Math.min(
          importer.resourceProfiles[deal.commodityId].maxStockpile,
          importer.resourceProfiles[deal.commodityId].stockpile + deal.monthlyAmount
        );
      }

      if (exporter.id === playerCountryId) playerTradeRevenue += exporterRevenue;
      if (importer.id === playerCountryId) playerTradeExpenses += importerPayment;
    } else {
      // Inadimplência do importador
      deal.status = 'broken';
      if (exporter.id === playerCountryId) {
        tradeAlerts.push(`INADIMPLÊNCIA: ${importer.name} não honrou o pagamento do acordo de ${COMMODITIES_CATALOG[deal.commodityId].name}. O contrato foi rescindido.`);
      }
    }

    deal.remainingMonths -= 1;
    if (deal.remainingMonths <= 0) {
      if (deal.isAutoRenew) {
        deal.remainingMonths = deal.durationMonths;
      } else {
        delete tradeState.activeBilateralDeals[deal.id];
      }
    }
  }

  // 4. Processar Consumo, Superávit e Déficit Doméstico
  const aggregateMarketBalance: Record<CommodityId, { surplusSupply: number; deficitDemand: number; totalGlobalProduction: number }> = {} as any;
  const commodityIds = Object.keys(COMMODITIES_CATALOG) as CommodityId[];
  for (const cId of commodityIds) {
    aggregateMarketBalance[cId] = { surplusSupply: 0, deficitDemand: 0, totalGlobalProduction: 0 };
  }

  for (const country of Object.values(updatedCountries)) {
    let countryMonthlyRevenue = 0;
    let countryMonthlyExpenses = 0;

    for (const cId of commodityIds) {
      const prof = country.resourceProfiles![cId];
      if (!prof) continue;

      aggregateMarketBalance[cId].totalGlobalProduction += prof.production;
      const spotPrice = tradeState.commodityMarkets[cId].currentPrice;
      const netMonthly = prof.production - prof.consumption;
      prof.exportSurplus = netMonthly;

      if (netMonthly >= 0) {
        // Superávit: estocar ou vender no mercado spot
        const spaceInStockpile = prof.maxStockpile - prof.stockpile;
        const toStockpile = Math.min(spaceInStockpile, netMonthly * 0.4);
        const toExportSpot = netMonthly - toStockpile;

        prof.stockpile += toStockpile;
        aggregateMarketBalance[cId].surplusSupply += toExportSpot;

        // Receita de exportação spot
        const exportEarnings = (toExportSpot * spotPrice) / 1000; // $B
        country.treasury += exportEarnings;
        countryMonthlyRevenue += exportEarnings;

        if (country.id === playerCountryId) {
          playerTradeRevenue += exportEarnings;
        }
      } else {
        // Déficit: drenar reservas ou comprar no mercado spot
        const deficitAmount = Math.abs(netMonthly);

        if (prof.stockpile >= deficitAmount) {
          // Coberto pelas reservas estratégicas
          prof.stockpile -= deficitAmount;
        } else {
          // Reservas insuficientes: compra emergencial no mercado spot
          const uncovered = deficitAmount - prof.stockpile;
          prof.stockpile = 0;
          aggregateMarketBalance[cId].deficitDemand += uncovered;

          const importCost = ((uncovered * spotPrice) / 1000) * (tradeState.globalFreightCostIndex / 100);
          country.treasury -= importCost;
          countryMonthlyExpenses += importCost;

          if (country.id === playerCountryId) {
            playerTradeExpenses += importCost;
          }

          // Penalidades por desabastecimento crítico se Tesouro zerar ou se faltar insumo
          if (country.treasury <= 0 || uncovered > prof.consumption * 0.6) {
            applyShortagePenalty(country, cId, uncovered, tradeAlerts);
          }
        }
      }
    }

    country.tradeBalanceMonthly = +(countryMonthlyRevenue - countryMonthlyExpenses).toFixed(2);

    if (country.resourceProfiles) {
      country.strategicResources = {
        oil: Math.round(country.resourceProfiles.oil?.exportSurplus ?? 0),
        gas: Math.round(country.resourceProfiles.gas?.exportSurplus ?? 0),
        agriculture: Math.round(country.resourceProfiles.agriculture?.exportSurplus ?? 0),
        minerals: Math.round(country.resourceProfiles.criticalMinerals?.exportSurplus ?? 0),
        techChips: Math.round(country.resourceProfiles.techChips?.exportSurplus ?? 0),
      };
    }
  }

  // 5. Calcular Choques Geopolíticos Dinâmicos e Ajustar Preços Globais de Commodities
  for (const cId of commodityIds) {
    const market = tradeState.commodityMarkets[cId];
    const balance = aggregateMarketBalance[cId];
    const info = COMMODITIES_CATALOG[cId];

    market.globalProduction = balance.surplusSupply;
    market.globalConsumption = balance.deficitDemand;

    // Calcular Choques de Oferta por Guerras e Sanções dos Principais Produtores
    let warShockProd = 0;
    let sanctionShockProd = 0;
    const totalProd = balance.totalGlobalProduction || 1;

    for (const country of Object.values(updatedCountries)) {
      const prod = country.resourceProfiles?.[cId]?.production || 0;
      if (prod <= 0) continue;

      if ((country.atWarWith && country.atWarWith.length > 0) || country.warExhaustion > 30) {
        warShockProd += prod * (country.atWarWith?.length > 0 ? 1.0 : country.warExhaustion / 100);
      }
      if (country.sanctionsSufferedFrom && country.sanctionsSufferedFrom.length > 0) {
        sanctionShockProd += prod * Math.min(1.0, country.sanctionsSufferedFrom.length * 0.25);
      }
    }

    const warShock = Math.min(0.8, (warShockProd / totalProd) * 1.2);
    const sanctionShock = Math.min(0.5, (sanctionShockProd / totalProd) * 0.8);

    // Calcular Choques de Interdição em Estreitos Marítimos Críticos
    let chokepointShock = 0;
    for (const cp of Object.values(tradeState.chokepoints)) {
      if (cp.criticalCommodities.includes(cId)) {
        if (cp.status === 'blockaded') {
          chokepointShock += 0.35;
        } else if (cp.status === 'high_risk') {
          chokepointShock += 0.15;
        } else if (cp.status === 'restricted') {
          chokepointShock += 0.08;
        }
      }
    }

    // Choque Geopolítico Alvo
    const targetShockFactor = Math.max(0.6, Math.min(3.5, +(1.0 + warShock + sanctionShock + chokepointShock).toFixed(3)));
    const previousShock = market.shockFactor || 1.0;
    // Suavização exponencial do choque
    const newShockFactor = +(previousShock * 0.4 + targetShockFactor * 0.6).toFixed(3);
    market.shockFactor = newShockFactor;

    // Alertas de Choque no Mercado
    if (newShockFactor >= 1.25 && previousShock < 1.25 && playerCountryId === 'BRA') {
      tradeAlerts.push(`CHOQUE DE OFERTA GLOBAL: Cotação de ${info.name} sob forte pressão geopolítica (Fator de Choque: ${newShockFactor}x)!`);
    }

    // Pressão de mercado (curva de oferta e demanda)
    const netPressure = (balance.deficitDemand - balance.surplusSupply) / Math.max(500, balance.surplusSupply + balance.deficitDemand);
    const freightCostMultiplier = Math.max(1.0, tradeState.globalFreightCostIndex / 100);
    const randomNoise = (Math.random() * 0.03 - 0.015);

    // Preço alvo em função do Preço Base, Fator de Choque, Pressão de Demanda e Fretes
    const targetPrice = info.basePrice * newShockFactor * (1 + netPressure * 0.30) * (freightCostMultiplier > 1.05 ? 1 + (freightCostMultiplier - 1) * 0.4 : 1.0);

    const previousPrice = market.currentPrice;
    const newPrice = Math.max(
      info.basePrice * 0.30,
      Math.min(
        info.basePrice * 4.0,
        +(previousPrice * 0.55 + targetPrice * 0.45 + (randomNoise * previousPrice)).toFixed(2)
      )
    );

    market.currentPrice = newPrice;
    market.priceChangePercent = +(((newPrice - previousPrice) / previousPrice) * 100).toFixed(1);

    // Atualizar histórico de preços
    const currentHist = market.priceHistory || [];
    const currentMonth = state.gameDate?.month ?? 1;
    const currentYear = state.gameDate?.year ?? 2026;
    currentHist.push({
      dateLabel: `Mês ${currentMonth}/${currentYear}`,
      month: currentMonth,
      year: currentYear,
      price: newPrice,
    });
    if (currentHist.length > 12) currentHist.shift();
    market.priceHistory = currentHist;
  }

  return {
    updatedTradeState: tradeState,
    updatedCountries,
    tradeAlerts,
    chokepointEvents,
    monthlyTradeRevenue: +playerTradeRevenue.toFixed(2),
    monthlyTradeExpenses: +playerTradeExpenses.toFixed(2),
  };
}

function applyShortagePenalty(country: Country, commodityId: CommodityId, uncoveredAmount: number, tradeAlerts: string[]) {
  const info = COMMODITIES_CATALOG[commodityId];

  switch (commodityId) {
    case 'oil':
    case 'gas':
      country.inflation = +(country.inflation + 0.4).toFixed(2);
      country.gdpGrowth = Math.max(-6, +(country.gdpGrowth - 0.3).toFixed(2));
      if (country.id === 'BRA') {
        tradeAlerts.push(`CRISE ENERGÉTICA: Escassez de ${info.name}! Custos industriais sobem e inflação avança (+0.4%).`);
      }
      break;

    case 'techChips':
    case 'rareEarths':
      country.armedForces.readiness = Math.max(20, country.armedForces.readiness - 3);
      country.armedForces.cyberPower = Math.max(15, country.armedForces.cyberPower - 2);
      if (country.id === 'BRA') {
        tradeAlerts.push(`APAGÃO TECNOLÓGICO: Falta de ${info.name}! Prontidão militar e capacidade cibernética degradadas.`);
      }
      break;

    case 'agriculture':
      country.stability = Math.max(5, country.stability - 4);
      country.approvalRating = Math.max(5, country.approvalRating - 6);
      country.inflation = +(country.inflation + 0.6).toFixed(2);
      if (country.id === 'BRA') {
        tradeAlerts.push(`CRISE DE ALIMENTOS: Desabastecimento grave de ${info.name}! Protestos nas ruas e queda de aprovação popular.`);
      }
      break;

    case 'fertilizers':
      // Reduz colheitas subsequentes
      if (country.resourceProfiles?.agriculture) {
        country.resourceProfiles.agriculture.production = Math.max(10, Math.round(country.resourceProfiles.agriculture.production * 0.95));
      }
      break;

    case 'pharmaceuticals':
      country.hdi = Math.max(0.4, +(country.hdi - 0.002).toFixed(3));
      break;

    default:
      break;
  }
}

// Funções de Interação e Ações do Jogador

export function executeSpotTrade(
  state: GameState,
  commodityId: CommodityId,
  amount: number,
  isBuy: boolean
): { success: boolean; message: string; updatedState: GameState } {
  const player = state.countries[state.playerCountryId];
  if (!player) return { success: false, message: 'País não encontrado', updatedState: state };

  const market = state.tradeState.commodityMarkets[commodityId];
  if (!market) return { success: false, message: 'Mercado não encontrado', updatedState: state };

  const profile = player.resourceProfiles?.[commodityId];
  if (!profile) return { success: false, message: 'Perfil do recurso não encontrado', updatedState: state };

  const totalCost = (amount * market.currentPrice) / 1000; // $B

  const updatedState: GameState = JSON.parse(JSON.stringify(state));
  const updatedPlayer = updatedState.countries[state.playerCountryId];
  const updatedProf = updatedPlayer.resourceProfiles![commodityId];

  if (isBuy) {
    if (updatedPlayer.treasury < totalCost) {
      return { success: false, message: `Tesouro insuficiente ($${totalCost.toFixed(2)}B necessários).`, updatedState: state };
    }
    if (updatedProf.stockpile + amount > updatedProf.maxStockpile) {
      return { success: false, message: `Capacidade máxima dos depósitos estratégicos atingida (${updatedProf.maxStockpile} unidades).`, updatedState: state };
    }

    updatedPlayer.treasury -= totalCost;
    updatedProf.stockpile += amount;

    return {
      success: true,
      message: `Compra de ${amount} unidades de ${COMMODITIES_CATALOG[commodityId].name} concluída por $${totalCost.toFixed(2)}B no mercado spot.`,
      updatedState,
    };
  } else {
    if (updatedProf.stockpile < amount) {
      return { success: false, message: `Reserva estratégica insuficiente para venda (${updatedProf.stockpile} disponíveis).`, updatedState: state };
    }

    updatedProf.stockpile -= amount;
    updatedPlayer.treasury += totalCost;

    return {
      success: true,
      message: `Venda de ${amount} unidades de ${COMMODITIES_CATALOG[commodityId].name} realizada com sucesso por $${totalCost.toFixed(2)}B.`,
      updatedState,
    };
  }
}

export function proposeTradeDeal(
  state: GameState,
  targetCountryId: string,
  commodityId: CommodityId,
  monthlyAmount: number,
  isImport: boolean,
  agreedPrice: number,
  durationMonths: number,
  currency: TradeCurrency
): { success: boolean; message: string; updatedState: GameState } {
  const player = state.countries[state.playerCountryId];
  const target = state.countries[targetCountryId];

  if (!player || !target) return { success: false, message: 'Países inválidos', updatedState: state };

  const relation = state.relations[player.id]?.[target.id] || 0;
  if (relation < -15) {
    return { success: false, message: `${target.name} recusa negociar acordos bilaterais devido a tensões diplomáticas (relação < -15).`, updatedState: state };
  }

  // Verificação de Moeda na Proposta Inicial
  const isTargetWestern = (target.alliances || []).includes('NATO') || (target.alliances || []).includes('G7') || target.id === 'USA';
  if (currency === 'LOCAL_BRICS' && isTargetWestern && relation < 35) {
    return {
      success: false,
      message: `${target.name} recusa liquidar o tratado em moedas BRICS (BRICS Pay) e exige negociação padrão em Dólar (USD).`,
      updatedState: state,
    };
  }

  const exporterId = isImport ? target.id : player.id;
  const importerId = isImport ? player.id : target.id;

  const dealId = `deal_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const newDeal: BilateralTradeDeal = {
    id: dealId,
    exporterId,
    importerId,
    commodityId,
    monthlyAmount,
    agreedPricePerUnit: agreedPrice,
    currency,
    durationMonths,
    remainingMonths: durationMonths,
    isAutoRenew: true,
    status: 'active',
  };

  const updatedState: GameState = JSON.parse(JSON.stringify(state));
  updatedState.tradeState.activeBilateralDeals[dealId] = newDeal;

  return {
    success: true,
    message: `Acordo bilateral de ${monthlyAmount} un/mês de ${COMMODITIES_CATALOG[commodityId].name} com ${target.name} firmado por ${durationMonths} meses!`,
    updatedState,
  };
}

export function renegotiateTradeDeal(
  state: GameState,
  dealId: string,
  updates: {
    monthlyAmount?: number;
    agreedPricePerUnit?: number;
    currency?: TradeCurrency;
    durationMonths?: number;
    isAutoRenew?: boolean;
  }
): { success: boolean; message: string; updatedState: GameState } {
  const updatedState: GameState = JSON.parse(JSON.stringify(state));
  const deal = updatedState.tradeState?.activeBilateralDeals?.[dealId];

  if (!deal) {
    return { success: false, message: 'Acordo comercial não encontrado.', updatedState: state };
  }

  const playerCountryId = state.playerCountryId;
  const isPlayerExporter = deal.exporterId === playerCountryId;
  const isPlayerImporter = deal.importerId === playerCountryId;

  if (!isPlayerExporter && !isPlayerImporter) {
    return { success: false, message: 'Seu país não é parte deste acordo comercial.', updatedState: state };
  }

  const partnerId = isPlayerExporter ? deal.importerId : deal.exporterId;
  const partner = state.countries[partnerId];
  const player = state.countries[playerCountryId];

  if (!partner || !player) {
    return { success: false, message: 'País parceiro inválido.', updatedState: state };
  }

  const relation = state.relations[playerCountryId]?.[partnerId] ?? 0;
  if (relation < -25) {
    return { 
      success: false, 
      message: `${partner.name} recusa renegociar os termos do contrato devido a relações hostis (${relation} pts).`, 
      updatedState: state 
    };
  }

  const commodityInfo = COMMODITIES_CATALOG[deal.commodityId];
  const market = state.tradeState.commodityMarkets[deal.commodityId];
  const currentSpotPrice = market?.currentPrice ?? commodityInfo.basePrice;

  const newMonthlyAmount = updates.monthlyAmount !== undefined ? updates.monthlyAmount : deal.monthlyAmount;
  const newPrice = updates.agreedPricePerUnit !== undefined ? updates.agreedPricePerUnit : deal.agreedPricePerUnit;
  const newCurrency = updates.currency !== undefined ? updates.currency : deal.currency;
  const newDuration = updates.durationMonths !== undefined ? updates.durationMonths : deal.durationMonths;
  const newAutoRenew = updates.isAutoRenew !== undefined ? updates.isAutoRenew : deal.isAutoRenew;

  if (newMonthlyAmount <= 0) {
    return { success: false, message: 'Volume mensal deve ser superior a zero.', updatedState: state };
  }
  if (newPrice <= 0) {
    return { success: false, message: 'Preço acordado deve ser superior a zero.', updatedState: state };
  }

  // Avaliação de IA sobre a proposta de renegociação
  if (isPlayerImporter) {
    // Jogador importa: quer preço menor ou maior/menor volume
    const priceRatioToSpot = newPrice / currentSpotPrice;
    
    // Se o jogador quer pagar muito abaixo do spot:
    if (priceRatioToSpot < 0.70) {
      return {
        success: false,
        message: `${partner.name} rejeitou a proposta: o preço proposto ($${newPrice}) está mais de 30% abaixo da cotação spot ($${currentSpotPrice}).`,
        updatedState: state,
      };
    }
    if (priceRatioToSpot < 0.85 && relation < 25) {
      return {
        success: false,
        message: `${partner.name} exige relações diplomáticas favoráveis (+25) para conceder um desconto de ${Math.round((1 - priceRatioToSpot) * 100)}% abaixo do mercado spot.`,
        updatedState: state,
      };
    }

    // Se o jogador quer aumentar volume de importação, verificar capacidade do parceiro
    if (newMonthlyAmount > deal.monthlyAmount) {
      const partnerProfile = partner.resourceProfiles?.[deal.commodityId];
      if (partnerProfile && (partnerProfile.production < newMonthlyAmount * 0.5)) {
        return {
          success: false,
          message: `${partner.name} não possui capacidade produtiva excedente suficiente para fornecer ${newMonthlyAmount} un/mês de ${commodityInfo.name}.`,
          updatedState: state,
        };
      }
    }
  } else {
    // Jogador exporta: quer preço maior ou vender mais/menos volume
    const priceRatioToSpot = newPrice / currentSpotPrice;

    // Se o jogador quer cobrar muito acima do spot:
    if (priceRatioToSpot > 1.30) {
      return {
        success: false,
        message: `${partner.name} rejeitou a proposta: o preço exigido ($${newPrice}) está mais de 30% acima da cotação de mercado ($${currentSpotPrice}).`,
        updatedState: state,
      };
    }
    if (priceRatioToSpot > 1.12 && relation < 30) {
      return {
        success: false,
        message: `${partner.name} recusa pagar ágio acima do mercado spot sem uma aliança estratégica consolidada (relação atual: ${relation}).`,
        updatedState: state,
      };
    }
  }

  // Verificação de Moeda: se muda para LOCAL_BRICS e parceiro é pró-EUA/G7
  if (newCurrency === 'LOCAL_BRICS' && deal.currency === 'USD') {
    const isPartnerWestern = (partner.alliances || []).includes('NATO') || (partner.alliances || []).includes('G7') || partner.id === 'USA';
    if (isPartnerWestern && relation < 45) {
      return {
        success: false,
        message: `${partner.name} recusa liquidar o contrato em moedas BRICS (BRICS Pay) e exige manutenção do padrão Dólar (USD).`,
        updatedState: state,
      };
    }
  }

  // Aplicar as alterações ao contrato
  deal.monthlyAmount = newMonthlyAmount;
  deal.agreedPricePerUnit = newPrice;
  deal.currency = newCurrency;
  deal.durationMonths = newDuration;
  deal.remainingMonths = newDuration;
  deal.isAutoRenew = newAutoRenew;
  deal.status = 'active';

  return {
    success: true,
    message: `Termos do tratado de fornecimento de ${commodityInfo.name} com ${partner.name} renegociados com sucesso! (${newMonthlyAmount} un/mês a $${newPrice}/${commodityInfo.unit} em ${newCurrency}).`,
    updatedState,
  };
}

export function toggleTargetedEmbargo(
  state: GameState,
  targetCountryId: string,
  commodityId: CommodityId
): { success: boolean; message: string; updatedState: GameState } {
  const updatedState: GameState = JSON.parse(JSON.stringify(state));
  const player = updatedState.countries[state.playerCountryId];
  const target = updatedState.countries[targetCountryId];

  if (!player || !target) return { success: false, message: 'Países inválidos', updatedState: state };

  const existingIdx = player.targetedEmbargoes?.findIndex(e => e.targetCountryId === targetCountryId && e.commodityId === commodityId) ?? -1;

  if (existingIdx >= 0) {
    player.targetedEmbargoes!.splice(existingIdx, 1);
    return {
      success: true,
      message: `Embargo de ${COMMODITIES_CATALOG[commodityId].name} contra ${target.name} foi revogado.`,
      updatedState,
    };
  } else {
    if (!player.targetedEmbargoes) player.targetedEmbargoes = [];
    player.targetedEmbargoes.push({
      id: `emb_${Date.now()}`,
      initiatorCountryId: player.id,
      targetCountryId,
      commodityId,
      createdAtTurn: state.turnCount,
    });

    return {
      success: true,
      message: `EMBARGO DECRETADO: Proibida a exportação de ${COMMODITIES_CATALOG[commodityId].name} para ${target.name}!`,
      updatedState,
    };
  }
}

export function setChokepointStance(
  state: GameState,
  chokepointId: ChokepointId,
  status: ChokepointStatus,
  transitFee: number,
  blockadedTarget?: string
): { success: boolean; message: string; updatedState: GameState } {
  const updatedState: GameState = JSON.parse(JSON.stringify(state));
  const cp = updatedState.tradeState.chokepoints[chokepointId];
  if (!cp) return { success: false, message: 'Estreito não encontrado', updatedState: state };

  cp.status = status;
  cp.transitFeePerUnit = transitFee;

  if (blockadedTarget) {
    if (!cp.blockadedAgainst.includes(blockadedTarget)) {
      cp.blockadedAgainst.push(blockadedTarget);
    }
  }

  return {
    success: true,
    message: `Diretrizes operacionais para o ${cp.name} atualizadas. Status: ${status.toUpperCase()}.`,
    updatedState,
  };
}

export function deployChokepointPatrol(
  state: GameState,
  chokepointId: ChokepointId,
  fleets: number,
  submarines: number
): { success: boolean; message: string; updatedState: GameState } {
  const updatedState: GameState = JSON.parse(JSON.stringify(state));
  const player = updatedState.countries[state.playerCountryId];
  const cp = updatedState.tradeState.chokepoints[chokepointId];

  if (!player || !cp) return { success: false, message: 'Dados inválidos', updatedState: state };

  if (player.armedForces.navalFleets < fleets || player.armedForces.submarines < submarines) {
    return { success: false, message: 'Forças navais disponíveis insuficientes no inventário nacional.', updatedState: state };
  }

  if (!cp.patrollingNavies[player.id]) {
    cp.patrollingNavies[player.id] = { fleets: 0, submarines: 0 };
  }

  cp.patrollingNavies[player.id].fleets = fleets;
  cp.patrollingNavies[player.id].submarines = submarines;
  cp.transitSecurity = Math.min(100, 80 + fleets * 5 + submarines * 3);

  return {
    success: true,
    message: `Flotilha naval destacada para patrulha de segurança e escolta de comboios no ${cp.name}!`,
    updatedState,
  };
}

export function orderIndustrialFacility(
  state: GameState,
  facilityType: IndustrialFacility['type'],
  commodityId: CommodityId
): { success: boolean; message: string; updatedState: GameState } {
  const facilityConfigs: Record<IndustrialFacility['type'], { name: string; cost: number; months: number; output: number; cap: number; maint: number }> = {
    semiconductor_fab: { name: 'Giga-Fab de Semicondutores Soberana', cost: 18.0, months: 12, output: 40, cap: 250, maint: 0.8 },
    oil_rig: { name: 'Plataforma Offshore de Perfuração Pré-Sal', cost: 8.5, months: 8, output: 35, cap: 300, maint: 0.5 },
    lithium_refinery: { name: 'Refinaria de Terras Raras e Lítio', cost: 6.0, months: 6, output: 30, cap: 200, maint: 0.4 },
    grain_silo: { name: 'Complexo Estratégico de Silos de Grãos', cost: 3.5, months: 4, output: 25, cap: 600, maint: 0.2 },
    nuclear_enrichment: { name: 'Usina de Ultracentrífugas e Enriquecimento', cost: 12.0, months: 10, output: 20, cap: 150, maint: 0.6 },
    green_megafarm: { name: 'Complexo de Energia Solar e Hidrogênio', cost: 5.5, months: 5, output: 30, cap: 180, maint: 0.3 },
    steel_mill: { name: 'Siderúrgica de Aço Balístico e Blindagens', cost: 7.0, months: 7, output: 35, cap: 250, maint: 0.4 },
    pharma_complex: { name: 'Polo Biotecnológico de Princípios Ativos', cost: 6.5, months: 6, output: 25, cap: 150, maint: 0.3 },
    fertilizer_plant: { name: 'Complexo Químico de Fertilizantes NPK', cost: 5.0, months: 6, output: 40, cap: 300, maint: 0.3 },
  };

  const config = facilityConfigs[facilityType];
  const updatedState: GameState = JSON.parse(JSON.stringify(state));
  const player = updatedState.countries[state.playerCountryId];

  if (player.treasury < config.cost) {
    return { success: false, message: `Tesouro insuficiente para financiar este megaprojeto ($${config.cost}B necessários).`, updatedState: state };
  }

  player.treasury -= config.cost;
  if (!player.industrialProjects) player.industrialProjects = [];

  const newProject: IndustrialFacility = {
    id: `fac_${Date.now()}`,
    countryId: player.id,
    name: config.name,
    type: facilityType,
    commodityId,
    costTreasury: config.cost,
    totalMonths: config.months,
    monthsRemaining: config.months,
    isCompleted: false,
    monthlyOutputBoost: config.output,
    stockpileCapacityBoost: config.cap,
    maintenanceCost: config.maint,
  };

  player.industrialProjects.push(newProject);

  return {
    success: true,
    message: `Construção iniciada: ${config.name}! Conclusão estimada em ${config.months} meses com investimento de $${config.cost}B.`,
    updatedState,
  };
}
