import { Country, MilitaryProcurementContract, MilitaryUnitType } from '../types/country';
import { BattleLosses, TheaterOutcomes } from '../types/game';

export const LANDLOCKED_COUNTRY_IDS = new Set([
  'AFG', 'AUT', 'BOL', 'BWA', 'BFA', 'CAF', 'TCD', 'CZE', 'ETH', 'HUN',
  'KAZ', 'LAO', 'LUX', 'MWI', 'MLI', 'MNG', 'NER', 'PRY', 'RWA', 'SRB',
  'SVK', 'SSD', 'CHE', 'UGA', 'UZB', 'ZMB', 'ZWE',
]);

export interface TheaterPowerScores {
  landPower: number;
  airPower: number;
  navalPower: number;
  cyberPower: number;
  nuclearDeterrence: number;
  totalPower: number;
}

export interface MilitaryDoctrineModifiers {
  landDefenseModifier: number;
  landAttackModifier: number;
  warExhaustionRate: number;
  airPowerModifier: number;
  navalPowerModifier: number;
  carrierPowerBonus: number;
  cyberModifier: number;
  nuclearDeterrenceModifier: number;
  secondStrikeSurvivalBonus: number;
  covertSuccessBonus: number;
  attritionDisruption: number;
  description: string;
}

export interface CombatResult {
  attackerId: string;
  defenderId: string;
  attackerWon: boolean;
  attackerLosses: BattleLosses;
  defenderLosses: BattleLosses;
  theaterOutcomes: TheaterOutcomes;
  territoryShiftPercent: number;
  report: string;
  airSuperiority: 'attacker' | 'defender' | 'contested';
  navalSuperiority: 'attacker' | 'defender' | 'none' | 'inapplicable';
  landOutcome: 'attacker_advance' | 'defender_repelled' | 'stalemate';
}

export interface ProcurementSpec {
  unitType: MilitaryUnitType;
  name: string;
  costTreasury: number;
  costBudgetAnnual: number;
  buildMonths: number;
  description: string;
}

export const PROCUREMENT_CATALOG: Record<MilitaryUnitType, ProcurementSpec> = {
  division: {
    unitType: 'division',
    name: 'Divisão Mecanizada / Blindada',
    costTreasury: 2.0,
    costBudgetAnnual: 0.5,
    buildMonths: 3,
    description: '+12.000 soldados de infantaria mecanizada, blindados e tanques principais de batalha (3 meses de treino/incorporação)',
  },
  airWing: {
    unitType: 'airWing',
    name: 'Esquadrão de Caças Multimissão',
    costTreasury: 3.5,
    costBudgetAnnual: 0.8,
    buildMonths: 4,
    description: '+24 caças de 5ª geração com armas de precisão e drones leais (4 meses de montagem e homologação)',
  },
  navalFleet: {
    unitType: 'navalFleet',
    name: 'Grupo de Escolta Naval (Fragatas/Destróieres)',
    costTreasury: 4.0,
    costBudgetAnnual: 1.0,
    buildMonths: 8,
    description: '+4 navios de guerra de superfície com mísseis antinavio e defesa de área (8 meses em estaleiro naval)',
  },
  submarine: {
    unitType: 'submarine',
    name: 'Submarino de Ataque Furtivo',
    costTreasury: 2.8,
    costBudgetAnnual: 0.6,
    buildMonths: 12,
    description: '+1 submarino moderno para interdição de rotas marítimas e dissuasão furtiva (12 meses de construção)',
  },
  carrier: {
    unitType: 'carrier',
    name: 'Grupo de Batalha com Porta-Aviões',
    costTreasury: 14.0,
    costBudgetAnnual: 2.5,
    buildMonths: 24,
    description: '+1 navio capitânia para projeção global de poder aéreo e escoltas avançadas (24 meses de megaprojeto naval)',
  },
  airDefense: {
    unitType: 'airDefense',
    name: 'Modernização de Defesa Antiaérea',
    costTreasury: 6.0,
    costBudgetAnnual: 1.2,
    buildMonths: 4,
    description: '+1 nível no escudo nacional de interceptação de mísseis e radares de alerta precoce (4 meses de integração)',
  },
  cyber: {
    unitType: 'cyber',
    name: 'Expansão do Comando Cibernético',
    costTreasury: 3.0,
    costBudgetAnnual: 0.6,
    buildMonths: 2,
    description: '+5 pontos em capacidade de ciberguerra ofensiva e guerra eletrônica (2 meses de infraestrutura e exploits)',
  },
};

export function isLandlocked(countryId: string): boolean {
  return LANDLOCKED_COUNTRY_IDS.has(countryId);
}

/**
 * Retorna os modificadores estratégicos e de combate da Doutrina Militar.
 */
export function getMilitaryDoctrineModifiers(doctrine?: Country['armedForces']['doctrine']): MilitaryDoctrineModifiers {
  switch (doctrine) {
    case 'Defensiva':
      return {
        landDefenseModifier: 1.35,      // +35% de bônus defensivo em solo pátrio
        landAttackModifier: 0.75,       // -25% de penalidade para ofensivas fora das fronteiras
        warExhaustionRate: 0.75,        // -25% de acúmulo de exaustão de guerra ao defender
        airPowerModifier: 1.0,
        navalPowerModifier: 0.9,
        carrierPowerBonus: 0.8,
        cyberModifier: 1.0,
        nuclearDeterrenceModifier: 1.0,
        secondStrikeSurvivalBonus: 0.1,
        covertSuccessBonus: 0.0,
        attritionDisruption: 0.0,
        description: 'Foco total em defesa territorial, fortificações e defesa antiaérea. Excelente resiliência defensiva, menor eficácia ofensiva expedicionária.',
      };

    case 'Projeção Global':
      return {
        landDefenseModifier: 1.0,
        landAttackModifier: 1.10,       // +10% de força em operações expedicionárias
        warExhaustionRate: 1.0,
        airPowerModifier: 1.25,         // +25% de superioridade aérea
        navalPowerModifier: 1.30,       // +30% de poder naval
        carrierPowerBonus: 1.50,        // +50% de eficácia em porta-aviões
        cyberModifier: 1.0,
        nuclearDeterrenceModifier: 1.0,
        secondStrikeSurvivalBonus: 0.1,
        covertSuccessBonus: 0.0,
        attritionDisruption: 0.0,
        description: 'Foco em hegemonia aeronaval, grupos de ataque de porta-aviões e capacidade expedicionária intercontinental sem penalidade de distância.',
      };

    case 'Dissuasão Nuclear':
      return {
        landDefenseModifier: 1.10,
        landAttackModifier: 0.85,       // -15% de poder convencional ofensivo
        warExhaustionRate: 1.0,
        airPowerModifier: 1.0,
        navalPowerModifier: 1.0,
        carrierPowerBonus: 1.0,
        cyberModifier: 1.0,
        nuclearDeterrenceModifier: 1.60,// +60% de poder dissuasório na pontuação
        secondStrikeSurvivalBonus: 0.35,// +35% de sobrevivência de segundo ataque (submarinos e silos blindados)
        covertSuccessBonus: 0.0,
        attritionDisruption: 0.0,
        description: 'Prioriza a tríade estratégica nuclear e a garantia de Segundo Ataque (MAD). Desencoraja agressões externas existenciais.',
      };

    case 'Guerra Híbrida':
      return {
        landDefenseModifier: 1.10,
        landAttackModifier: 1.0,
        warExhaustionRate: 0.85,        // -15% de exaustão
        airPowerModifier: 1.0,
        navalPowerModifier: 0.95,
        carrierPowerBonus: 0.9,
        cyberModifier: 1.40,            // +40% de poder hacker e guerra eletrônica
        nuclearDeterrenceModifier: 1.0,
        secondStrikeSurvivalBonus: 0.05,
        covertSuccessBonus: 0.40,       // +40% de chance de sucesso em operações secretas
        attritionDisruption: 0.12,      // Drena 12% de prontidão das forças inimigas em batalha
        description: 'Combina ciberguerra ofensiva, desinformação, operações clandestinas e sabotagem assimétrica para minar as defesas do adversário.',
      };

    default:
      return {
        landDefenseModifier: 1.0,
        landAttackModifier: 1.0,
        warExhaustionRate: 1.0,
        airPowerModifier: 1.0,
        navalPowerModifier: 1.0,
        carrierPowerBonus: 1.0,
        cyberModifier: 1.0,
        nuclearDeterrenceModifier: 1.0,
        secondStrikeSurvivalBonus: 0.0,
        covertSuccessBonus: 0.0,
        attritionDisruption: 0.0,
        description: 'Doutrina militar equilibrada padrão.',
      };
  }
}

/**
 * Calcula a pontuação detalhada de poder militar por teatro (Terrestre, Aéreo, Naval, Cibernético e Nuclear).
 */
export function calculateTheaterPowerScores(country: Country): TheaterPowerScores {
  const { armedForces } = country;
  const readinessFactor = Math.max(0.1, armedForces.readiness / 100);
  const doctrineMods = getMilitaryDoctrineModifiers(armedForces.doctrine);

  // 1. Teatro Terrestre (Divisões e Efetivo Ativo)
  const divisionBasePower = armedForces.armyDivisions * 25;
  const personnelSupport = (armedForces.activePersonnel / 10_000) * 4;
  const landPower = Math.round((divisionBasePower + personnelSupport) * readinessFactor);

  // 2. Teatro Aéreo & Defesa Integrada
  const airWingPower = armedForces.airWings * 22;
  const airDefPower = armedForces.airDefenseLevel * 35;
  const airPower = Math.round((airWingPower + airDefPower) * readinessFactor * doctrineMods.airPowerModifier);

  // 3. Teatro Naval (Fragatas, Submarinos e Porta-Aviões)
  let navalPower = 0;
  if (!isLandlocked(country.id)) {
    const fleetPower = armedForces.navalFleets * 4;
    const subPower = armedForces.submarines * 30;
    const carrierPower = armedForces.aircraftCarriers * 160 * doctrineMods.carrierPowerBonus;
    navalPower = Math.round((fleetPower + subPower + carrierPower) * readinessFactor * doctrineMods.navalPowerModifier);
  }

  // 4. Domínio Cibernético e Guerra Eletrônica
  const cyberPower = Math.round(armedForces.cyberPower * 3.5 * doctrineMods.cyberModifier);

  // 5. Dissuasão Nuclear Estratégica
  let nuclearDeterrence = 0;
  if (armedForces.nuclearWarheads > 0) {
    const baseNuclear = 320 + Math.log10(armedForces.nuclearWarheads) * 60;
    nuclearDeterrence = Math.round(baseNuclear * doctrineMods.nuclearDeterrenceModifier);
  }

  const totalPower = landPower + airPower + navalPower + cyberPower + nuclearDeterrence;

  return {
    landPower,
    airPower,
    navalPower,
    cyberPower,
    nuclearDeterrence,
    totalPower,
  };
}

/**
 * Pontuação global consolidada de poder militar.
 */
export function calculateMilitaryPowerScore(country: Country): number {
  return calculateTheaterPowerScores(country).totalPower;
}

/**
 * Simulação de combate multi-teatro (Aéreo -> Naval -> Terrestre).
 * Garante que batalhas terrestres dependam estritamente de divisões terrestres e suporte aéreo/naval.
 */
export function simulateWarCombat(
  attacker: Country,
  defender: Country,
  options?: { isNavalApplicable?: boolean }
): CombatResult {
  const attackerTheaters = calculateTheaterPowerScores(attacker);
  const defenderTheaters = calculateTheaterPowerScores(defender);
  const attackerDoctrine = getMilitaryDoctrineModifiers(attacker.armedForces.doctrine);
  const defenderDoctrine = getMilitaryDoctrineModifiers(defender.armedForces.doctrine);

  const isMaritimeApplicable = options?.isNavalApplicable ?? (!isLandlocked(attacker.id) && !isLandlocked(defender.id));

  // -------------------------------------------------------------
  // FASE 1: TEATRO AÉREO (Disputa pela Superioridade Aérea)
  // -------------------------------------------------------------
  const attackerAirScore = (attackerTheaters.airPower + attackerTheaters.cyberPower * 0.2) * (0.85 + Math.random() * 0.3);
  const defenderAirScore = (defenderTheaters.airPower + defenderTheaters.cyberPower * 0.2) * (0.85 + Math.random() * 0.3);

  let airSuperiority: 'attacker' | 'defender' | 'contested' = 'contested';
  let attackerCASBonus = 1.0;
  let defenderCASBonus = 1.0;

  if (attackerAirScore > defenderAirScore * 1.25) {
    airSuperiority = 'attacker';
    attackerCASBonus = 1.30; // +30% de apoio aéreo aproximado
    defenderCASBonus = 0.85; // Interdição e bombardeio sofrido
  } else if (defenderAirScore > attackerAirScore * 1.25) {
    airSuperiority = 'defender';
    defenderCASBonus = 1.30;
    attackerCASBonus = 0.85;
  }

  const attackerAirLost = Math.min(
    attacker.armedForces.airWings,
    Math.round((defenderAirScore / 1200) + Math.random() * 1.5)
  );
  const defenderAirLost = Math.min(
    defender.armedForces.airWings,
    Math.round((attackerAirScore / 1200) + Math.random() * 1.5)
  );

  // -------------------------------------------------------------
  // FASE 2: TEATRO NAVAL (Batalha por Rotas e Apoio de Fogo)
  // -------------------------------------------------------------
  let navalSuperiority: 'attacker' | 'defender' | 'none' | 'inapplicable' = 'inapplicable';
  let attackerNavalSupport = 1.0;
  let defenderNavalSupport = 1.0;
  let attackerFleetLost = 0;
  let defenderFleetLost = 0;
  let attackerSubLost = 0;
  let defenderSubLost = 0;
  let attackerCarrierLost = 0;
  let defenderCarrierLost = 0;

  if (isMaritimeApplicable && (attackerTheaters.navalPower > 0 || defenderTheaters.navalPower > 0)) {
    const attackerNavalRoll = (attackerTheaters.navalPower * attackerCASBonus) * (0.8 + Math.random() * 0.4);
    const defenderNavalRoll = (defenderTheaters.navalPower * defenderCASBonus) * (0.8 + Math.random() * 0.4);

    if (attackerNavalRoll > defenderNavalRoll * 1.2) {
      navalSuperiority = 'attacker';
      attackerNavalSupport = 1.20; // Bombardeio naval costeiro e bloqueio do defensor
    } else if (defenderNavalRoll > attackerNavalRoll * 1.2) {
      navalSuperiority = 'defender';
      defenderNavalSupport = 1.20;
    } else {
      navalSuperiority = 'none';
    }

    attackerFleetLost = Math.min(attacker.armedForces.navalFleets, Math.round((defenderNavalRoll / 600) + Math.random() * 1.2));
    defenderFleetLost = Math.min(defender.armedForces.navalFleets, Math.round((attackerNavalRoll / 600) + Math.random() * 1.2));

    if (attacker.armedForces.submarines > 0 && Math.random() < 0.35) {
      attackerSubLost = Math.min(attacker.armedForces.submarines, 1);
    }
    if (defender.armedForces.submarines > 0 && Math.random() < 0.35) {
      defenderSubLost = Math.min(defender.armedForces.submarines, 1);
    }

    if (attacker.armedForces.aircraftCarriers > 0 && defenderNavalRoll > attackerNavalRoll * 2.5 && Math.random() < 0.20) {
      attackerCarrierLost = 1;
    }
    if (defender.armedForces.aircraftCarriers > 0 && attackerNavalRoll > defenderNavalRoll * 2.5 && Math.random() < 0.20) {
      defenderCarrierLost = 1;
    }
  }

  // -------------------------------------------------------------
  // FASE 3: TEATRO TERRESTRE (Ofensiva no Front & Ocupação Territorial)
  // -------------------------------------------------------------
  const attackerHasArmies = attacker.armedForces.armyDivisions > 0;
  const defenderHasArmies = defender.armedForces.armyDivisions > 0;

  // Bônus de Mobilização
  const attackerMobBonus = attacker.mobilization === 'Geral' ? 1.30 : attacker.mobilization === 'Parcial' ? 1.15 : 1.0;
  const defenderMobBonus = defender.mobilization === 'Geral' ? 1.30 : defender.mobilization === 'Parcial' ? 1.15 : 1.0;

  // Cálculo da Força Terrestre Efetiva
  // REGRA CRÍTICA: Sem divisões terrestres, a força terrestre ofensiva é ZERO!
  const effectiveAttackerLand = attackerHasArmies
    ? attackerTheaters.landPower * attackerMobBonus * attackerCASBonus * attackerNavalSupport * attackerDoctrine.landAttackModifier
    : 0;

  const effectiveDefenderLand = defenderHasArmies
    ? (defenderTheaters.landPower * defenderMobBonus * 1.25 * defenderCASBonus * defenderNavalSupport * defenderDoctrine.landDefenseModifier)
    : 10; // Guarnição civil simbólica se 0 divisões

  const attackerLandRoll = effectiveAttackerLand * (0.85 + Math.random() * 0.3);
  const defenderLandRoll = effectiveDefenderLand * (0.85 + Math.random() * 0.3);

  let attackerWon = false;
  let landOutcome: 'attacker_advance' | 'defender_repelled' | 'stalemate' = 'stalemate';
  let territoryShift = 0;

  if (!attackerHasArmies) {
    // Atacante sem exército não pode avançar em terra, mesmo tendo esquadra naval ou caças
    attackerWon = false;
    landOutcome = 'defender_repelled';
    territoryShift = -(Math.random() * 1.5 + 0.5);
  } else if (!defenderHasArmies) {
    // Defensor sem exército é atropelado pelo atacante
    attackerWon = true;
    landOutcome = 'attacker_advance';
    territoryShift = +(Math.random() * 6.0 + 3.0).toFixed(1);
  } else if (attackerLandRoll > defenderLandRoll) {
    attackerWon = true;
    landOutcome = 'attacker_advance';
    territoryShift = +(Math.random() * 4.5 + 1.2).toFixed(1);
  } else {
    attackerWon = false;
    landOutcome = 'defender_repelled';
    territoryShift = -(Math.random() * 3.0 + 0.8);
  }

  // Baixas de Divisões e Pessoal Terrestre
  const attackerDivLost = attackerHasArmies
    ? Math.min(attacker.armedForces.armyDivisions, Math.round((defenderLandRoll / 750) + Math.random() * 1.5))
    : 0;
  const defenderDivLost = defenderHasArmies
    ? Math.min(defender.armedForces.armyDivisions, Math.round((attackerLandRoll / 750) + Math.random() * 1.5))
    : 0;

  const attackerPersonnelLosses = attackerDivLost * 9000 + Math.round(Math.random() * 3500) + (attackerAirLost * 150) + (attackerFleetLost * 600);
  const defenderPersonnelLosses = defenderDivLost * 9000 + Math.round(Math.random() * 3500) + (defenderAirLost * 150) + (defenderFleetLost * 600);

  // Relatório Narrativo da Batalha
  let report = '';
  if (!attackerHasArmies) {
    report = `OFENSIVA FRACASSADA: ${attacker.name} tentou projetar poder sem divisões terrestres ativas no front! As defesas territoriais de ${defender.name} mantiveram controle pleno.`;
  } else if (attackerWon) {
    const airDetail = airSuperiority === 'attacker' ? 'sob supremacia aérea dominante' : airSuperiority === 'contested' ? 'em céu contestado' : 'apesar da oposição aérea inimiga';
    const navalDetail = isMaritimeApplicable && navalSuperiority === 'attacker' ? ' com apoio de bombardeio naval' : '';
    report = `OFENSIVA VITORIOSA: As divisões de choque de ${attacker.name} romperam as defesas de ${defender.name} ${airDetail}${navalDetail}, avançando ${territoryShift}% no território do front!`;
  } else {
    const defDetail = airSuperiority === 'defender' ? 'com suporte da cobertura antiaérea e caças interceptadores' : 'com posições fortificadas no front';
    report = `DEFESA INABALÁVEL: ${defender.name} rechaçou a ofensiva de ${attacker.name} ${defDetail}, forçando o recuo das forças atacantes!`;
  }

  return {
    attackerId: attacker.id,
    defenderId: defender.id,
    attackerWon,
    attackerLosses: {
      personnel: attackerPersonnelLosses,
      divisions: attackerDivLost,
      airWings: attackerAirLost,
      navalFleets: attackerFleetLost,
      submarines: attackerSubLost,
      aircraftCarriers: attackerCarrierLost,
    },
    defenderLosses: {
      personnel: defenderPersonnelLosses,
      divisions: defenderDivLost,
      airWings: defenderAirLost,
      navalFleets: defenderFleetLost,
      submarines: defenderSubLost,
      aircraftCarriers: defenderCarrierLost,
    },
    theaterOutcomes: {
      airSuperiority,
      navalSuperiority,
      landOutcome,
    },
    territoryShiftPercent: territoryShift,
    report,
    airSuperiority,
    navalSuperiority,
    landOutcome,
  };
}

/**
 * Encomenda um contrato militar com temporizador de construção assíncrono.
 */
export function orderMilitaryProcurement(
  country: Country,
  unitType: MilitaryUnitType,
  currentTurn: number = 1
): { success: boolean; message: string; updatedCountry: Country; contract?: MilitaryProcurementContract } {
  const spec = PROCUREMENT_CATALOG[unitType];
  if (!spec) {
    return { success: false, message: 'Tipo de unidade militar inválido.', updatedCountry: country };
  }

  if (country.treasury < spec.costTreasury) {
    return {
      success: false,
      message: `Tesouro insuficiente para contratar ${spec.name}. Custo inicial: $${spec.costTreasury}B (Disponível: $${country.treasury.toFixed(1)}B).`,
      updatedCountry: country,
    };
  }

  const updatedCountry = JSON.parse(JSON.stringify(country)) as Country;
  updatedCountry.treasury = +(updatedCountry.treasury - spec.costTreasury).toFixed(2);

  const contractId = `proc_${unitType}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const contract: MilitaryProcurementContract = {
    id: contractId,
    countryId: country.id,
    unitType,
    name: spec.name,
    costTreasury: spec.costTreasury,
    costBudgetAnnual: spec.costBudgetAnnual,
    totalMonths: spec.buildMonths,
    monthsRemaining: spec.buildMonths,
    quantity: 1,
    orderedTurn: currentTurn,
  };

  updatedCountry.militaryProcurementQueue = [
    ...(updatedCountry.militaryProcurementQueue || []),
    contract,
  ];

  return {
    success: true,
    message: `Contrato de defesa firmado! A construção/treinamento de "${spec.name}" foi iniciada (Previsão de entrega: ${spec.buildMonths} meses).`,
    updatedCountry,
    contract,
  };
}

/**
 * Cancela um contrato de aquisição militar em andamento com reembolso parcial (60%).
 */
export function cancelMilitaryProcurement(
  country: Country,
  contractId: string
): { success: boolean; message: string; updatedCountry: Country } {
  const queue = country.militaryProcurementQueue || [];
  const contract = queue.find(c => c.id === contractId);

  if (!contract) {
    return { success: false, message: 'Contrato militar não localizado.', updatedCountry: country };
  }

  const refund = +(contract.costTreasury * 0.60).toFixed(2);
  const updatedCountry = JSON.parse(JSON.stringify(country)) as Country;
  updatedCountry.treasury = +(updatedCountry.treasury + refund).toFixed(2);
  updatedCountry.militaryProcurementQueue = queue.filter(c => c.id !== contractId);

  return {
    success: true,
    message: `Contrato de "${contract.name}" cancelado com sucesso. Reembolso de $${refund}B (60%) creditado ao Tesouro.`,
    updatedCountry,
  };
}

/**
 * Processa a fila de contratos militares a cada virada de mês (turno).
 * Quando o tempo restante atinge 0, a unidade é entregue e os custos de manutenção são incorporados.
 */
export function processMilitaryProcurementTurn(
  country: Country
): { updatedCountry: Country; completedDeliveries: string[] } {
  const updatedCountry = JSON.parse(JSON.stringify(country)) as Country;
  const queue = updatedCountry.militaryProcurementQueue || [];
  const completedDeliveries: string[] = [];
  const remainingQueue: MilitaryProcurementContract[] = [];

  for (const contract of queue) {
    contract.monthsRemaining -= 1;

    if (contract.monthsRemaining <= 0) {
      // Unidade concluída! Entregar ao inventário militar
      switch (contract.unitType) {
        case 'division':
          updatedCountry.armedForces.armyDivisions += 1;
          updatedCountry.armedForces.activePersonnel += 12_000;
          break;
        case 'airWing':
          updatedCountry.armedForces.airWings += 1;
          break;
        case 'navalFleet':
          updatedCountry.armedForces.navalFleets += 1;
          break;
        case 'submarine':
          updatedCountry.armedForces.submarines += 1;
          break;
        case 'carrier':
          updatedCountry.armedForces.aircraftCarriers += 1;
          break;
        case 'airDefense':
          updatedCountry.armedForces.airDefenseLevel = Math.min(5, updatedCountry.armedForces.airDefenseLevel + 1);
          break;
        case 'cyber':
          updatedCountry.armedForces.cyberPower = Math.min(100, updatedCountry.armedForces.cyberPower + 5);
          break;
      }

      // Adicionar custo de manutenção anual ao orçamento de defesa
      updatedCountry.budgetExpenses.defense = +(updatedCountry.budgetExpenses.defense + contract.costBudgetAnnual).toFixed(2);

      completedDeliveries.push(
        `ENTREGA DE DEFESA: A unidade "${contract.name}" foi concluída e comissionada com sucesso às Forças Armadas de ${country.name}!`
      );
    } else {
      remainingQueue.push(contract);
    }
  }

  updatedCountry.militaryProcurementQueue = remainingQueue;

  return {
    updatedCountry,
    completedDeliveries,
  };
}

/**
 * Função legada mantida para retrocompatibilidade; encaminha para orderMilitaryProcurement.
 */
export function procureMilitaryUnit(
  country: Country,
  unitType: MilitaryUnitType
): { success: boolean; message: string; updatedCountry: Country } {
  return orderMilitaryProcurement(country, unitType);
}

// -------------------------------------------------------------
// MECÂNICAS NUCLEARES & DISSUASÃO (MAD - Mutually Assured Destruction)
// -------------------------------------------------------------

export interface SecondStrikeCapability {
  warheads: number;
  survivableWarheads: number;
  submarineWarheads: number;
  siloWarheads: number;
  airDefenseInterceptRate: number;
  secondStrikeReady: boolean;
}

/**
 * Calcula a capacidade de Segundo Ataque de uma potência nuclear.
 * Submarinos furtivos e silos blindados garantem a retaliação automática.
 */
export function calculateSecondStrikeCapability(country: Country): SecondStrikeCapability {
  const warheads = country.armedForces.nuclearWarheads || 0;
  if (warheads === 0) {
    return {
      warheads: 0,
      survivableWarheads: 0,
      submarineWarheads: 0,
      siloWarheads: 0,
      airDefenseInterceptRate: 0,
      secondStrikeReady: false,
    };
  }

  const doctrineMods = getMilitaryDoctrineModifiers(country.armedForces.doctrine);
  const subs = country.armedForces.submarines || 0;
  const interceptRate = Math.min(0.60, country.armedForces.airDefenseLevel * 0.12);

  // Submarinos garantem sobrevivência móvel e furtiva de ogivas
  const subShare = Math.min(0.70, (subs * 0.15));
  const submarineWarheads = Math.round(warheads * subShare);
  const siloWarheads = warheads - submarineWarheads;

  // Sobrevivência base: 90% das ogivas em submarinos + 30% em terra (+ bônus de doutrina)
  const survivableSubWarheads = Math.round(submarineWarheads * 0.90);
  const survivableSiloWarheads = Math.round(siloWarheads * (0.30 + doctrineMods.secondStrikeSurvivalBonus));
  const survivableWarheads = Math.max(1, Math.min(warheads, survivableSubWarheads + survivableSiloWarheads));

  return {
    warheads,
    survivableWarheads,
    submarineWarheads,
    siloWarheads,
    airDefenseInterceptRate: interceptRate,
    secondStrikeReady: survivableWarheads > 0,
  };
}

export interface NuclearDeterrenceEvaluation {
  isDeterred: boolean;
  deterrenceScore: number;
  retaliationRisk: 'NENHUM' | 'MODERADO' | 'ALTO' | 'DESTRUIÇÃO MÚTUA ASSEGURADA';
  survivableWarheads: number;
}

/**
 * Avalia se o defensor possui dissuasão nuclear suficiente para conter um ataque.
 */
export function calculateNuclearDeterrence(
  attacker: Country,
  defender: Country
): NuclearDeterrenceEvaluation {
  const defenderSecondStrike = calculateSecondStrikeCapability(defender);

  if (!defenderSecondStrike.secondStrikeReady || defenderSecondStrike.warheads === 0) {
    return {
      isDeterred: false,
      deterrenceScore: 0,
      retaliationRisk: 'NENHUM',
      survivableWarheads: 0,
    };
  }

  const defenderDoctrine = defender.armedForces.nuclearDoctrine || 'MAD';
  let risk: NuclearDeterrenceEvaluation['retaliationRisk'] = 'MODERADO';
  let deterrenceScore = defenderSecondStrike.survivableWarheads * 15;

  if (defenderSecondStrike.survivableWarheads >= 50 || defenderDoctrine === 'MAD') {
    risk = 'DESTRUIÇÃO MÚTUA ASSEGURADA';
    deterrenceScore += 1000;
  } else if (defenderSecondStrike.survivableWarheads >= 10) {
    risk = 'ALTO';
    deterrenceScore += 400;
  }

  // O atacante é dissuadido se o defensor puder infligir perdas inaceitáveis
  const isDeterred = deterrenceScore >= 300 && (attacker.armedForces.nuclearWarheads === 0 || risk === 'DESTRUIÇÃO MÚTUA ASSEGURADA');

  return {
    isDeterred,
    deterrenceScore,
    retaliationRisk: risk,
    survivableWarheads: defenderSecondStrike.survivableWarheads,
  };
}

export interface NuclearStrikeResult {
  success: boolean;
  message: string;
  attackerId: string;
  targetId: string;
  strikeType: 'TACTICAL' | 'STRATEGIC';
  updatedAttacker: Country;
  updatedTarget: Country;
  civilianCasualties: number;
  militaryCasualties: number;
  gdpLossPercent: number;
  stabilityLoss: number;
  secondStrikeExecuted: boolean;
  secondStrikeDamage?: {
    attackerCivilianLosses: number;
    attackerGdpLossPercent: number;
    attackerStabilityLoss: number;
  };
  globalTensionSpike: number;
  newsHeadline: string;
}

/**
 * Executa um ataque nuclear tático ou estratégico com cálculo completo de Segundo Ataque Retaliatório (MAD).
 */
export function executeNuclearStrike(
  attacker: Country,
  target: Country,
  strikeType: 'TACTICAL' | 'STRATEGIC',
  isRetaliation: boolean = false
): NuclearStrikeResult {
  if (attacker.armedForces.nuclearWarheads <= 0) {
    return {
      success: false,
      message: `${attacker.name} não possui ogivas nucleares operacionais em seu arsenal.`,
      attackerId: attacker.id,
      targetId: target.id,
      strikeType,
      updatedAttacker: attacker,
      updatedTarget: target,
      civilianCasualties: 0,
      militaryCasualties: 0,
      gdpLossPercent: 0,
      stabilityLoss: 0,
      secondStrikeExecuted: false,
      globalTensionSpike: 0,
      newsHeadline: '',
    };
  }

  const updatedAttacker = JSON.parse(JSON.stringify(attacker)) as Country;
  const updatedTarget = JSON.parse(JSON.stringify(target)) as Country;

  let warheadsUsed = 0;
  let civilianCasualties = 0;
  let militaryCasualties = 0;
  let gdpLossPercent = 0;
  let stabilityLoss = 0;

  if (strikeType === 'TACTICAL') {
    // Ataque Tático: Destrói divisões no front e concentrações militares com mínimo dano civil colateral
    warheadsUsed = Math.min(updatedAttacker.armedForces.nuclearWarheads, 4);
    updatedAttacker.armedForces.nuclearWarheads -= warheadsUsed;

    const divisionsDestroyed = Math.min(updatedTarget.armedForces.armyDivisions, Math.round(updatedTarget.armedForces.armyDivisions * 0.65) + 2);
    const airWingsDestroyed = Math.min(updatedTarget.armedForces.airWings, Math.round(updatedTarget.armedForces.airWings * 0.50) + 1);

    updatedTarget.armedForces.armyDivisions = Math.max(0, updatedTarget.armedForces.armyDivisions - divisionsDestroyed);
    updatedTarget.armedForces.airWings = Math.max(0, updatedTarget.armedForces.airWings - airWingsDestroyed);
    militaryCasualties = divisionsDestroyed * 10_000 + 15_000;
    civilianCasualties = Math.round(35_000 + Math.random() * 45_000);
    gdpLossPercent = 3.5;
    stabilityLoss = 25;
  } else {
    // Ataque Estratégico Total: Lançamento em massa contra capitais, infraestrutura e centros de comando
    warheadsUsed = Math.max(1, Math.round(updatedAttacker.armedForces.nuclearWarheads * 0.60));
    updatedAttacker.armedForces.nuclearWarheads -= warheadsUsed;

    const popDamageRate = Math.min(0.20, (warheadsUsed * 0.005) + 0.03);
    civilianCasualties = Math.round(updatedTarget.population * popDamageRate);
    militaryCasualties = Math.round(updatedTarget.armedForces.activePersonnel * 0.40);
    gdpLossPercent = Math.min(75, 20 + warheadsUsed * 0.5);
    stabilityLoss = 55;

    updatedTarget.armedForces.armyDivisions = Math.max(1, Math.round(updatedTarget.armedForces.armyDivisions * 0.4));
    updatedTarget.armedForces.navalFleets = Math.max(0, Math.round(updatedTarget.armedForces.navalFleets * 0.3));
    updatedTarget.armedForces.airWings = Math.max(0, Math.round(updatedTarget.armedForces.airWings * 0.3));
  }

  // Aplicar danos no alvo
  updatedTarget.population = Math.max(100_000, updatedTarget.population - civilianCasualties);
  updatedTarget.armedForces.activePersonnel = Math.max(1_000, updatedTarget.armedForces.activePersonnel - militaryCasualties);
  updatedTarget.gdp = +(Math.max(10, updatedTarget.gdp * (1 - gdpLossPercent / 100))).toFixed(1);
  updatedTarget.stability = Math.max(0, updatedTarget.stability - stabilityLoss);
  updatedTarget.defcon = 1;

  // -------------------------------------------------------------
  // RETALIAÇÃO AUTOMÁTICA DE SEGUNDO ATAQUE (MAD)
  // -------------------------------------------------------------
  let secondStrikeExecuted = false;
  let secondStrikeDamage: NuclearStrikeResult['secondStrikeDamage'];

  if (!isRetaliation && updatedTarget.armedForces.nuclearWarheads > 0) {
    const targetSecondStrike = calculateSecondStrikeCapability(updatedTarget);
    if (targetSecondStrike.secondStrikeReady && targetSecondStrike.survivableWarheads > 0) {
      secondStrikeExecuted = true;
      const retaliatoryWarheads = targetSecondStrike.survivableWarheads;
      updatedTarget.armedForces.nuclearWarheads = Math.max(0, updatedTarget.armedForces.nuclearWarheads - retaliatoryWarheads);

      const attackerIntercept = Math.min(0.50, updatedAttacker.armedForces.airDefenseLevel * 0.10);
      const warheadsPenetrated = Math.max(1, Math.round(retaliatoryWarheads * (1 - attackerIntercept)));

      const attackerCivLosses = Math.round(updatedAttacker.population * Math.min(0.18, warheadsPenetrated * 0.004 + 0.02));
      const attackerGdpLoss = Math.min(65, 15 + warheadsPenetrated * 0.4);
      const attackerStabLoss = Math.min(50, 20 + warheadsPenetrated * 0.5);

      updatedAttacker.population = Math.max(100_000, updatedAttacker.population - attackerCivLosses);
      updatedAttacker.gdp = +(Math.max(10, updatedAttacker.gdp * (1 - attackerGdpLoss / 100))).toFixed(1);
      updatedAttacker.stability = Math.max(0, updatedAttacker.stability - attackerStabLoss);

      secondStrikeDamage = {
        attackerCivilianLosses: attackerCivLosses,
        attackerGdpLossPercent: attackerGdpLoss,
        attackerStabilityLoss: attackerStabLoss,
      };
    }
  }

  // Alerta DEFCON 1 geral e tensão internacional máxima
  updatedAttacker.defcon = 1;

  const headline = strikeType === 'TACTICAL'
    ? `DETONAÇÃO ATÔMICA TÁTICA: ${attacker.name} desfere ataque nuclear tático contra forças de ${target.name}!`
    : `HOLOCAUSTO NUCLEAR: ${attacker.name} autoriza ataque estratégico total contra ${target.name}! ${secondStrikeExecuted ? 'RETALIAÇÃO MAD CONFIRMADA!' : ''}`;

  const message = secondStrikeExecuted
    ? `APOCALIPSE NUCLEAR (MAD): O ataque de ${attacker.name} provocou retaliação imediata de Segundo Ataque por ${target.name}. Ambas as nações sofreram devastação catastrófica!`
    : `ATAQUE NUCLEAR EXECUTADO: As ogivas de ${attacker.name} atingiram ${target.name} com sucesso, infligindo ${civilianCasualties.toLocaleString()} baixas civis e paralisando a infraestrutura inimiga.`;

  return {
    success: true,
    message,
    attackerId: attacker.id,
    targetId: target.id,
    strikeType,
    updatedAttacker,
    updatedTarget,
    civilianCasualties,
    militaryCasualties,
    gdpLossPercent,
    stabilityLoss,
    secondStrikeExecuted,
    secondStrikeDamage,
    globalTensionSpike: 50,
    newsHeadline: headline,
  };
}
