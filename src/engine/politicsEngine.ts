import { Country, CountryFactions, RegimeType } from '../types/country';

export interface RegimeTransitionEvent {
  from: RegimeType;
  to: RegimeType;
  title: string;
  message: string;
  type: 'COUP' | 'DEMOCRATIC_TRANSITION' | 'REVOLUTION' | 'AUTHORITARIAN_SHIFT';
}

export interface PoliticsResult {
  updatedCountry: Country;
  approvalDelta: number;
  stabilityDelta: number;
  electionEvent?: {
    reElected: boolean;
    voteShare: number;
    message: string;
    isPlayer?: boolean;
    countryId: string;
  };
  regimeChangeEvent?: RegimeTransitionEvent;
  warning?: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Processa a evolução dinâmica do peso de influência das facções com base em:
 * - Alocação orçamentária do Estado (% do PIB)
 * - Tipo de regime político (Junta Militar, Autocracia, Monarquia, Democracia)
 * - Nível de DEFCON e estado de guerra
 */
function updateDynamicFactionInfluence(country: Country, factions: CountryFactions): CountryFactions {
  const gdp = Math.max(1, country.gdp || 1);
  const budget = country.budgetExpenses;
  const newFactions: CountryFactions = JSON.parse(JSON.stringify(factions));

  // 1. Deriva por Gastos Orçamentários e Políticas Estruturais
  const defenseShare = (budget.defense / gdp) * 100;
  const socialShare = ((budget.healthcare + budget.socialSafety) / gdp) * 100;
  const greenEduShare = ((budget.education + budget.greenTransition) / gdp) * 100;
  const isAtWar = (country.atWarWith || []).length > 0;
  const highDefcon = country.defcon <= 2;

  // Militar: Aumenta com gastos bélicos altos (>2.5% PIB), guerras ativas ou DEFCON 1-2
  let militaryInfluenceTarget = 50;
  if (country.regimeType === 'Junta Militar') {
    militaryInfluenceTarget = 88;
  } else {
    militaryInfluenceTarget += (defenseShare - 2.0) * 8;
    if (isAtWar) militaryInfluenceTarget += 20;
    if (highDefcon) militaryInfluenceTarget += 10;
  }

  // Trabalhadores: Aumenta com gastos sociais altos (>6% PIB) e estabilidade
  let workersInfluenceTarget = 50;
  if (country.regimeType === 'Junta Militar' || country.regimeType === 'Autocracia') {
    workersInfluenceTarget = 35;
  } else {
    workersInfluenceTarget += (socialShare - 5.0) * 4;
  }

  // Oligarcas: Aumenta com impostos corporativos baixos, alta infraestrutura e superávit
  let oligarchsInfluenceTarget = 55;
  if (country.regimeType === 'Monarquia' || country.regimeType === 'Autocracia') {
    oligarchsInfluenceTarget = 75;
  } else {
    oligarchsInfluenceTarget += (25 - country.taxRates.corporateTax) * 0.5 + (budget.infrastructure / gdp) * 50;
  }

  // Juventude: Aumenta com gastos em educação/verde e liberdade civil
  let youthInfluenceTarget = 50;
  if (country.regimeType === 'Junta Militar' || country.regimeType === 'Autocracia') {
    youthInfluenceTarget = 30;
  } else {
    youthInfluenceTarget += (greenEduShare - 3.0) * 5 + (country.civilLiberties - 50) * 0.3;
  }

  // Conservadores: Aumenta em monarquias e com tradição/estabilidade
  let conservativesInfluenceTarget = 50;
  if (country.regimeType === 'Monarquia') {
    conservativesInfluenceTarget = 80;
  } else {
    conservativesInfluenceTarget += (country.stability - 50) * 0.3;
  }

  // Burocracia: Aumenta em autocracias e com tesouro estatal robusto
  let bureaucracyInfluenceTarget = 55;
  if (country.regimeType === 'Autocracia') {
    bureaucracyInfluenceTarget = 75;
  } else {
    bureaucracyInfluenceTarget += (country.treasury > 50 ? 8 : -4);
  }

  // Interpolação suave mensal (90% atual + 10% alvo de deriva)
  newFactions.military.influence = clamp(Math.round(newFactions.military.influence * 0.90 + militaryInfluenceTarget * 0.10), 10, 100);
  newFactions.workers.influence = clamp(Math.round(newFactions.workers.influence * 0.90 + workersInfluenceTarget * 0.10), 10, 100);
  newFactions.oligarchs.influence = clamp(Math.round(newFactions.oligarchs.influence * 0.90 + oligarchsInfluenceTarget * 0.10), 10, 100);
  newFactions.youth.influence = clamp(Math.round(newFactions.youth.influence * 0.90 + youthInfluenceTarget * 0.10), 10, 100);
  newFactions.conservatives.influence = clamp(Math.round(newFactions.conservatives.influence * 0.90 + conservativesInfluenceTarget * 0.10), 10, 100);
  newFactions.bureaucracy.influence = clamp(Math.round(newFactions.bureaucracy.influence * 0.90 + bureaucracyInfluenceTarget * 0.10), 10, 100);

  return newFactions;
}

/**
 * Avalia transições dinâmicas de regime político:
 * - Golpe Militar -> Junta Militar
 * - Revolução Popular -> Democracia ou Autocracia
 * - Transição Democrática pacífica -> Democracia
 * - Degradação Autocrática -> Semi-Democracia ou Autocracia
 */
function processRegimeTransitions(
  country: Country,
  weightedApproval: number,
  newStability: number,
  factions: CountryFactions,
  isPlayer: boolean
): { updatedCountry: Country; regimeChangeEvent?: RegimeTransitionEvent } {
  const clonedFactions = deepClone(factions);
  let updatedCountry: Country = {
    ...country,
    armedForces: deepClone(country.armedForces),
    factions: clonedFactions,
  };
  const currentRegime = country.regimeType;
  let regimeChangeEvent: RegimeTransitionEvent | undefined;

  // 1. Golpe de Estado Militar (Coup d'État) -> Junta Militar
  // Ocorre se a estabilidade estiver em colapso (<= 25) e os militares tiverem força/aprovação para tomar o poder
  const stabilityCrisis = country.stability <= 25 || newStability <= 25;
  const militaryCanCoup = factions.military.influence >= 50 || factions.military.approval >= 45;

  if (stabilityCrisis && militaryCanCoup && currentRegime !== 'Junta Militar') {
    const nextRegime: RegimeType = 'Junta Militar';
    updatedCountry.regimeType = nextRegime;
    updatedCountry.pressFreedom = clamp(country.pressFreedom - 20, 0, 100);
    updatedCountry.civilLiberties = clamp(country.civilLiberties - 25, 0, 100);
    updatedCountry.armedForces.readiness = clamp(country.armedForces.readiness + 15, 0, 100);
    updatedCountry.factions.military.influence = clamp(updatedCountry.factions.military.influence + 25, 10, 95);
    updatedCountry.factions.youth.influence = clamp(updatedCountry.factions.youth.influence - 15, 10, 100);
    updatedCountry.factions.workers.influence = clamp(updatedCountry.factions.workers.influence - 10, 10, 100);
    updatedCountry.stability = clamp(newStability + 15, 25, 60); // Lei marcial restabelece ordem temporária
    updatedCountry.electionInMonths = undefined; // Suspensão das eleições

    if (isPlayer) {
      updatedCountry.leaderName = 'Junta Militar de Salvação Nacional';
    } else {
      updatedCountry.leaderName = `Conselho Militar Provisório de ${country.name}`;
    }

    regimeChangeEvent = {
      from: currentRegime,
      to: nextRegime,
      title: isPlayer ? 'GOLPE MILITAR NO SEU PAÍS!' : `GOLPE DE ESTADO EM ${country.name.toUpperCase()}`,
      message: isPlayer
        ? `GOLPE DE ESTADO! Com o colapso da estabilidade civil (${country.stability}%), as Forças Armadas tomaram os palácios de governo, dissolveram o parlamento e instauraram uma Junta Militar provisória.`
        : `RUPTURA INSTITUCIONAL EM ${country.name}: As Forças Armadas derrubaram o governo civil diante da ingovernabilidade e instalaram uma Junta Militar de emergência.`,
      type: 'COUP',
    };
    return { updatedCountry, regimeChangeEvent };
  }

  // 2. Revolução Popular / Levante de Massa -> Restauração Democrática
  // Ocorre em regimes não democráticos (Autocracia, Junta Militar, Monarquia) com estabilidade crítica (<= 25)
  // e descontentamento massivo da Juventude e dos Trabalhadores
  const isNonDemocratic = currentRegime === 'Autocracia' || currentRegime === 'Junta Militar' || currentRegime === 'Monarquia';
  const popularUnrest = (factions.youth.approval < 35 || factions.workers.approval < 35) &&
                        (factions.youth.influence + factions.workers.influence >= 80);

  if (stabilityCrisis && isNonDemocratic && popularUnrest) {
    const nextRegime: RegimeType = 'Democracia';
    updatedCountry.regimeType = nextRegime;
    updatedCountry.pressFreedom = clamp(country.pressFreedom + 25, 0, 100);
    updatedCountry.civilLiberties = clamp(country.civilLiberties + 25, 0, 100);
    updatedCountry.factions.youth.approval = clamp(updatedCountry.factions.youth.approval + 25, 0, 100);
    updatedCountry.factions.workers.approval = clamp(updatedCountry.factions.workers.approval + 25, 0, 100);
    updatedCountry.factions.military.influence = clamp(updatedCountry.factions.military.influence - 20, 10, 100);
    updatedCountry.stability = clamp(newStability + 18, 30, 65);
    updatedCountry.electionInMonths = 24; // Convocação de eleições constituintes em 2 anos

    if (isPlayer) {
      updatedCountry.leaderName = 'Governo de Transição Democrática';
    } else {
      updatedCountry.leaderName = `Presidente da República de ${country.name}`;
    }

    regimeChangeEvent = {
      from: currentRegime,
      to: nextRegime,
      title: isPlayer ? 'REVOLUÇÃO POPULAR VITORIOSA!' : `REVOLUÇÃO POPULAR EM ${country.name.toUpperCase()}`,
      message: isPlayer
        ? `REVOLUÇÃO POPULAR! Greves gerais e multidões nas ruas derrubaram o regime autoritário anterior, restaurando a Democracia constitucional e convocando eleições gerais.`
        : `REVOLUÇÃO EM ${country.name}: Manifestações massivas e greves civis derrubaram o governo e instauraram a Democracia com convocação de eleições.`,
      type: 'REVOLUTION',
    };
    return { updatedCountry, regimeChangeEvent };
  }

  // 3. Transição Democrática Institucional / Abertura Política
  // Ocorre em Autocracias / Juntas / Semi-Democracias quando o país atinge alta estabilidade (>= 65),
  // amplas liberdades civis (>= 55), liberdade de imprensa (>= 55) e aprovação popular positiva (>= 55).
  if (currentRegime !== 'Democracia' && newStability >= 65 && country.civilLiberties >= 55 && country.pressFreedom >= 55 && weightedApproval >= 55) {
    const nextRegime: RegimeType = 'Democracia';
    updatedCountry.regimeType = nextRegime;
    updatedCountry.pressFreedom = clamp(country.pressFreedom + 10, 0, 100);
    updatedCountry.civilLiberties = clamp(country.civilLiberties + 10, 0, 100);
    updatedCountry.electionInMonths = 36; // Eleições regulares agendadas em 3 anos

    regimeChangeEvent = {
      from: currentRegime,
      to: nextRegime,
      title: isPlayer ? 'TRANSIÇÃO DEMOCRÁTICA CONCLUÍDA!' : `TRANSIÇÃO DEMOCRÁTICA EM ${country.name.toUpperCase()}`,
      message: isPlayer
        ? `TRANSIÇÃO HISTÓRICA! Com a pacificação social, reformas de liberdades civis e consenso nacional, seu país concluiu a transição plena para a Democracia constitucional.`
        : `ABERTURA DEMOCRÁTICA EM ${country.name}: O governo concluiu a transição institucional para a Democracia constitucional, com eleições gerais convocadas.`,
      type: 'DEMOCRATIC_TRANSITION',
    };
    return { updatedCountry, regimeChangeEvent };
  }

  // 4. Degradação Democrática / Backsliding Autoritário
  // Ocorre em Democracias quando as liberdades civis e de imprensa despencam para níveis de regime policial (< 28)
  if (currentRegime === 'Democracia' && country.civilLiberties < 28 && country.pressFreedom < 28) {
    const nextRegime: RegimeType = country.civilLiberties < 18 ? 'Autocracia' : 'Semi-Democracia';
    updatedCountry.regimeType = nextRegime;
    if (nextRegime === 'Autocracia') {
      updatedCountry.electionInMonths = undefined;
    }

    regimeChangeEvent = {
      from: currentRegime,
      to: nextRegime,
      title: isPlayer ? 'EROSÃO DEMOCRÁTICA NACIONAL' : `EROSÃO INSTITUCIONAL EM ${country.name.toUpperCase()}`,
      message: isPlayer
        ? `EROSÃO DEMOCRÁTICA: O endurecimento das leis de segurança, vigilância estatal e enfraquecimento das liberdades civis rebaixou o regime de seu país para ${nextRegime}.`
        : `RETROCESSO DEMOCRÁTICO: Observadores internacionais rebaixaram a classificação política de ${country.name} para ${nextRegime} devido à repressão de liberdades civis.`,
      type: 'AUTHORITARIAN_SHIFT',
    };
    return { updatedCountry, regimeChangeEvent };
  }

  return { updatedCountry, regimeChangeEvent: undefined };
}

export function processCountryPolitics(country: Country, isPlayer: boolean = false): PoliticsResult {
  const { factions, gdpGrowth, inflation, budgetExpenses, taxRates, corruption, warExhaustion } = country;

  // 1. Atualizar Satisfação das Facções (Approval)
  const newFactions: CountryFactions = JSON.parse(JSON.stringify(factions));

  // Oligarcas / Elites Empresariais
  const corpTaxPenalty = (taxRates.corporateTax - 20) * 0.4;
  const growthBonus = (gdpGrowth - 2.0) * 2.5;
  const carbonPenalty = (taxRates.carbonTax > 0 ? taxRates.carbonTax * 0.3 : 0);
  newFactions.oligarchs.approval = clamp(Math.round(
    factions.oligarchs.approval * 0.85 + (50 + growthBonus - corpTaxPenalty - carbonPenalty) * 0.15
  ), 5, 100);

  // Trabalhadores / Sindicatos
  const socialBonus = ((budgetExpenses.healthcare + budgetExpenses.socialSafety) / Math.max(1, country.gdp)) * 80;
  const inflationPenalty = (inflation - 3) * 2.0;
  const vatPenalty = (taxRates.vat - 15) * 0.5;
  newFactions.workers.approval = clamp(Math.round(
    factions.workers.approval * 0.85 + (45 + socialBonus - inflationPenalty - vatPenalty) * 0.15
  ), 5, 100);

  // Militares / Defesa
  const defenseShare = (budgetExpenses.defense / Math.max(1, country.gdp)) * 100;
  const defenseBonus = (defenseShare - 2.0) * 12;
  const warFatiguePenalty = (warExhaustion / 100) * 15;
  newFactions.military.approval = clamp(Math.round(
    factions.military.approval * 0.85 + (50 + defenseBonus - warFatiguePenalty) * 0.15
  ), 5, 100);

  // Juventude / Progressistas
  const greenBonus = (budgetExpenses.greenTransition / Math.max(1, country.gdp)) * 150;
  const eduBonus = (budgetExpenses.education / Math.max(1, country.gdp)) * 80;
  const corruptPenalty = (corruption - 30) * 0.4;
  newFactions.youth.approval = clamp(Math.round(
    factions.youth.approval * 0.85 + (45 + greenBonus + eduBonus - corruptPenalty) * 0.15
  ), 5, 100);

  // Conservadores / Religiosos
  const stabilityApprec = (country.stability - 50) * 0.5;
  newFactions.conservatives.approval = clamp(Math.round(
    factions.conservatives.approval * 0.85 + (52 + stabilityApprec) * 0.15
  ), 5, 100);

  // Burocracia / Servidores
  const stateScaleBonus = (country.treasury > 20 ? 8 : -8);
  newFactions.bureaucracy.approval = clamp(Math.round(
    factions.bureaucracy.approval * 0.85 + (55 + stateScaleBonus) * 0.15
  ), 5, 100);

  // 2. Atualizar Peso Dinâmico de Influência das Facções (Influence)
  const updatedFactionsWithInfluence = updateDynamicFactionInfluence(country, newFactions);

  // 3. Cálculo da Aprovação Popular Média Ponderada
  const totalInfluence = 
    updatedFactionsWithInfluence.oligarchs.influence +
    updatedFactionsWithInfluence.workers.influence +
    updatedFactionsWithInfluence.military.influence +
    updatedFactionsWithInfluence.youth.influence +
    updatedFactionsWithInfluence.conservatives.influence +
    updatedFactionsWithInfluence.bureaucracy.influence;

  const weightedApproval = Math.round(
    (updatedFactionsWithInfluence.oligarchs.approval * updatedFactionsWithInfluence.oligarchs.influence +
     updatedFactionsWithInfluence.workers.approval * updatedFactionsWithInfluence.workers.influence +
     updatedFactionsWithInfluence.military.approval * updatedFactionsWithInfluence.military.influence +
     updatedFactionsWithInfluence.youth.approval * updatedFactionsWithInfluence.youth.influence +
     updatedFactionsWithInfluence.conservatives.approval * updatedFactionsWithInfluence.conservatives.influence +
     updatedFactionsWithInfluence.bureaucracy.approval * updatedFactionsWithInfluence.bureaucracy.influence) / Math.max(1, totalInfluence)
  );

  // 4. Cálculo do Índice de Estabilidade Nacional (0 a 100)
  const defconFactor = (5 - country.defcon) * 4; // DEFCON 1 tira 16 pontos de estabilidade
  const warExhaustionFactor = (warExhaustion / 100) * 25;
  const inflationUnrest = Math.max(0, (inflation - 10) * 0.8);
  const rawStability = weightedApproval * 0.5 + (100 - corruption) * 0.3 + 20 - defconFactor - warExhaustionFactor - inflationUnrest;
  const newStability = clamp(Math.round(country.stability * 0.7 + rawStability * 0.3), 5, 100);

  // 5. Transições de Regime Político
  const regimeResult = processRegimeTransitions(
    country,
    weightedApproval,
    newStability,
    updatedFactionsWithInfluence,
    isPlayer
  );

  let postTransitionCountry = regimeResult.updatedCountry;
  const currentRegime = postTransitionCountry.regimeType;

  // 6. Processamento de Eleições para Todas as Democracias (Jogador e IA)
  let electionEvent: PoliticsResult['electionEvent'] | undefined;
  let newElectionInMonths = postTransitionCountry.electionInMonths;

  const isDemocraticWithElections = currentRegime === 'Democracia' || currentRegime === 'Semi-Democracia';

  if (isDemocraticWithElections) {
    if (typeof newElectionInMonths !== 'number' || newElectionInMonths <= 0) {
      newElectionInMonths = Math.floor(Math.random() * 36) + 12;
    }

    newElectionInMonths -= 1;

    if (newElectionInMonths <= 0) {
      // Realização da Eleição Geral
      const baseVotes = weightedApproval;
      const voteShare = clamp(Math.round(baseVotes + (Math.random() * 10 - 5)), 15, 95);
      const reElected = voteShare >= 50;

      if (isPlayer) {
        electionEvent = {
          reElected,
          voteShare,
          message: reElected
            ? `VITÓRIA NAS URNAS! Seu governo foi reeleito pelo povo com ${voteShare}% dos votos válidos, renovando o mandato por mais 4 anos.`
            : `DERROTA ELEITORAL! A oposição venceu as eleições gerais com ${100 - voteShare}% dos votos devido à baixa aprovação popular.`,
          isPlayer: true,
          countryId: country.id,
        };
      } else {
        electionEvent = {
          reElected,
          voteShare,
          message: reElected
            ? `ELEIÇÕES EM ${country.name.toUpperCase()}: O governo atual de ${country.leaderName} foi reeleito com ${voteShare}% dos votos.`
            : `ALTERNÂNCIA EM ${country.name.toUpperCase()}: A oposição venceu as eleições gerais com ${100 - voteShare}% dos votos e assumirá a liderança nacional.`,
          isPlayer: false,
          countryId: country.id,
        };

        // Se a oposição da IA venceu: alternância democrática
        if (!reElected) {
          postTransitionCountry.leaderName = `Presidente Eleito de ${country.name}`;
          postTransitionCountry.approvalRating = clamp(52 + Math.floor(Math.random() * 6), 45, 65);
          postTransitionCountry.stability = clamp(postTransitionCountry.stability + 4, 10, 100);
        }
      }

      // Reinicia ciclo eleitoral (48 meses / 4 anos)
      newElectionInMonths = 48;
    }
  } else {
    newElectionInMonths = undefined;
  }

  // Alerta de instabilidade crítica
  let warning: string | undefined;
  if (newStability < 25 && !regimeResult.regimeChangeEvent) {
    warning = `ALERTA CRÍTICO EM ${country.name.toUpperCase()}: Risco severo de manifestações massivas, greve geral e ruptura institucional!`;
  }

  const updatedCountry: Country = {
    ...postTransitionCountry,
    factions: postTransitionCountry.factions,
    approvalRating: weightedApproval,
    stability: regimeResult.regimeChangeEvent ? postTransitionCountry.stability : newStability,
    electionInMonths: newElectionInMonths,
  };

  return {
    updatedCountry,
    approvalDelta: weightedApproval - country.approvalRating,
    stabilityDelta: updatedCountry.stability - country.stability,
    electionEvent,
    regimeChangeEvent: regimeResult.regimeChangeEvent,
    warning,
  };
}

