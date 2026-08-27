import { Country } from '../types/country';

export interface CombatResult {
  attackerId: string;
  defenderId: string;
  attackerWon: boolean;
  attackerLosses: { personnel: number; divisions: number; airWings: number };
  defenderLosses: { personnel: number; divisions: number; airWings: number };
  territoryShiftPercent: number;
  report: string;
}

export function calculateMilitaryPowerScore(country: Country): number {
  const { armedForces } = country;
  const armyPower = armedForces.armyDivisions * 15;
  const navalPower = (armedForces.navalFleets * 2) + (armedForces.aircraftCarriers * 150) + (armedForces.submarines * 25);
  const airPower = armedForces.airWings * 20;
  const airDefense = armedForces.airDefenseLevel * 40;
  const cyber = armedForces.cyberPower * 3;
  const nuclear = armedForces.nuclearWarheads > 0 ? 300 + Math.log10(armedForces.nuclearWarheads) * 50 : 0;
  const readinessFactor = armedForces.readiness / 100;

  const basePower = (armyPower + navalPower + airPower + airDefense + cyber + nuclear) * readinessFactor;
  return Math.round(basePower);
}

export function simulateWarCombat(attacker: Country, defender: Country): CombatResult {
  const attackerPower = calculateMilitaryPowerScore(attacker) * (attacker.mobilization === 'Geral' ? 1.3 : 1.0);
  const defenderPower = calculateMilitaryPowerScore(defender) * (defender.mobilization === 'Geral' ? 1.3 : 1.0) * 1.25; // Bônus defensivo de terreno/posições

  const attackerRoll = attackerPower * (0.8 + Math.random() * 0.4);
  const defenderRoll = defenderPower * (0.8 + Math.random() * 0.4);

  const attackerWon = attackerRoll > defenderRoll;

  const attackerDivLost = Math.min(attacker.armedForces.armyDivisions, Math.round((defenderRoll / 800) + Math.random() * 2));
  const defenderDivLost = Math.min(defender.armedForces.armyDivisions, Math.round((attackerRoll / 800) + Math.random() * 2));

  const attackerPersonnelLosses = attackerDivLost * 8000 + Math.round(Math.random() * 4000);
  const defenderPersonnelLosses = defenderDivLost * 8000 + Math.round(Math.random() * 4000);

  const attackerAirLost = Math.min(attacker.armedForces.airWings, Math.round(Math.random() * 2));
  const defenderAirLost = Math.min(defender.armedForces.airWings, Math.round(Math.random() * 2));

  const territoryShift = attackerWon ? +(Math.random() * 5 + 1).toFixed(1) : -(Math.random() * 3 + 1);

  const report = attackerWon
    ? `OFENSIVA VITORIOSA: As forças de ${attacker.name} romperam as linhas defensivas de ${defender.name}, conquistando posições estratégicas no front!`
    : `DEFESA INABALÁVEL: As defesas de ${defender.name} repeliram o assalto maciço de ${attacker.name}, infligindo pesadas perdas aos atacantes!`;

  return {
    attackerId: attacker.id,
    defenderId: defender.id,
    attackerWon,
    attackerLosses: { personnel: attackerPersonnelLosses, divisions: attackerDivLost, airWings: attackerAirLost },
    defenderLosses: { personnel: defenderPersonnelLosses, divisions: defenderDivLost, airWings: defenderAirLost },
    territoryShiftPercent: territoryShift,
    report,
  };
}

export function procureMilitaryUnit(
  country: Country,
  unitType: 'division' | 'airWing' | 'navalFleet' | 'submarine' | 'carrier' | 'airDefense' | 'cyber'
): { success: boolean; message: string; updatedCountry: Country } {
  const costs: Record<string, { treasury: number; defenseBudget: number }> = {
    division: { treasury: 2.0, defenseBudget: 0.5 },
    airWing: { treasury: 3.5, defenseBudget: 0.8 },
    navalFleet: { treasury: 4.0, defenseBudget: 1.0 },
    submarine: { treasury: 2.8, defenseBudget: 0.6 },
    carrier: { treasury: 14.0, defenseBudget: 2.5 },
    airDefense: { treasury: 6.0, defenseBudget: 1.2 },
    cyber: { treasury: 3.0, defenseBudget: 0.6 },
  };

  const cost = costs[unitType];
  if (country.treasury < cost.treasury) {
    return {
      success: false,
      message: `Tesouro insuficiente para este contrato militar. Custo de aquisição: $${cost.treasury}B.`,
      updatedCountry: country,
    };
  }

  const updatedCountry = JSON.parse(JSON.stringify(country)) as Country;
  updatedCountry.treasury -= cost.treasury;
  updatedCountry.budgetExpenses.defense += cost.defenseBudget;

  switch (unitType) {
    case 'division':
      updatedCountry.armedForces.armyDivisions += 1;
      updatedCountry.armedForces.activePersonnel += 12000;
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

  return {
    success: true,
    message: `Aquisição concluída! As novas forças operacionais foram integradas com sucesso à doutrina militar.`,
    updatedCountry,
  };
}
