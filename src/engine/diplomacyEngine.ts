import { Country } from '../types/country';
import { Alliance, BilateralRelation, DiplomaticActionType, DiplomaticLogEntry, UNResolution } from '../types/diplomacy';
import { executeNuclearStrike } from './militaryEngine';

export interface DiplomaticActionResult {
  success: boolean;
  message: string;
  updatedPlayerCountry: Country;
  updatedTargetCountry: Country;
  newRelationScore: number;
  updatedBilateralRelation?: BilateralRelation;
  updatedAlliances?: Record<string, Alliance>;
  newsHeadline?: string;
  logEntry?: DiplomaticLogEntry;
  collectiveDefenseAlerts?: string[];
}

export interface CollectiveDefenseResult {
  updatedCountries: Record<string, Country>;
  alerts: string[];
  logEntries: DiplomaticLogEntry[];
}

const P5_MEMBERS = ['USA', 'RUS', 'CHN', 'GBR', 'FRA'];

/**
 * Creates and populates rich bilateral relations between all pairs of countries.
 */
export function initializeBilateralRelations(
  countries: Record<string, Country>,
  initialRelations?: Record<string, Record<string, number>>
): Record<string, Record<string, BilateralRelation>> {
  const result: Record<string, Record<string, BilateralRelation>> = {};
  const ids = Object.keys(countries);

  for (const c1 of ids) {
    result[c1] = {};
    for (const c2 of ids) {
      if (c1 === c2) {
        result[c1][c2] = {
          targetId: c2,
          score: 100,
          treaties: [],
          tradeVolume: 0,
          intelNetworkLevel: 100,
          embargo: false,
          historicalGrievances: [],
        };
        continue;
      }

      const country1 = countries[c1];
      const country2 = countries[c2];
      const rawScore = initialRelations?.[c1]?.[c2] ?? 20;
      const score = Math.max(-100, Math.min(100, rawScore));

      const treaties: string[] = [];
      const grievances: string[] = [];

      // Initial treaties based on alliances and historical alignments
      const sharedMercosur = country1?.alliances?.includes('MERCOSUR') && country2?.alliances?.includes('MERCOSUR');
      const sharedEU = country1?.alliances?.includes('EU') && country2?.alliances?.includes('EU');
      const sharedNATO = country1?.alliances?.includes('NATO') && country2?.alliances?.includes('NATO');
      const sharedCSTO = country1?.alliances?.includes('CSTO') && country2?.alliances?.includes('CSTO');

      if (sharedEU) {
        treaties.push('FTA', 'DEFENSE_PACT', 'NON_AGGRESSION');
      } else if (sharedMercosur) {
        treaties.push('FTA', 'NON_AGGRESSION');
      } else if (sharedNATO || sharedCSTO) {
        treaties.push('DEFENSE_PACT', 'NON_AGGRESSION');
      }

      if ((c1 === 'USA' && c2 === 'GBR') || (c1 === 'GBR' && c2 === 'USA')) {
        if (!treaties.includes('FTA')) treaties.push('FTA');
        if (!treaties.includes('DEFENSE_PACT')) treaties.push('DEFENSE_PACT');
      }
      if ((c1 === 'BRA' && c2 === 'ARG') || (c1 === 'ARG' && c2 === 'BRA')) {
        if (!treaties.includes('FTA')) treaties.push('FTA');
        if (!treaties.includes('NON_AGGRESSION')) treaties.push('NON_AGGRESSION');
      }

      // Initial Historical Grievances
      if ((c1 === 'RUS' && c2 === 'UKR') || (c1 === 'UKR' && c2 === 'RUS')) {
        grievances.push('Conflito militar aberto e violação de integridade territorial');
      }
      if ((c1 === 'ISR' && c2 === 'IRN') || (c1 === 'IRN' && c2 === 'ISR')) {
        grievances.push('Ameaças existenciais, guerra por procuração e programa nuclear');
      }
      if ((c1 === 'USA' && c2 === 'RUS') || (c1 === 'RUS' && c2 === 'USA')) {
        grievances.push('Rivalidade geopolítica da Guerra Fria e sanções estratégicas');
      }
      if ((c1 === 'USA' && c2 === 'CHN') || (c1 === 'CHN' && c2 === 'USA')) {
        grievances.push('Disputa no Estreito de Taiwan e tensões tarifárias');
      }

      // Baseline trade volume ($B/year) estimated from GDPs
      const gdp1 = country1?.gdp || 100;
      const gdp2 = country2?.gdp || 100;
      let tradeVolume = +(Math.sqrt(gdp1 * gdp2) * 0.035).toFixed(1);
      if (treaties.includes('FTA')) tradeVolume = +(tradeVolume * 1.5).toFixed(1);
      if (score < -50) tradeVolume = +(tradeVolume * 0.1).toFixed(1);

      // Baseline intel network level
      let intelNetworkLevel = 25;
      if (sharedNATO || sharedEU || (c1 === 'USA' && c2 === 'GBR')) intelNetworkLevel = 60;
      if (score < -30) intelNetworkLevel = 15;

      const embargo = Boolean(
        country1?.sanctionsImposedOn?.includes(c2) ||
        country2?.sanctionsImposedOn?.includes(c1)
      );

      result[c1][c2] = {
        targetId: c2,
        score,
        treaties: Array.from(new Set(treaties)),
        tradeVolume,
        intelNetworkLevel,
        embargo,
        historicalGrievances: grievances,
      };
    }
  }

  return result;
}

/**
 * Triggers collective defense cascade when an allied country is attacked.
 */
export function triggerCollectiveDefense(
  attackerId: string,
  defenderId: string,
  countries: Record<string, Country>,
  alliances: Record<string, Alliance>,
  bilateralRelations?: Record<string, Record<string, BilateralRelation>>
): CollectiveDefenseResult {
  const updatedCountries: Record<string, Country> = JSON.parse(JSON.stringify(countries));
  const alerts: string[] = [];
  const logEntries: DiplomaticLogEntry[] = [];
  const defender = updatedCountries[defenderId];
  const attacker = updatedCountries[attackerId];

  if (!defender || !attacker) return { updatedCountries, alerts, logEntries };

  // Find all mutual defense allies
  const mutualDefenseAllies = new Set<string>();

  // 1. Through military alliances
  for (const allianceId of defender.alliances || []) {
    const alliance = alliances[allianceId];
    if (alliance && alliance.type === 'Militar') {
      for (const memberId of alliance.members) {
        if (memberId !== defenderId && memberId !== attackerId) {
          mutualDefenseAllies.add(memberId);
        }
      }
    }
  }

  // 2. Through bilateral DEFENSE_PACT treaties
  if (bilateralRelations && bilateralRelations[defenderId]) {
    for (const [targetId, rel] of Object.entries(bilateralRelations[defenderId])) {
      if (targetId !== defenderId && targetId !== attackerId && rel.treaties.includes('DEFENSE_PACT')) {
        mutualDefenseAllies.add(targetId);
      }
    }
  }

  // Trigger war declarations for each ally that is not already at war or allied with attacker
  for (const allyId of mutualDefenseAllies) {
    const ally = updatedCountries[allyId];
    if (!ally) continue;

    // Do not attack if ally is also closely allied with attacker or already at war with attacker
    const alreadyAtWar = ally.atWarWith?.includes(attackerId);
    if (alreadyAtWar) continue;

    const isAlsoAlliedWithAttacker = ally.alliances?.some(a => attacker.alliances?.includes(a));
    if (isAlsoAlliedWithAttacker && !ally.alliances?.some(a => defender.alliances?.includes(a) && alliances[a]?.type === 'Militar')) {
      continue;
    }

    // Ally joins defensive war
    ally.atWarWith = Array.from(new Set([...(ally.atWarWith || []), attackerId]));
    attacker.atWarWith = Array.from(new Set([...(attacker.atWarWith || []), allyId]));
    ally.defcon = Math.min(ally.defcon, 2) as any;
    ally.mobilization = 'Geral';

    const msg = `DEFESA COLETIVA: ${ally.name} acionou cláusula de defesa mútua em apoio a ${defender.name} e declarou guerra contra ${attacker.name}!`;
    alerts.push(msg);

    logEntries.push({
      id: `diplog_cd_${Date.now()}_${allyId}_${attackerId}`,
      date: 'Guerra Ativa',
      actorId: allyId,
      targetId: attackerId,
      action: 'COLLECTIVE_DEFENSE',
      details: msg,
      impact: -100,
    });
  }

  return { updatedCountries, alerts, logEntries };
}

/**
 * Executes a diplomatic action between playerCountry and targetCountry.
 */
export function executeDiplomaticAction(
  action: DiplomaticActionType,
  playerCountry: Country,
  targetCountry: Country,
  currentRelation: number,
  _alliances: Record<string, Alliance>,
  bilateralRelations?: Record<string, Record<string, BilateralRelation>>,
  dateLabel: string = 'Turno Atual'
): DiplomaticActionResult {
  let updatedPlayer = { ...playerCountry };
  let updatedTarget = { ...targetCountry };
  let newRelation = currentRelation;
  let success = true;
  let message = '';
  let newsHeadline = '';
  const collectiveDefenseAlerts: string[] = [];

  const existingBilateral: BilateralRelation = bilateralRelations?.[playerCountry.id]?.[targetCountry.id] || {
    targetId: targetCountry.id,
    score: currentRelation,
    treaties: [],
    tradeVolume: 10,
    intelNetworkLevel: 25,
    embargo: false,
    historicalGrievances: [],
  };

  const updatedBilateral: BilateralRelation = {
    ...existingBilateral,
    treaties: [...existingBilateral.treaties],
    historicalGrievances: [...existingBilateral.historicalGrievances],
  };

  switch (action) {
    case 'IMPROVE_RELATIONS': {
      if (updatedPlayer.treasury < 0.5) {
        return {
          success: false,
          message: 'Tesouro insuficiente para financiar missão diplomática de alto nível ($0.5B necessários).',
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      updatedPlayer.treasury = +(updatedPlayer.treasury - 0.5).toFixed(2);
      const boost = Math.round(8 + Math.random() * 8);
      newRelation = Math.min(100, currentRelation + boost);
      updatedBilateral.score = newRelation;
      updatedBilateral.intelNetworkLevel = Math.min(100, updatedBilateral.intelNetworkLevel + 5);

      // Reconciles one old grievance if exists
      if (updatedBilateral.historicalGrievances.length > 0) {
        updatedBilateral.historicalGrievances.shift();
      }

      message = `Missão diplomática bem-sucedida em ${targetCountry.name}! As relações bilaterais melhoraram em +${boost} pontos.`;
      newsHeadline = `Delegação de ${playerCountry.name} e ${targetCountry.name} concluem cúpula bilateral de aproximação.`;
      break;
    }

    case 'EXPEL_DIPLOMATS': {
      newRelation = Math.max(-100, currentRelation - 30);
      updatedBilateral.score = newRelation;
      updatedBilateral.intelNetworkLevel = Math.max(0, updatedBilateral.intelNetworkLevel - 20);
      updatedBilateral.historicalGrievances.push('Expulsão formal de diplomatas e embaixador');
      message = `Diplomatas de ${targetCountry.name} foram expulsos do país. Tensão diplomática declarada.`;
      newsHeadline = `${playerCountry.name} expulsa embaixador e adidos diplomáticos de ${targetCountry.name}.`;
      break;
    }

    case 'SIGN_FTA': {
      if (updatedBilateral.treaties.includes('FTA')) {
        return {
          success: false,
          message: `Já existe um Tratado de Livre Comércio ativo e em vigor com ${targetCountry.name}.`,
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      if (currentRelation < 25) {
        return {
          success: false,
          message: `${targetCountry.name} recusa Acordo de Livre Comércio. É necessária relação diplomática mínima de +25.`,
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      newRelation = Math.min(100, currentRelation + 15);
      updatedPlayer.gdpGrowth = +(updatedPlayer.gdpGrowth + 0.3).toFixed(2);
      updatedTarget.gdpGrowth = +(updatedTarget.gdpGrowth + 0.3).toFixed(2);
      updatedBilateral.treaties.push('FTA');
      updatedBilateral.tradeVolume = +(updatedBilateral.tradeVolume * 1.35).toFixed(1);
      updatedBilateral.score = newRelation;
      message = `Tratado de Livre Comércio (TLC) assinado com sucesso com ${targetCountry.name}! Crescimento econômico impulsionado (+0.3% PIB).`;
      newsHeadline = `${playerCountry.name} e ${targetCountry.name} assinam Tratado Histórico de Livre Comércio e Tarifas Zero.`;
      break;
    }

    case 'CANCEL_FTA': {
      if (!updatedBilateral.treaties.includes('FTA')) {
        return {
          success: false,
          message: `Não há Tratado de Livre Comércio ativo com ${targetCountry.name} para ser cancelado.`,
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      updatedBilateral.treaties = updatedBilateral.treaties.filter(t => t !== 'FTA');
      updatedPlayer.gdpGrowth = +(updatedPlayer.gdpGrowth - 0.3).toFixed(2);
      updatedTarget.gdpGrowth = +(updatedTarget.gdpGrowth - 0.3).toFixed(2);
      updatedBilateral.tradeVolume = +(updatedBilateral.tradeVolume * 0.75).toFixed(1);
      newRelation = Math.max(-100, currentRelation - 15);
      updatedBilateral.score = newRelation;
      updatedBilateral.historicalGrievances.push('Revogação unilateral de Tratado de Livre Comércio');
      message = `Tratado de Livre Comércio com ${targetCountry.name} revogado unilateralmente. Tarifas alfandegárias restabelecidas.`;
      newsHeadline = `${playerCountry.name} encerra unilateralmente Acordo de Livre Comércio com ${targetCountry.name}.`;
      break;
    }

    case 'DEFENSE_PACT': {
      if (updatedBilateral.treaties.includes('DEFENSE_PACT')) {
        return {
          success: false,
          message: `Pacto de Defesa Militar já está em vigor com ${targetCountry.name}.`,
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      if (currentRelation < 55) {
        return {
          success: false,
          message: `${targetCountry.name} exige alinhamento e confiança mútua superior (+55) para assinar um Pacto de Defesa Militar.`,
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      newRelation = Math.min(100, currentRelation + 20);
      updatedBilateral.treaties.push('DEFENSE_PACT');
      updatedBilateral.score = newRelation;
      updatedBilateral.intelNetworkLevel = Math.min(100, updatedBilateral.intelNetworkLevel + 20);
      message = `Pacto Militar de Assistência e Defesa Mútua ratificado com ${targetCountry.name}! Ambas as nações responderão conjuntamente a agressões externas.`;
      newsHeadline = `${playerCountry.name} e ${targetCountry.name} formalizam aliança estratégica de segurança e defesa mútua.`;
      break;
    }

    case 'NON_AGGRESSION': {
      if (updatedBilateral.treaties.includes('NON_AGGRESSION')) {
        return {
          success: false,
          message: `Pacto de Não-Agressão já está em vigor com ${targetCountry.name}.`,
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      if (currentRelation < -30) {
        return {
          success: false,
          message: `Relações muito hostis para que ${targetCountry.name} aceite um Tratado de Não-Agressão.`,
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      newRelation = Math.min(100, currentRelation + 10);
      updatedBilateral.treaties.push('NON_AGGRESSION');
      updatedBilateral.score = newRelation;
      message = `Pacto de Não-Agressão assinado por 5 anos com ${targetCountry.name}.`;
      newsHeadline = `${playerCountry.name} e ${targetCountry.name} assinam Tratado de Não-Agressão e Desmilitarização de Fronteira.`;
      break;
    }

    case 'SANCTION': {
      const sanctionsImposed = new Set(updatedPlayer.sanctionsImposedOn || []);
      sanctionsImposed.add(targetCountry.id);
      updatedPlayer.sanctionsImposedOn = Array.from(sanctionsImposed);

      const sanctionsSuffered = new Set(updatedTarget.sanctionsSufferedFrom || []);
      sanctionsSuffered.add(playerCountry.id);
      updatedTarget.sanctionsSufferedFrom = Array.from(sanctionsSuffered);

      newRelation = Math.max(-100, currentRelation - 45);
      updatedTarget.gdpGrowth = Math.max(-5, +(updatedTarget.gdpGrowth - 0.6).toFixed(2));
      updatedTarget.inflation = +(updatedTarget.inflation + 1.2).toFixed(2);
      updatedBilateral.embargo = true;
      updatedBilateral.score = newRelation;
      updatedBilateral.tradeVolume = +(updatedBilateral.tradeVolume * 0.3).toFixed(1);
      updatedBilateral.historicalGrievances.push('Imposição de sanções econômicas severas e embargo financeiro');
      message = `Sanções e embargo financeiro rigoroso impostos contra ${targetCountry.name}!`;
      newsHeadline = `${playerCountry.name} decreta duras sanções econômicas e bloqueio financeiro contra ${targetCountry.name}.`;
      break;
    }

    case 'LIFT_SANCTION': {
      updatedPlayer.sanctionsImposedOn = (updatedPlayer.sanctionsImposedOn || []).filter(id => id !== targetCountry.id);
      updatedTarget.sanctionsSufferedFrom = (updatedTarget.sanctionsSufferedFrom || []).filter(id => id !== playerCountry.id);
      newRelation = Math.min(100, currentRelation + 25);
      updatedBilateral.embargo = false;
      updatedBilateral.score = newRelation;
      updatedBilateral.tradeVolume = +(updatedBilateral.tradeVolume * 1.8).toFixed(1);
      message = `Sanções econômicas contra ${targetCountry.name} revogadas com sucesso.`;
      newsHeadline = `${playerCountry.name} remove sanções econômicas e reabre comércio com ${targetCountry.name}.`;
      break;
    }

    case 'FOREIGN_AID': {
      const aidAmount = 2.0; // $2B
      if (updatedPlayer.treasury < aidAmount) {
        return {
          success: false,
          message: `Tesouro insuficiente para enviar pacote de ajuda externa ($${aidAmount}B necessários).`,
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      updatedPlayer.treasury = +(updatedPlayer.treasury - aidAmount).toFixed(2);
      updatedTarget.treasury = +(updatedTarget.treasury + aidAmount).toFixed(2);
      const boost = 22;
      newRelation = Math.min(100, currentRelation + boost);
      updatedPlayer.influenceScore = Math.min(100, updatedPlayer.influenceScore + 2);
      updatedBilateral.score = newRelation;
      if (updatedBilateral.historicalGrievances.length > 0) {
        updatedBilateral.historicalGrievances.pop();
      }
      message = `Pacote de assistência ao desenvolvimento de $${aidAmount}B enviado a ${targetCountry.name}! Relações subiram +${boost}.`;
      newsHeadline = `${playerCountry.name} envia $${aidAmount}B em ajuda humanitária e infraestrutura para ${targetCountry.name}.`;
      break;
    }

    case 'COVERT_ESPIONAGE': {
      const cost = 0.8;
      if (updatedPlayer.treasury < cost) {
        return {
          success: false,
          message: `Tesouro insuficiente para financiar operação de espionagem clandestina ($${cost}B necessários).`,
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      updatedPlayer.treasury = +(updatedPlayer.treasury - cost).toFixed(2);
      const cyberDiff = (playerCountry.armedForces.cyberPower || 50) - (targetCountry.armedForces.cyberPower || 50);
      const odds = Math.min(90, Math.max(30, 60 + cyberDiff * 0.4));
      const roll = Math.random() * 100;

      if (roll < odds) {
        updatedBilateral.intelNetworkLevel = Math.min(100, updatedBilateral.intelNetworkLevel + 25);
        newRelation = Math.max(-100, currentRelation - 5);
        updatedBilateral.score = newRelation;
        message = `OPERAÇÃO DE ESPIONAGEM BEM-SUCEDIDA! Célula HUMINT infiltrada em ${targetCountry.name}. Nível de Inteligência ampliado para ${updatedBilateral.intelNetworkLevel}%.`;
        newsHeadline = `Relatórios confidenciais expõem movimentações internas nos gabinetes de ${targetCountry.name}.`;
      } else {
        newRelation = Math.max(-100, currentRelation - 40);
        updatedPlayer.stability = Math.max(5, updatedPlayer.stability - 3);
        updatedBilateral.score = newRelation;
        updatedBilateral.historicalGrievances.push('Espionagem governamental e infiltração clandestina exposta');
        message = `FALHA GRAVE DE INTELIGÊNCIA: Agentes secretos foram interceptados e expostos pelos serviços de contraespionagem de ${targetCountry.name}!`;
        newsHeadline = `ESCÂNDALO INTERNACIONAL: ${targetCountry.name} prende espiões operando a mando de ${playerCountry.name}!`;
      }
      break;
    }

    case 'COVERT_CYBER': {
      const cyberSuccessOdds = (playerCountry.armedForces.cyberPower / (playerCountry.armedForces.cyberPower + targetCountry.armedForces.cyberPower)) * 100;
      const roll = Math.random() * 100;
      if (roll < cyberSuccessOdds) {
        newRelation = Math.max(-100, currentRelation - 25);
        updatedTarget.stability = Math.max(5, updatedTarget.stability - 12);
        updatedBilateral.intelNetworkLevel = Math.min(100, updatedBilateral.intelNetworkLevel + 10);
        updatedBilateral.score = newRelation;
        message = `OPERAÇÃO CIBERNÉTICA BEM-SUCEDIDA! Redes de infraestrutura em ${targetCountry.name} foram paralisadas sem rastros conclusivos.`;
        newsHeadline = `Misterioso ataque cibernético desativa sistemas estratégicos em ${targetCountry.name}.`;
      } else {
        newRelation = Math.max(-100, currentRelation - 50);
        updatedPlayer.stability = Math.max(5, updatedPlayer.stability - 5);
        updatedBilateral.score = newRelation;
        updatedBilateral.historicalGrievances.push('Ataque cibernético hostil contra infraestrutura crítica');
        message = `FALHA NA OPERAÇÃO CIBERNÉTICA! Os hackers foram interceptados e ${targetCountry.name} expôs o envolvimento do seu governo!`;
        newsHeadline = `ESCÂNDALO: ${targetCountry.name} acusa formalmente ${playerCountry.name} de tentativa de sabotagem cibernética!`;
      }
      break;
    }

    case 'COVERT_TECH_THEFT': {
      if (updatedPlayer.treasury < 1.5) {
        return {
          success: false,
          message: 'Tesouro insuficiente para financiar operação de espionagem tecnológica ($1.5B necessários).',
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      updatedPlayer.treasury = +(updatedPlayer.treasury - 1.5).toFixed(2);
      const odds = Math.min(85, Math.max(25, 45 + (playerCountry.armedForces.cyberPower - targetCountry.armedForces.cyberPower) * 0.5));
      const roll = Math.random() * 100;
      if (roll < odds) {
        updatedPlayer.gdpGrowth = +(updatedPlayer.gdpGrowth + 0.4).toFixed(2);
        updatedPlayer.budgetExpenses.researchTech += 0.5;
        newRelation = Math.max(-100, currentRelation - 15);
        updatedBilateral.score = newRelation;
        updatedBilateral.intelNetworkLevel = Math.min(100, updatedBilateral.intelNetworkLevel + 15);
        message = `ESPIONAGEM INDUSTRIAL BEM-SUCEDIDA: Plantas confidenciais de semicondutores e defesa de ${targetCountry.name} foram copiadas com sucesso!`;
      } else {
        newRelation = Math.max(-100, currentRelation - 40);
        updatedBilateral.score = newRelation;
        updatedBilateral.historicalGrievances.push('Tentativa de roubo de propriedade intelectual e patentes militares');
        message = `FALHA DE ESPIONAGEM: Agentes infiltrados em ${targetCountry.name} foram desmascarados e presos!`;
        newsHeadline = `CRISE DIPLOMÁTICA: Espiões a serviço de ${playerCountry.name} são detidos em ${targetCountry.name}.`;
      }
      break;
    }

    case 'COVERT_DESTABILIZE': {
      if (updatedPlayer.treasury < 2.0) {
        return {
          success: false,
          message: 'Tesouro insuficiente para financiar desestabilização política clandestina ($2.0B necessários).',
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      updatedPlayer.treasury = +(updatedPlayer.treasury - 2.0).toFixed(2);
      const odds = 60;
      const roll = Math.random() * 100;
      if (roll < odds) {
        updatedTarget.stability = Math.max(5, updatedTarget.stability - 15);
        updatedTarget.approvalRating = Math.max(5, updatedTarget.approvalRating - 10);
        newRelation = Math.max(-100, currentRelation - 20);
        updatedBilateral.score = newRelation;
        message = `GUERRA HÍBRIDA: Campanhas de desinformação e apoio a dissidentes desestabilizaram a política interna de ${targetCountry.name}.`;
      } else {
        newRelation = Math.max(-100, currentRelation - 45);
        updatedBilateral.score = newRelation;
        updatedBilateral.historicalGrievances.push('Interferência política clandestina e fomento de insurreição');
        message = `OPERAÇÃO FRACASSADA: O governo de ${targetCountry.name} interceptou os fundos clandestinos e expôs a interferência internacional!`;
        newsHeadline = `${targetCountry.name} expõe esquema de financiamento ilícito de agências de inteligência de ${playerCountry.name}.`;
      }
      break;
    }

    case 'COVERT_SABOTAGE': {
      if (updatedPlayer.treasury < 2.5) {
        return {
          success: false,
          message: 'Tesouro insuficiente para missão de sabotagem em infraestrutura ($2.5B necessários).',
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      updatedPlayer.treasury = +(updatedPlayer.treasury - 2.5).toFixed(2);
      const odds = 50;
      const roll = Math.random() * 100;
      if (roll < odds) {
        if (updatedTarget.resourceProfiles) {
          const profiles = updatedTarget.resourceProfiles as Record<string, any>;
          const keys = Object.keys(profiles);
          if (keys.length > 0) {
            const randKey = keys[Math.floor(Math.random() * keys.length)];
            if (profiles[randKey]) {
              profiles[randKey].stockpile = Math.max(0, profiles[randKey].stockpile - 40);
            }
          }
        }
        updatedTarget.armedForces.readiness = Math.max(10, updatedTarget.armedForces.readiness - 10);
        newRelation = Math.max(-100, currentRelation - 30);
        updatedBilateral.score = newRelation;
        message = `SABOTAGEM BEM-SUCEDIDA: Explosões inexplicáveis paralisaram refinarias e depósitos estratégicos em ${targetCountry.name}!`;
      } else {
        newRelation = Math.max(-100, currentRelation - 55);
        updatedBilateral.score = newRelation;
        updatedBilateral.historicalGrievances.push('Atos de sabotagem e terrorismo de Estado contra infraestrutura crítica');
        message = `SABOTADORES INTERCEPTADOS: Forças de segurança de ${targetCountry.name} neutralizaram os comandos antes do ataque!`;
        newsHeadline = `TENTATIVA DE SABOTAGEM: ${targetCountry.name} neutraliza célula armada patrocinada por ${playerCountry.name}.`;
      }
      break;
    }

    case 'DECLARE_WAR': {
      newRelation = -100;
      updatedPlayer.atWarWith = Array.from(new Set([...(updatedPlayer.atWarWith || []), targetCountry.id]));
      updatedTarget.atWarWith = Array.from(new Set([...(updatedTarget.atWarWith || []), playerCountry.id]));
      updatedPlayer.defcon = 2;
      updatedTarget.defcon = 2;
      updatedPlayer.mobilization = 'Geral';
      updatedTarget.mobilization = 'Geral';

      // War terminates peaceful treaties
      updatedBilateral.treaties = [];
      updatedBilateral.score = -100;
      updatedBilateral.embargo = true;
      updatedBilateral.historicalGrievances.push('Declaração de guerra e invasão militar territorial');

      message = `GUERRA DECLARADA contra ${targetCountry.name}! Forças armadas em estado de alerta máximo DEFCON 2.`;
      newsHeadline = `URGENTE: ${playerCountry.name} declara estado de GUERRA contra ${targetCountry.name}!`;
      break;
    }

    case 'OFFER_PEACE': {
      const warFatigueAcceptance = (targetCountry.warExhaustion > 40 || updatedPlayer.armedForces.armyDivisions > targetCountry.armedForces.armyDivisions * 2);
      if (warFatigueAcceptance || currentRelation > -40) {
        updatedPlayer.atWarWith = (updatedPlayer.atWarWith || []).filter(id => id !== targetCountry.id);
        updatedTarget.atWarWith = (updatedTarget.atWarWith || []).filter(id => id !== playerCountry.id);
        newRelation = -20;
        updatedPlayer.defcon = 4;
        updatedTarget.defcon = 4;
        updatedPlayer.mobilization = 'Paz';
        updatedTarget.mobilization = 'Paz';
        updatedBilateral.score = -20;
        message = `TRATADO DE PAZ ASSINADO! As hostilidades com ${targetCountry.name} cessaram formalmente.`;
        newsHeadline = `${playerCountry.name} e ${targetCountry.name} assinam cessar-fogo e encerram conflito armado.`;
      } else {
        return {
          success: false,
          message: `${targetCountry.name} rejeita veementemente os termos de paz e segue combatendo até a capitulação!`,
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      break;
    }

    case 'NUCLEAR_STRIKE_TACTICAL': {
      if (updatedPlayer.armedForces.nuclearWarheads <= 0) {
        return {
          success: false,
          message: 'Sua nação não possui ogivas nucleares operacionais no inventário estratégico.',
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      const nucRes = executeNuclearStrike(updatedPlayer, updatedTarget, 'TACTICAL');
      updatedPlayer = nucRes.updatedAttacker;
      updatedTarget = nucRes.updatedTarget;
      newRelation = -100;
      updatedBilateral.score = -100;
      updatedBilateral.historicalGrievances.push('Ataque nuclear tático devastador');
      message = nucRes.message;
      newsHeadline = nucRes.newsHeadline;
      break;
    }

    case 'NUCLEAR_STRIKE_STRATEGIC': {
      if (updatedPlayer.armedForces.nuclearWarheads <= 0) {
        return {
          success: false,
          message: 'Sua nação não possui ogivas nucleares operacionais no inventário estratégico.',
          updatedPlayerCountry: playerCountry,
          updatedTargetCountry: targetCountry,
          newRelationScore: currentRelation,
          updatedBilateralRelation: existingBilateral,
        };
      }
      const nucRes = executeNuclearStrike(updatedPlayer, updatedTarget, 'STRATEGIC');
      updatedPlayer = nucRes.updatedAttacker;
      updatedTarget = nucRes.updatedTarget;
      newRelation = -100;
      updatedBilateral.score = -100;
      updatedBilateral.historicalGrievances.push('Holocausto nuclear estratégico total');
      message = nucRes.message;
      newsHeadline = nucRes.newsHeadline;
      break;
    }

    default:
      break;
  }

  const logEntry: DiplomaticLogEntry = {
    id: `diplog_${Date.now()}_${Math.random()}`,
    date: dateLabel,
    actorId: playerCountry.id,
    targetId: targetCountry.id,
    action,
    details: message,
    impact: newRelation - currentRelation,
  };

  return {
    success,
    message,
    updatedPlayerCountry: updatedPlayer,
    updatedTargetCountry: updatedTarget,
    newRelationScore: newRelation,
    updatedBilateralRelation: updatedBilateral,
    newsHeadline,
    logEntry,
    collectiveDefenseAlerts,
  };
}

/**
 * Handles an application from a country to join an alliance.
 */
export function requestJoinAlliance(
  allianceId: string,
  countryId: string,
  alliances: Record<string, Alliance>,
  countries: Record<string, Country>,
  relations: Record<string, Record<string, number>>
): {
  success: boolean;
  message: string;
  updatedAlliances: Record<string, Alliance>;
  updatedCountries: Record<string, Country>;
  logEntry?: DiplomaticLogEntry;
} {
  const alliance = alliances[allianceId];
  const country = countries[countryId];

  if (!alliance || !country) {
    return { success: false, message: 'Aliança ou país inválido.', updatedAlliances: alliances, updatedCountries: countries };
  }

  if (alliance.members.includes(countryId) || country.alliances?.includes(allianceId)) {
    return { success: false, message: `${country.name} já é membro de ${alliance.name}.`, updatedAlliances: alliances, updatedCountries: countries };
  }

  // Check if at war with any existing member
  for (const memberId of alliance.members) {
    if (country.atWarWith?.includes(memberId)) {
      return {
        success: false,
        message: `Adesão negada: ${country.name} está em guerra ativa com ${countries[memberId]?.name || memberId}, estado-membro da aliança.`,
        updatedAlliances: alliances,
        updatedCountries: countries,
      };
    }
  }

  // Check leader's approval or average member relationship
  const leaderId = alliance.leaderId || alliance.members[0];
  const leader = countries[leaderId];
  const relationWithLeader = relations[countryId]?.[leaderId] ?? relations[leaderId]?.[countryId] ?? 0;

  let minRelationRequired = 35;
  if (alliance.type === 'Militar') minRelationRequired = 45;
  if (allianceId === 'EU') minRelationRequired = 50;

  if (relationWithLeader < minRelationRequired) {
    return {
      success: false,
      message: `Adesão negada pelo líder do bloco (${leader?.name || leaderId}). É necessária relação de pelo menos +${minRelationRequired} (Atual: ${relationWithLeader > 0 ? `+${relationWithLeader}` : relationWithLeader}).`,
      updatedAlliances: alliances,
      updatedCountries: countries,
    };
  }

  const updatedAlliances: Record<string, Alliance> = JSON.parse(JSON.stringify(alliances));
  const updatedCountries: Record<string, Country> = JSON.parse(JSON.stringify(countries));

  updatedAlliances[allianceId].members = Array.from(new Set([...updatedAlliances[allianceId].members, countryId]));
  updatedCountries[countryId].alliances = Array.from(new Set([...(updatedCountries[countryId].alliances || []), allianceId]));

  const logEntry: DiplomaticLogEntry = {
    id: `diplog_join_${Date.now()}_${countryId}_${allianceId}`,
    date: 'Turno Atual',
    actorId: countryId,
    targetId: leaderId,
    action: 'JOIN_ALLIANCE',
    details: `${country.name} ingressou formalmente no bloco ${alliance.name} (${alliance.acronym}).`,
    impact: 25,
  };

  return {
    success: true,
    message: `Parabéns! ${country.name} foi aceito e ratificado como novo estado-membro de ${alliance.name} (${alliance.acronym})!`,
    updatedAlliances,
    updatedCountries,
    logEntry,
  };
}

/**
 * Handles leaving an alliance.
 */
export function requestLeaveAlliance(
  allianceId: string,
  countryId: string,
  alliances: Record<string, Alliance>,
  countries: Record<string, Country>
): {
  success: boolean;
  message: string;
  updatedAlliances: Record<string, Alliance>;
  updatedCountries: Record<string, Country>;
  logEntry?: DiplomaticLogEntry;
} {
  const alliance = alliances[allianceId];
  const country = countries[countryId];

  if (!alliance || !country) {
    return { success: false, message: 'Aliança ou país inválido.', updatedAlliances: alliances, updatedCountries: countries };
  }

  if (!alliance.members.includes(countryId) && !country.alliances?.includes(allianceId)) {
    return { success: false, message: `${country.name} não faz parte de ${alliance.name}.`, updatedAlliances: alliances, updatedCountries: countries };
  }

  const updatedAlliances: Record<string, Alliance> = JSON.parse(JSON.stringify(alliances));
  const updatedCountries: Record<string, Country> = JSON.parse(JSON.stringify(countries));

  updatedAlliances[allianceId].members = updatedAlliances[allianceId].members.filter(id => id !== countryId);
  updatedCountries[countryId].alliances = (updatedCountries[countryId].alliances || []).filter(id => id !== allianceId);

  // If leader leaves, reassign leader
  if (updatedAlliances[allianceId].leaderId === countryId) {
    updatedAlliances[allianceId].leaderId = updatedAlliances[allianceId].members[0];
  }

  const logEntry: DiplomaticLogEntry = {
    id: `diplog_leave_${Date.now()}_${countryId}_${allianceId}`,
    date: 'Turno Atual',
    actorId: countryId,
    targetId: alliance.leaderId,
    action: 'LEAVE_ALLIANCE',
    details: `${country.name} formalizou sua desfiliação e deixou o bloco ${alliance.name}.`,
    impact: -20,
  };

  return {
    success: true,
    message: `${country.name} formalizou sua saída de ${alliance.name}. Cláusulas de integração e defesa mútua foram canceladas.`,
    updatedAlliances,
    updatedCountries,
    logEntry,
  };
}

/**
 * Calculates alliance-wide perks and benefits for a country.
 */
export function calculateAlliancePerks(
  country: Country,
  alliances: Record<string, Alliance>
): {
  gdpGrowthBonus: number;
  readinessBonus: number;
  tradeSynergyDescription: string[];
} {
  let gdpGrowthBonus = 0;
  let readinessBonus = 0;
  const tradeSynergyDescription: string[] = [];

  for (const allianceId of country.alliances || []) {
    const alliance = alliances[allianceId];
    if (!alliance) continue;

    if (alliance.type === 'Econômico') {
      gdpGrowthBonus += +(0.05 * Math.min(6, alliance.members.length)).toFixed(2);
      tradeSynergyDescription.push(`Livre comércio e integração de mercado em ${alliance.acronym}`);
    } else if (alliance.type === 'Militar') {
      readinessBonus += 5;
      tradeSynergyDescription.push(`Garantia de segurança coletiva (Art. 5º) em ${alliance.acronym}`);
    } else if (alliance.type === 'Energético') {
      gdpGrowthBonus += 0.15;
      tradeSynergyDescription.push(`Regulação de preços energéticos em ${alliance.acronym}`);
    }
  }

  return { gdpGrowthBonus, readinessBonus, tradeSynergyDescription };
}

/**
 * Simulates passive diplomatic drift between all countries every turn.
 */
export function processDiplomaticDrift(
  relations: Record<string, Record<string, number>>,
  countries: Record<string, Country>,
  _alliances: Record<string, Alliance>,
  bilateralRelations?: Record<string, Record<string, BilateralRelation>>
): {
  updatedRelations: Record<string, Record<string, number>>;
  updatedBilateralRelations: Record<string, Record<string, BilateralRelation>>;
} {
  const newRelations: Record<string, Record<string, number>> = JSON.parse(JSON.stringify(relations));
  const newBilateral: Record<string, Record<string, BilateralRelation>> = bilateralRelations
    ? JSON.parse(JSON.stringify(bilateralRelations))
    : initializeBilateralRelations(countries, relations);

  const countryIds = Object.keys(countries);

  for (const c1 of countryIds) {
    if (!newRelations[c1]) newRelations[c1] = {};
    if (!newBilateral[c1]) newBilateral[c1] = {};

    for (const c2 of countryIds) {
      if (c1 === c2) continue;

      let score = newRelations[c1][c2] ?? 0;
      const country1 = countries[c1];
      const country2 = countries[c2];

      if (!country1 || !country2) continue;

      const bilateral = newBilateral[c1][c2] || {
        targetId: c2,
        score,
        treaties: [],
        tradeVolume: 10,
        intelNetworkLevel: 25,
        embargo: false,
        historicalGrievances: [],
      };

      // Countries at war stay locked at -100
      if (country1.atWarWith?.includes(c2) || country2.atWarWith?.includes(c1)) {
        score = -100;
        bilateral.score = -100;
        newRelations[c1][c2] = -100;
        newBilateral[c1][c2] = bilateral;
        continue;
      }

      // Shared alliance convergence
      const sharedAlliance = country1.alliances?.some(a => country2.alliances?.includes(a));
      if (sharedAlliance && score < 80) {
        score += 1;
      }

      // Active treaties maintain positive baseline
      if (bilateral.treaties.includes('FTA') && score < 40) {
        score += 1;
      }
      if (bilateral.treaties.includes('DEFENSE_PACT') && score < 70) {
        score += 1;
      }

      // Sanctions penalty
      if (country1.sanctionsImposedOn?.includes(c2) || country2.sanctionsImposedOn?.includes(c1) || bilateral.embargo) {
        if (score > -80) score -= 2;
      }

      // De-dollarization friction with USA and affinity with BRICS
      if (country1.tradeCurrencyPreference === 'LOCAL_BRICS') {
        if (c2 === 'USA' && score > -50) score -= 1;
        if ((c2 === 'CHN' || c2 === 'RUS' || c2 === 'IND') && score < 75) score += 1;
      }

      // Intel decay if low relation
      if (score < 0 && bilateral.intelNetworkLevel > 15) {
        bilateral.intelNetworkLevel = Math.max(15, bilateral.intelNetworkLevel - 1);
      }

      score = Math.max(-100, Math.min(100, score));
      bilateral.score = score;
      newRelations[c1][c2] = score;
      newBilateral[c1][c2] = bilateral;
    }
  }

  return {
    updatedRelations: newRelations,
    updatedBilateralRelations: newBilateral,
  };
}

// -------------------------------------------------------------
// Mecânicas do Conselho de Segurança e Assembleia Geral da ONU
// -------------------------------------------------------------

export function voteOnUNResolution(
  resolutions: UNResolution[],
  resolutionId: string,
  countryId: string,
  vote: 'FOR' | 'AGAINST' | 'ABSTAIN' | 'VETO',
  isP5: boolean
): { updatedResolutions: UNResolution[]; message: string } {
  const nextRes = resolutions.map(res => {
    if (res.id !== resolutionId) return res;

    // Remove previous votes by this country
    const votesFor = res.votesFor.filter(id => id !== countryId);
    const votesAgainst = res.votesAgainst.filter(id => id !== countryId);
    const votesAbstain = res.votesAbstain.filter(id => id !== countryId);
    let p5Veto = res.p5VetoedBy;

    if (vote === 'VETO') {
      if (isP5) {
        p5Veto = countryId;
        votesAgainst.push(countryId);
        res.status = 'vetoed';
      } else {
        votesAgainst.push(countryId);
      }
    } else if (vote === 'FOR') {
      votesFor.push(countryId);
      if (p5Veto === countryId) p5Veto = undefined;
    } else if (vote === 'AGAINST') {
      votesAgainst.push(countryId);
    } else {
      votesAbstain.push(countryId);
      if (p5Veto === countryId) p5Veto = undefined;
    }

    return {
      ...res,
      votesFor,
      votesAgainst,
      votesAbstain,
      p5VetoedBy: p5Veto,
    };
  });

  const msg = vote === 'VETO'
    ? 'VETO PERMANENTE LANÇADO: Como membro permanente do CSNU, sua nação barrou a resolução.'
    : `Voto registrado (${vote === 'FOR' ? 'A Favor' : vote === 'AGAINST' ? 'Contra' : 'Abstenção'}) na Assembleia da ONU.`;

  return { updatedResolutions: nextRes, message: msg };
}

export function proposeNewUNResolution(
  resolutions: UNResolution[],
  proposerId: string,
  title: string,
  category: UNResolution['category'],
  description: string,
  turnCount: number,
  effects: UNResolution['effects'],
  targetCountryId?: string
): { updatedResolutions: UNResolution[]; message: string } {
  const newRes: UNResolution = {
    id: `un_res_${Date.now()}`,
    title,
    category,
    description,
    proposerId,
    targetCountryId,
    status: 'voting',
    votesFor: [proposerId],
    votesAgainst: [],
    votesAbstain: [],
    turnProposed: turnCount,
    effectDescription: description,
    effects,
  };

  return {
    updatedResolutions: [newRes, ...resolutions],
    message: `Resolução submetida com sucesso à pauta do Conselho de Segurança da ONU!`,
  };
}

/**
 * Simulates AI country voting on UN resolutions based on national interest, alliances, and relations.
 */
function simulateAIVotingOnResolution(
  res: UNResolution,
  countries: Record<string, Country>,
  relations: Record<string, Record<string, number>>,
  playerCountryId?: string
): UNResolution {
  const updatedRes = { ...res };
  const votesFor = new Set(updatedRes.votesFor);
  const votesAgainst = new Set(updatedRes.votesAgainst);
  const votesAbstain = new Set(updatedRes.votesAbstain);
  let p5Veto = updatedRes.p5VetoedBy;

  const countryList = Object.values(countries).filter(c => c.id !== playerCountryId);

  for (const country of countryList) {
    const cid = country.id;
    // If already voted, keep choice unless neutral
    if (votesFor.has(cid) || votesAgainst.has(cid) || votesAbstain.has(cid)) {
      continue;
    }

    const isP5 = P5_MEMBERS.includes(cid);
    const relProposer = relations[cid]?.[res.proposerId] ?? relations[res.proposerId]?.[cid] ?? 0;
    const relTarget = res.targetCountryId ? (relations[cid]?.[res.targetCountryId] ?? relations[res.targetCountryId]?.[cid] ?? 0) : 0;
    const isTarget = res.targetCountryId === cid;
    const sharedAllianceWithTarget = res.targetCountryId ? country.alliances?.some(a => countries[res.targetCountryId!]?.alliances?.includes(a)) : false;

    if (res.category === 'Sanções') {
      if (isTarget) {
        if (isP5) p5Veto = cid;
        votesAgainst.add(cid);
      } else if (sharedAllianceWithTarget || relTarget > 35) {
        if (isP5 && relTarget > 50) p5Veto = cid;
        votesAgainst.add(cid);
      } else if (relTarget < -20 || relProposer > 30) {
        votesFor.add(cid);
      } else {
        votesAbstain.add(cid);
      }
    } else if (res.category === 'Paz') {
      if (isTarget && (country.warExhaustion || 0) < 20 && (country.atWarWith || []).length > 0) {
        if (isP5) p5Veto = cid;
        votesAgainst.add(cid);
      } else if (relProposer >= -10) {
        votesFor.add(cid);
      } else {
        votesAbstain.add(cid);
      }
    } else if (res.category === 'Clima') {
      const isOPEC = country.alliances?.includes('OPEC');
      if (isOPEC) {
        votesAbstain.add(cid);
      } else if (relProposer > -20) {
        votesFor.add(cid);
      } else {
        votesAgainst.add(cid);
      }
    } else if (res.category === 'Não-Proliferação') {
      const isNuclear = (country.armedForces?.nuclearWarheads || 0) > 0;
      if (isP5 && isNuclear && relProposer < 20) {
        votesAbstain.add(cid);
      } else {
        votesFor.add(cid);
      }
    } else {
      // Default: vote based on relationship with proposer
      if (relProposer >= 15) {
        votesFor.add(cid);
      } else if (relProposer <= -25) {
        votesAgainst.add(cid);
      } else {
        votesAbstain.add(cid);
      }
    }
  }

  updatedRes.votesFor = Array.from(votesFor);
  updatedRes.votesAgainst = Array.from(votesAgainst);
  updatedRes.votesAbstain = Array.from(votesAbstain);
  updatedRes.p5VetoedBy = p5Veto;
  if (p5Veto) {
    updatedRes.status = 'vetoed';
  }

  return updatedRes;
}

export function processUNResolutionsTurn(
  resolutions: UNResolution[],
  countries: Record<string, Country>,
  turnCount: number,
  relations: Record<string, Record<string, number>> = {},
  playerCountryId?: string
): {
  updatedResolutions: UNResolution[];
  updatedCountries: Record<string, Country>;
  resolutionAlerts: string[];
} {
  const updatedCountries = { ...countries };
  const resolutionAlerts: string[] = [];

  const updatedResolutions = resolutions.map(rawRes => {
    let res = rawRes;
    if (res.status === 'voting') {
      // Run AI voting
      res = simulateAIVotingOnResolution(res, updatedCountries, relations, playerCountryId);
    }

    if (res.status !== 'voting') return res;

    // Resolutions voting for 2+ turns are resolved
    const age = turnCount - res.turnProposed;
    if (age >= 2) {
      if (res.p5VetoedBy) {
        res.status = 'vetoed';
        resolutionAlerts.push(`VETO NA ONU: A resolução "${res.title}" foi vetada por ${countries[res.p5VetoedBy]?.name || res.p5VetoedBy}.`);
        return res;
      }

      const totalVotes = res.votesFor.length + res.votesAgainst.length;
      const passRate = totalVotes > 0 ? res.votesFor.length / totalVotes : 0;

      if (passRate >= 0.60 && res.votesFor.length >= 3) {
        res.status = 'passed';
        resolutionAlerts.push(`RESOLUÇÃO DA ONU APROVADA: "${res.title}" foi ratificada com ${res.votesFor.length} votos a favor!`);

        // Apply effects
        if (res.effects.sanctionTarget && res.targetCountryId && updatedCountries[res.targetCountryId]) {
          const target = updatedCountries[res.targetCountryId];
          target.gdpGrowth = Math.max(-6, +(target.gdpGrowth - 0.8).toFixed(2));
          target.inflation = +(target.inflation + 1.5).toFixed(2);
        }

        if (res.effects.forcePeaceTarget && res.targetCountryId && updatedCountries[res.targetCountryId]) {
          const target = updatedCountries[res.targetCountryId];
          target.atWarWith = [];
          target.defcon = 4;
          target.mobilization = 'Paz';
        }

        if (res.effects.gdpGrowthBoostAll) {
          for (const c of Object.values(updatedCountries)) {
            c.gdpGrowth = +(c.gdpGrowth + (res.effects.gdpGrowthBoostAll || 0)).toFixed(2);
          }
        }
      } else {
        res.status = 'rejected';
        resolutionAlerts.push(`RESOLUÇÃO REJEITADA: "${res.title}" não obteve maioria qualificada (${res.votesFor.length} a favor, ${res.votesAgainst.length} contra).`);
      }
    }
    return res;
  });

  return {
    updatedResolutions,
    updatedCountries,
    resolutionAlerts,
  };
}

