import { GameState, GameAlert, AlertSeverity, AlertCategory } from '../types/game';
import { CommodityId } from '../types/trade';

const COMMODITY_NAMES: Record<CommodityId, string> = {
  oil: 'Petróleo',
  gas: 'Gás Natural',
  techChips: 'Semicondutores & Chips',
  rareEarths: 'Terras Raras & Lítio',
  agriculture: 'Alimentos (Grãos)',
  uranium: 'Urânio Enriquecido',
  criticalMinerals: 'Minerais Críticos',
  fertilizers: 'Fertilizantes',
  heavyMachinery: 'Maquinário Pesado',
  pharmaceuticals: 'Insumos Farmacêuticos',
  greenTech: 'Tecnologia Verde',
};

export function detectGameAlerts(state: GameState): GameAlert[] {
  const player = state.countries[state.playerCountryId];
  if (!player) return [];

  const alerts: GameAlert[] = [];
  const turn = state.turnCount;

  // 1. Alertas de Eleição (Deadlines Eleitorais)
  const isDemocratic = player.regimeType === 'Democracia' || player.regimeType === 'Semi-Democracia';
  if (isDemocratic && typeof player.electionInMonths === 'number' && player.electionInMonths > 0) {
    const m = player.electionInMonths;
    if (m <= 3) {
      const isDanger = player.approvalRating < 50;
      alerts.push({
        id: `alert_election_${turn}_${m}`,
        title: `Eleição Iminente (${m} ${m === 1 ? 'mês' : 'meses'})`,
        message: `Votação presidencial em ${m} ${m === 1 ? 'mês' : 'meses'}. Sua aprovação popular está em ${player.approvalRating}%. ${isDanger ? 'Risco crítico de derrota eleitoral e perda do mandato!' : 'Tendência favorável à reeleição.'}`,
        severity: isDanger ? 'critical' : 'warning',
        category: 'election',
        deadlineInMonths: m,
        metricValue: player.approvalRating,
        metricTarget: 50,
        targetTab: 'politics',
        timestampTurn: turn,
      });
    } else if (m <= 6) {
      alerts.push({
        id: `alert_election_${turn}_${m}`,
        title: `Eleições Gerais em ${m} Meses`,
        message: `Eleições nacionais agendadas em ${m} meses. Aprovação popular atual: ${player.approvalRating}%.`,
        severity: player.approvalRating < 45 ? 'warning' : 'info',
        category: 'election',
        deadlineInMonths: m,
        metricValue: player.approvalRating,
        metricTarget: 50,
        targetTab: 'politics',
        timestampTurn: turn,
      });
    } else if (m <= 12) {
      alerts.push({
        id: `alert_election_${turn}_${m}`,
        title: `Ano Eleitoral (${m} meses)`,
        message: `O país entra na reta final do ciclo de mandato (eleição em ${m} meses).`,
        severity: 'info',
        category: 'election',
        deadlineInMonths: m,
        metricValue: player.approvalRating,
        targetTab: 'politics',
        timestampTurn: turn,
      });
    }
  }

  // 2. Alertas de Dívida, Tesouro e Risco Fiscal
  if (player.debtToGdp >= 120) {
    alerts.push({
      id: `alert_debt_crit_${turn}`,
      title: 'Zona de Calote Soberano (Default)',
      message: `Dívida Pública atingiu ${player.debtToGdp.toFixed(1)}% do PIB! Juros da dívida estrangulam o Tesouro e ameaçam rebaixamento de crédito para Grau D.`,
      severity: 'critical',
      category: 'economy',
      metricValue: player.debtToGdp,
      metricTarget: 100,
      targetTab: 'economy',
      timestampTurn: turn,
    });
  } else if (player.debtToGdp >= 90) {
    alerts.push({
      id: `alert_debt_warn_${turn}`,
      title: `Dívida Pública em Nível de Alerta (${player.debtToGdp.toFixed(1)}%)`,
      message: `Dívida Bruta em ${player.debtToGdp.toFixed(1)}% do PIB (Rating ${player.creditRating}). Recomendada disciplina fiscal ou renegociação de juros.`,
      severity: 'warning',
      category: 'economy',
      metricValue: player.debtToGdp,
      metricTarget: 80,
      targetTab: 'economy',
      timestampTurn: turn,
    });
  }

  if (player.treasury <= 10) {
    alerts.push({
      id: `alert_treasury_crit_${turn}`,
      title: 'Tesouro Nacional Quase Esgotado',
      message: `Reservas líquidas em apenas $${player.treasury.toFixed(1)}B! Risco iminente de insolvência e paralisia dos serviços públicos.`,
      severity: 'critical',
      category: 'economy',
      metricValue: player.treasury,
      metricTarget: 20,
      targetTab: 'economy',
      timestampTurn: turn,
    });
  } else if (player.treasury <= 25) {
    alerts.push({
      id: `alert_treasury_warn_${turn}`,
      title: `Reservas Baixas no Tesouro ($${player.treasury.toFixed(1)}B)`,
      message: `Saldo líquido de caixa em nível reduzido. Monitore o fluxo de receitas e despesas mensais.`,
      severity: 'warning',
      category: 'economy',
      metricValue: player.treasury,
      targetTab: 'economy',
      timestampTurn: turn,
    });
  }

  if (player.inflation >= 20) {
    alerts.push({
      id: `alert_inflation_crit_${turn}`,
      title: `Espiral Inflacionária (${player.inflation.toFixed(1)}%)`,
      message: `Hiperinflação desvaloriza o poder de compra da população e acelera a perda de aprovação popular.`,
      severity: 'critical',
      category: 'economy',
      metricValue: player.inflation,
      metricTarget: 5,
      targetTab: 'economy',
      timestampTurn: turn,
    });
  } else if (player.inflation >= 10) {
    alerts.push({
      id: `alert_inflation_warn_${turn}`,
      title: `Inflação Elevada (${player.inflation.toFixed(1)}%)`,
      message: `Custo de vida pressionado. Considere elevar os juros básicos ou reduzir subsídios monetários.`,
      severity: 'warning',
      category: 'economy',
      metricValue: player.inflation,
      targetTab: 'economy',
      timestampTurn: turn,
    });
  }

  // 3. Alertas de Esgotamento de Estoques Estratégicos
  if (player.resourceProfiles) {
    for (const [commId, profile] of Object.entries(player.resourceProfiles)) {
      const id = commId as CommodityId;
      const name = COMMODITY_NAMES[id] || id;
      const consumption = Math.max(0.1, profile.consumption);
      const monthsStock = profile.stockpile / consumption;

      if (monthsStock <= 1.0 && profile.consumption > 0) {
        alerts.push({
          id: `alert_resource_${id}_crit_${turn}`,
          title: `Estoque Crítico de ${name}`,
          message: `Restam apenas ${monthsStock.toFixed(1)} meses de reserva estratégica de ${name} (${profile.stockpile.toFixed(0)} un)! Risco de colapso produtivo e militar.`,
          severity: 'critical',
          category: 'resource',
          metricValue: monthsStock,
          metricTarget: 3.0,
          targetTab: 'trade',
          timestampTurn: turn,
        });
      } else if (monthsStock <= 2.5 && profile.consumption > 0) {
        alerts.push({
          id: `alert_resource_${id}_warn_${turn}`,
          title: `Reserva Baixa de ${name}`,
          message: `Estoque de ${name} cobre apenas ${monthsStock.toFixed(1)} meses de consumo. Considere importar no mercado spot ou firmar acordos bilaterais.`,
          severity: 'warning',
          category: 'resource',
          metricValue: monthsStock,
          metricTarget: 3.0,
          targetTab: 'trade',
          timestampTurn: turn,
        });
      }
    }
  }

  // 4. Alertas de Estabilidade e Segurança Institucional
  if (player.stability <= 25) {
    alerts.push({
      id: `alert_stability_crit_${turn}`,
      title: 'Risco de Golpe de Estado ou Revolução',
      message: `Estabilidade nacional em colapso (${player.stability}%)! Manifestações massivas ou intervenção das Forças Armadas podem derrubar o governo.`,
      severity: 'critical',
      category: 'stability',
      metricValue: player.stability,
      metricTarget: 50,
      targetTab: 'politics',
      timestampTurn: turn,
    });
  } else if (player.stability <= 40) {
    alerts.push({
      id: `alert_stability_warn_${turn}`,
      title: `Instabilidade Institucional Elevada (${player.stability}%)`,
      message: `Ordem constitucional fragilizada. Fortaleça o diálogo com facções descontentes.`,
      severity: 'warning',
      category: 'stability',
      metricValue: player.stability,
      targetTab: 'politics',
      timestampTurn: turn,
    });
  }


  if (player.defcon <= 2) {
    alerts.push({
      id: `alert_defcon_crit_${turn}`,
      title: `Alerta DEFCON ${player.defcon} — Prontidão Máxima`,
      message: `Forças estratégicas em prontidão para retaliação nuclear imediata. Risco de escalada irreversível.`,
      severity: 'critical',
      category: 'military',
      metricValue: player.defcon,
      targetTab: 'military',
      timestampTurn: turn,
    });
  }

  if ((player.atWarWith || []).length > 0) {
    alerts.push({
      id: `alert_war_crit_${turn}`,
      title: 'Estado de Guerra Ativo',
      message: `Operações militares em curso contra ${player.atWarWith.join(', ')}. Exaustão de Guerra: ${player.warExhaustion}%.`,
      severity: player.warExhaustion > 60 ? 'critical' : 'warning',
      category: 'military',
      metricValue: player.warExhaustion,
      targetTab: 'military',
      timestampTurn: turn,
    });
  }

  // 5. Alertas de Votação na ONU
  const pendingResolutions = (state.unResolutions || []).filter(
    r => r.status === 'voting' && !r.votesFor.includes(player.id) && !r.votesAgainst.includes(player.id) && !r.votesAbstain.includes(player.id)
  );
  if (pendingResolutions.length > 0) {
    alerts.push({
      id: `alert_un_vote_${turn}`,
      title: `Votação Aberta na ONU (${pendingResolutions.length})`,
      message: `Há ${pendingResolutions.length} resolução(ões) em votação no Conselho da ONU aguardando seu posicionamento.`,
      severity: 'info',
      category: 'diplomacy',
      targetTab: 'diplomacy',
      timestampTurn: turn,
    });
  }

  return alerts.sort((a, b) => {
    const priority = { critical: 0, warning: 1, info: 2 };
    return priority[a.severity] - priority[b.severity];
  });
}
