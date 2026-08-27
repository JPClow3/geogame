import { Country } from '../types/country';
import { Alliance, DiplomaticActionType, UNResolution } from '../types/diplomacy';

export interface DiplomaticActionResult {
  success: boolean;
  message: string;
  updatedPlayerCountry: Country;
  updatedTargetCountry: Country;
  newRelationScore: number;
  newsHeadline?: string;
}


export function executeDiplomaticAction(
  action: DiplomaticActionType,
  playerCountry: Country,
  targetCountry: Country,
  currentRelation: number,
  _alliances: Record<string, Alliance>
): DiplomaticActionResult {

  let updatedPlayer = { ...playerCountry };
  let updatedTarget = { ...targetCountry };
  let newRelation = currentRelation;
  let success = true;
  let message = '';
  let newsHeadline = '';

  switch (action) {
    case 'IMPROVE_RELATIONS': {
      if (updatedPlayer.treasury < 0.5) {
        return { success: false, message: 'Tesouro insuficiente para financiar missão diplomática de alto nível ($0.5B necessários).', updatedPlayerCountry: playerCountry, updatedTargetCountry: targetCountry, newRelationScore: currentRelation };
      }
      updatedPlayer.treasury -= 0.5;
      const boost = Math.round(8 + Math.random() * 8);
      newRelation = Math.min(100, currentRelation + boost);
      message = `Missão diplomática bem-sucedida em ${targetCountry.name}! As relações bilaterais melhoraram em +${boost} pontos.`;
      newsHeadline = `Delegação de ${playerCountry.name} e ${targetCountry.name} concluem cúpula bilateral de aproximação.`;
      break;
    }

    case 'EXPEL_DIPLOMATS': {
      newRelation = Math.max(-100, currentRelation - 30);
      message = `Diplomatas de ${targetCountry.name} foram expulsos do país. Tensão diplomática declarada.`;
      newsHeadline = `${playerCountry.name} expulsa embaixador e adidos diplomáticos de ${targetCountry.name}.`;
      break;
    }

    case 'SIGN_FTA': {
      if (currentRelation < 25) {
        return { success: false, message: `${targetCountry.name} recusa Acordo de Livre Comércio. É necessária relação diplomática mínima de +25.`, updatedPlayerCountry: playerCountry, updatedTargetCountry: targetCountry, newRelationScore: currentRelation };
      }
      newRelation = Math.min(100, currentRelation + 15);
      updatedPlayer.gdpGrowth = +(updatedPlayer.gdpGrowth + 0.3).toFixed(2);
      updatedTarget.gdpGrowth = +(updatedTarget.gdpGrowth + 0.3).toFixed(2);
      message = `Tratado de Livre Comércio (TLC) assinado com sucesso com ${targetCountry.name}! Aumento no crescimento do PIB para ambas as nações.`;
      newsHeadline = `${playerCountry.name} e ${targetCountry.name} assinam Tratado Histórico de Livre Comércio e Tarifas Zero.`;
      break;
    }

    case 'DEFENSE_PACT': {
      if (currentRelation < 55) {
        return { success: false, message: `${targetCountry.name} exige alinhamento e confiança mútua superior (+55) para assinar um Pacto de Defesa Militar.`, updatedPlayerCountry: playerCountry, updatedTargetCountry: targetCountry, newRelationScore: currentRelation };
      }
      newRelation = Math.min(100, currentRelation + 20);
      message = `Pacto Militar de Assistência e Defesa Mútua ratificado com ${targetCountry.name}!`;
      newsHeadline = `${playerCountry.name} e ${targetCountry.name} formalizam aliança estratégica de segurança e defesa mútua.`;
      break;
    }

    case 'NON_AGGRESSION': {
      if (currentRelation < -30) {
        return { success: false, message: `Relações muito hostis para que ${targetCountry.name} aceite um Tratado de Não-Agressão.`, updatedPlayerCountry: playerCountry, updatedTargetCountry: targetCountry, newRelationScore: currentRelation };
      }
      newRelation = Math.min(100, currentRelation + 10);
      message = `Pacto de Não-Agressão assinado por 5 anos com ${targetCountry.name}.`;
      newsHeadline = `${playerCountry.name} e ${targetCountry.name} assinam Tratado de Não-Agressão e Desmilitarização de Fronteira.`;
      break;
    }

    case 'SANCTION': {
      const sanctionsImposed = new Set(updatedPlayer.sanctionsImposedOn);
      sanctionsImposed.add(targetCountry.id);
      updatedPlayer.sanctionsImposedOn = Array.from(sanctionsImposed);

      const sanctionsSuffered = new Set(updatedTarget.sanctionsSufferedFrom);
      sanctionsSuffered.add(playerCountry.id);
      updatedTarget.sanctionsSufferedFrom = Array.from(sanctionsSuffered);

      newRelation = Math.max(-100, currentRelation - 45);
      updatedTarget.gdpGrowth = Math.max(-5, +(updatedTarget.gdpGrowth - 0.6).toFixed(2));
      updatedTarget.inflation = +(updatedTarget.inflation + 1.2).toFixed(2);
      message = `Sanções e embargo financeiro rigoroso impostos contra ${targetCountry.name}!`;
      newsHeadline = `${playerCountry.name} decreta duras sanções econômicas e bloqueio financeiro contra ${targetCountry.name}.`;
      break;
    }

    case 'LIFT_SANCTION': {
      updatedPlayer.sanctionsImposedOn = updatedPlayer.sanctionsImposedOn.filter(id => id !== targetCountry.id);
      updatedTarget.sanctionsSufferedFrom = updatedTarget.sanctionsSufferedFrom.filter(id => id !== playerCountry.id);
      newRelation = Math.min(100, currentRelation + 25);
      message = `Sanções econômicas contra ${targetCountry.name} revogadas.`;
      newsHeadline = `${playerCountry.name} remove sanções econômicas e reabre comércio com ${targetCountry.name}.`;
      break;
    }

    case 'FOREIGN_AID': {
      const aidAmount = 2.0; // $2B
      if (updatedPlayer.treasury < aidAmount) {
        return { success: false, message: `Tesouro insuficiente para enviar pacote de ajuda externa ($${aidAmount}B necessários).`, updatedPlayerCountry: playerCountry, updatedTargetCountry: targetCountry, newRelationScore: currentRelation };
      }
      updatedPlayer.treasury -= aidAmount;
      updatedTarget.treasury += aidAmount;
      const boost = 22;
      newRelation = Math.min(100, currentRelation + boost);
      updatedPlayer.influenceScore = Math.min(100, updatedPlayer.influenceScore + 2);
      message = `Pacote de assistência ao desenvolvimento de $${aidAmount}B enviado com sucesso a ${targetCountry.name}! Relações subiram em +${boost}.`;
      newsHeadline = `${playerCountry.name} envia $${aidAmount}B em ajuda humanitária e infraestrutura para ${targetCountry.name}.`;
      break;
    }

    case 'COVERT_CYBER': {
      const cyberSuccessOdds = (playerCountry.armedForces.cyberPower / (playerCountry.armedForces.cyberPower + targetCountry.armedForces.cyberPower)) * 100;
      const roll = Math.random() * 100;
      if (roll < cyberSuccessOdds) {
        newRelation = Math.max(-100, currentRelation - 25);
        updatedTarget.stability = Math.max(5, updatedTarget.stability - 12);
        message = `OPERAÇÃO CIBERNÉTICA BEM-SUCEDIDA! Redes de inteligência e usinas em ${targetCountry.name} foram temporariamente paralisadas sem rastros conclusivos.`;
        newsHeadline = `Misterioso ataque cibernético desativa sistemas bancários em ${targetCountry.name}.`;
      } else {
        newRelation = Math.max(-100, currentRelation - 50);
        updatedPlayer.stability = Math.max(5, updatedPlayer.stability - 5);
        message = `FALHA NA OPERAÇÃO CIBERNÉTICA! Os hackers foram interceptados e as agências de ${targetCountry.name} expuseram o envolvimento do seu governo!`;
        newsHeadline = `ESCÂNDALO: ${targetCountry.name} acusa formalmente ${playerCountry.name} de tentativa de sabotagem cibernética!`;
      }
      break;
    }

    case 'COVERT_TECH_THEFT': {
      if (updatedPlayer.treasury < 1.5) {
        return { success: false, message: 'Tesouro insuficiente para financiar operação de espionagem tecnológica ($1.5B necessários).', updatedPlayerCountry: playerCountry, updatedTargetCountry: targetCountry, newRelationScore: currentRelation };
      }
      updatedPlayer.treasury -= 1.5;
      const odds = Math.min(85, Math.max(25, 45 + (playerCountry.armedForces.cyberPower - targetCountry.armedForces.cyberPower) * 0.5));
      const roll = Math.random() * 100;
      if (roll < odds) {
        updatedPlayer.gdpGrowth = +(updatedPlayer.gdpGrowth + 0.4).toFixed(2);
        updatedPlayer.budgetExpenses.researchTech += 0.5;
        newRelation = Math.max(-100, currentRelation - 15);
        message = `ESPIONAGEM INDUSTRIAL BEM-SUCEDIDA: Plantas e patentes confidenciais de semicondutores e defesa de ${targetCountry.name} foram copiadas com sucesso!`;
      } else {
        newRelation = Math.max(-100, currentRelation - 40);
        message = `FALHA DE ESPIONAGEM: Agentes infiltrados em ${targetCountry.name} foram desmascarados e presos!`;
        newsHeadline = `CRISE DIPLOMÁTICA: Espiões a serviço de ${playerCountry.name} são detidos em ${targetCountry.name}.`;
      }
      break;
    }

    case 'COVERT_DESTABILIZE': {
      if (updatedPlayer.treasury < 2.0) {
        return { success: false, message: 'Tesouro insuficiente para financiar desestabilização política clandestina ($2.0B necessários).', updatedPlayerCountry: playerCountry, updatedTargetCountry: targetCountry, newRelationScore: currentRelation };
      }
      updatedPlayer.treasury -= 2.0;
      const odds = 60;
      const roll = Math.random() * 100;
      if (roll < odds) {
        updatedTarget.stability = Math.max(5, updatedTarget.stability - 15);
        updatedTarget.approvalRating = Math.max(5, updatedTarget.approvalRating - 10);
        newRelation = Math.max(-100, currentRelation - 20);
        message = `GUERRA HÍBRIDA: Financiamento a grupos de oposição e campanhas de desinformação desestabilizaram a política interna de ${targetCountry.name}.`;
      } else {
        newRelation = Math.max(-100, currentRelation - 45);
        message = `OPERAÇÃO FRACASSADA: O governo de ${targetCountry.name} interceptou os fundos clandestinos e expôs a interferência internacional!`;
        newsHeadline = `${targetCountry.name} expõe esquema de financiamento ilícito de agências de inteligência de ${playerCountry.name}.`;
      }
      break;
    }

    case 'COVERT_SABOTAGE': {
      if (updatedPlayer.treasury < 2.5) {
        return { success: false, message: 'Tesouro insuficiente para missão de sabotagem em infraestrutura ($2.5B necessários).', updatedPlayerCountry: playerCountry, updatedTargetCountry: targetCountry, newRelationScore: currentRelation };
      }
      updatedPlayer.treasury -= 2.5;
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
        message = `SABOTAGEM BEM-SUCEDIDA: Explosões inexplicáveis paralisaram refinarias e depósitos estratégicos em ${targetCountry.name}!`;
      } else {
        newRelation = Math.max(-100, currentRelation - 55);
        message = `SABOTADORES INTERCEPTADOS: Forças especiais de ${targetCountry.name} neutralizaram os comandos de sabotagem antes da detonação!`;
        newsHeadline = `TENTATIVA DE SABOTAGEM: ${targetCountry.name} neutraliza célula terrorista patrocinada por ${playerCountry.name}.`;
      }
      break;
    }

    case 'DECLARE_WAR': {
      newRelation = -100;
      updatedPlayer.atWarWith = Array.from(new Set([...updatedPlayer.atWarWith, targetCountry.id]));
      updatedTarget.atWarWith = Array.from(new Set([...updatedTarget.atWarWith, playerCountry.id]));
      updatedPlayer.defcon = 2;
      updatedTarget.defcon = 2;
      updatedPlayer.mobilization = 'Geral';
      updatedTarget.mobilization = 'Geral';
      message = `GUERRA DECLARADA contra ${targetCountry.name}! Forças armadas em estado de alerta máximo DEFCON 2.`;
      newsHeadline = `URGENTE: ${playerCountry.name} declara estado de GUERRA contra ${targetCountry.name}!`;
      break;
    }

    case 'OFFER_PEACE': {
      const warFatigueAcceptance = (targetCountry.warExhaustion > 40 || updatedPlayer.armedForces.armyDivisions > targetCountry.armedForces.armyDivisions * 2);
      if (warFatigueAcceptance || currentRelation > -40) {
        updatedPlayer.atWarWith = updatedPlayer.atWarWith.filter(id => id !== targetCountry.id);
        updatedTarget.atWarWith = updatedTarget.atWarWith.filter(id => id !== playerCountry.id);
        newRelation = -20;
        updatedPlayer.defcon = 4;
        updatedTarget.defcon = 4;
        message = `TRATADO DE PAZ ASSINADO! As hostilidades com ${targetCountry.name} cessaram formalmente.`;
        newsHeadline = `${playerCountry.name} e ${targetCountry.name} assinam cessar-fogo e encerram conflito armado.`;
      } else {
        return { success: false, message: `${targetCountry.name} rejeita veementemente os termos de paz e segue combatendo até a capitulação!`, updatedPlayerCountry: playerCountry, updatedTargetCountry: targetCountry, newRelationScore: currentRelation };
      }
      break;
    }

    default:
      break;
  }

  return {
    success,
    message,
    updatedPlayerCountry: updatedPlayer,
    updatedTargetCountry: updatedTarget,
    newRelationScore: newRelation,
    newsHeadline,
  };
}


// Simula a evolução diplomática passiva entre nações a cada turno
export function processDiplomaticDrift(
  relations: Record<string, Record<string, number>>,
  countries: Record<string, Country>,
  _alliances: Record<string, Alliance>
): Record<string, Record<string, number>> {

  const newRelations: Record<string, Record<string, number>> = JSON.parse(JSON.stringify(relations));

  for (const c1 of Object.keys(countries)) {
    if (!newRelations[c1]) newRelations[c1] = {};

    for (const c2 of Object.keys(countries)) {
      if (c1 === c2) continue;

      let score = newRelations[c1][c2] ?? 0;
      const country1 = countries[c1];
      const country2 = countries[c2];

      if (!country1 || !country2) continue;

      // Países em guerra permanecem em -100
      if (country1.atWarWith?.includes(c2)) {
        newRelations[c1][c2] = -100;
        continue;
      }

      // Se compartilham mesma aliança, tendem a convergir para afinidade positiva
      const sharedAlliance = country1.alliances?.some(a => country2.alliances?.includes(a));
      if (sharedAlliance) {
        if (score < 75) score += 1;
      }

      // Se há sanções aplicadas, relações degradam
      if (country1.sanctionsImposedOn?.includes(c2) || country2.sanctionsImposedOn?.includes(c1)) {
        if (score > -80) score -= 2;
      }

      newRelations[c1][c2] = Math.max(-100, Math.min(100, score));
    }
  }

  return newRelations;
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

    // Remover voto prévio do país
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

export function processUNResolutionsTurn(
  resolutions: UNResolution[],
  countries: Record<string, Country>,
  turnCount: number
): {
  updatedResolutions: UNResolution[];
  updatedCountries: Record<string, Country>;
  resolutionAlerts: string[];
} {
  const updatedCountries = { ...countries };
  const resolutionAlerts: string[] = [];

  const updatedResolutions = resolutions.map(res => {
    if (res.status !== 'voting') return res;

    // Resoluções em votação há mais de 3 turnos são apuradas
    const age = turnCount - res.turnProposed;
    if (age >= 2) {
      // Se houver veto P5
      if (res.p5VetoedBy) {
        res.status = 'vetoed';
        resolutionAlerts.push(`VETO NA ONU: A resolução "${res.title}" foi vetada por ${countries[res.p5VetoedBy]?.name || res.p5VetoedBy}.`);
        return res;
      }

      const totalVotes = res.votesFor.length + res.votesAgainst.length;
      const passRate = totalVotes > 0 ? res.votesFor.length / totalVotes : 0;

      if (passRate >= 0.60 && res.votesFor.length >= 3) {
        res.status = 'passed';
        resolutionAlerts.push(`RESOLUÇÃO DA ONU APROVADA: "${res.title}" foi ratificada pelo Conselho de Segurança!`);

        // Aplicar efeitos
        if (res.effects.sanctionTarget && res.targetCountryId && updatedCountries[res.targetCountryId]) {
          const target = updatedCountries[res.targetCountryId];
          target.gdpGrowth = Math.max(-6, +(target.gdpGrowth - 0.8).toFixed(2));
          target.inflation = +(target.inflation + 1.5).toFixed(2);
        }

        if (res.effects.forcePeaceTarget && res.targetCountryId && updatedCountries[res.targetCountryId]) {
          const target = updatedCountries[res.targetCountryId];
          target.atWarWith = [];
          target.defcon = 4;
        }

        if (res.effects.gdpGrowthBoostAll) {
          for (const c of Object.values(updatedCountries)) {
            c.gdpGrowth = +(c.gdpGrowth + (res.effects.gdpGrowthBoostAll || 0)).toFixed(2);
          }
        }
      } else {
        res.status = 'rejected';
        resolutionAlerts.push(`RESOLUÇÃO REJEITADA: "${res.title}" não obteve maioria qualificada.`);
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

