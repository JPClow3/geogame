import { Country, CountryFactions } from '../types/country';

export interface PoliticsResult {
  updatedCountry: Country;
  approvalDelta: number;
  stabilityDelta: number;
  electionEvent?: {
    reElected: boolean;
    voteShare: number;
    message: string;
  };
  warning?: string;
}

export function processCountryPolitics(country: Country): PoliticsResult {
  const { factions, gdpGrowth, inflation, budgetExpenses, taxRates, corruption, warExhaustion } = country;

  const newFactions: CountryFactions = JSON.parse(JSON.stringify(factions));

  // 1. Reação dos Oligarcas / Elites Empresariais
  // Gostam de: impostos baixos corporativos, juros controlados, crescimento alto
  // Desgostam de: imposto de carbono alto, inflação alta
  const corpTaxPenalty = (taxRates.corporateTax - 20) * 0.4;
  const growthBonus = (gdpGrowth - 2.0) * 2.5;
  const carbonPenalty = (taxRates.carbonTax > 0 ? taxRates.carbonTax * 0.3 : 0);
  newFactions.oligarchs.approval = Math.min(100, Math.max(5, Math.round(
    factions.oligarchs.approval * 0.85 + (50 + growthBonus - corpTaxPenalty - carbonPenalty) * 0.15
  )));

  // 2. Reação dos Trabalhadores / Sindicatos
  // Gostam de: gastos com saúde, educação, previdência, inflação baixa, desemprego baixo
  // Desgostam de: inflação alta, impostos sobre consumo (IVA)
  const socialBonus = ((budgetExpenses.healthcare + budgetExpenses.socialSafety) / country.gdp) * 80;
  const inflationPenalty = (inflation - 3) * 2.0;
  const vatPenalty = (taxRates.vat - 15) * 0.5;
  newFactions.workers.approval = Math.min(100, Math.max(5, Math.round(
    factions.workers.approval * 0.85 + (45 + socialBonus - inflationPenalty - vatPenalty) * 0.15
  )));

  // 3. Reação dos Militares / Defesa
  // Gostam de: orçamento de defesa alto, prontidão militar, liderança firme
  // Desgostam de: cansaço de guerra extremo sem vitórias, corte de defesa
  const defenseShare = (budgetExpenses.defense / country.gdp) * 100;
  const defenseBonus = (defenseShare - 2.0) * 12;
  const warFatiguePenalty = (warExhaustion / 100) * 15;
  newFactions.military.approval = Math.min(100, Math.max(5, Math.round(
    factions.military.approval * 0.85 + (50 + defenseBonus - warFatiguePenalty) * 0.15
  )));

  // 4. Reação da Juventude / Progressistas
  // Gostam de: transição verde, educação, liberdade de imprensa, ciência
  // Desgostam de: corrupção alta, vigilância excessiva, conscrição
  const greenBonus = (budgetExpenses.greenTransition / country.gdp) * 150;
  const eduBonus = (budgetExpenses.education / country.gdp) * 80;
  const corruptPenalty = (corruption - 30) * 0.4;
  newFactions.youth.approval = Math.min(100, Math.max(5, Math.round(
    factions.youth.approval * 0.85 + (45 + greenBonus + eduBonus - corruptPenalty) * 0.15
  )));

  // 5. Reação dos Conservadores / Religiosos
  // Gostam de: estabilidade, segurança pública, patriotismo
  // Desgostam de: instabilidade social, revoltas
  const stabilityApprec = (country.stability - 50) * 0.5;
  newFactions.conservatives.approval = Math.min(100, Math.max(5, Math.round(
    factions.conservatives.approval * 0.85 + (52 + stabilityApprec) * 0.15
  )));

  // 6. Reação da Burocracia / Servidores
  // Gostam de: orçamento geral estatal alto, estabilidade fiscal
  const stateScaleBonus = (country.treasury > 20 ? 8 : -8);
  newFactions.bureaucracy.approval = Math.min(100, Math.max(5, Math.round(
    factions.bureaucracy.approval * 0.85 + (55 + stateScaleBonus) * 0.15
  )));

  // 7. Cálculo da Aprovação Popular Média Ponderada
  const totalInfluence = 
    newFactions.oligarchs.influence +
    newFactions.workers.influence +
    newFactions.military.influence +
    newFactions.youth.influence +
    newFactions.conservatives.influence +
    newFactions.bureaucracy.influence;

  const weightedApproval = Math.round(
    (newFactions.oligarchs.approval * newFactions.oligarchs.influence +
     newFactions.workers.approval * newFactions.workers.influence +
     newFactions.military.approval * newFactions.military.influence +
     newFactions.youth.approval * newFactions.youth.influence +
     newFactions.conservatives.approval * newFactions.conservatives.influence +
     newFactions.bureaucracy.approval * newFactions.bureaucracy.influence) / totalInfluence
  );

  // 8. Cálculo do Índice de Estabilidade Nacional (0 a 100)
  // Estabilidade depende de: Aprovação Popular, Inflação, Corrupção, Cansaço de Guerra e DEFCON
  const defconFactor = (5 - country.defcon) * 4; // DEFCON 1 tira 16 pontos de estabilidade
  const warExhaustionFactor = (warExhaustion / 100) * 25;
  const inflationUnrest = Math.max(0, (inflation - 10) * 0.8);
  const rawStability = weightedApproval * 0.5 + (100 - corruption) * 0.3 + 20 - defconFactor - warExhaustionFactor - inflationUnrest;
  const newStability = Math.min(100, Math.max(5, Math.round(country.stability * 0.7 + rawStability * 0.3)));

  // 9. Processamento de Eleições (se regime for Democracia)
  let electionEvent: PoliticsResult['electionEvent'] | undefined;
  let newElectionInMonths = country.electionInMonths;

  if (country.regimeType === 'Democracia' && typeof newElectionInMonths === 'number') {
    newElectionInMonths -= 1;

    if (newElectionInMonths <= 0) {
      // Ocorre a eleição!
      const baseVotes = weightedApproval;
      // Variação estocástica com margem de erro
      const voteShare = Math.min(95, Math.max(15, Math.round(baseVotes + (Math.random() * 8 - 4))));
      const reElected = voteShare >= 50;

      electionEvent = {
        reElected,
        voteShare,
        message: reElected
          ? `VITÓRIA NAS URNAS! Seu governo foi reeleito pelo povo com ${voteShare}% dos votos válidos, renovando o mandato por mais 4 anos.`
          : `DERROTA ELEITORAL! A oposição venceu as eleições gerais com ${100 - voteShare}% dos votos devido ao descontentamento popular.`,
      };

      // Reinicia ciclo eleitoral (48 meses / 4 anos)
      newElectionInMonths = 48;
    }
  }

  // Alerta de instabilidade crítica
  let warning: string | undefined;
  if (newStability < 25) {
    warning = 'ALERTA CRÍTICO DE ESTABILIDADE: Risco severo de manifestações massivas, greve geral e tentativa de golpe de Estado!';
  }

  const updatedCountry: Country = {
    ...country,
    factions: newFactions,
    approvalRating: weightedApproval,
    stability: newStability,
    electionInMonths: newElectionInMonths,
  };

  return {
    updatedCountry,
    approvalDelta: weightedApproval - country.approvalRating,
    stabilityDelta: newStability - country.stability,
    electionEvent,
    warning,
  };
}
