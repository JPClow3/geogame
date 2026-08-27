export function formatCurrency(amountBillions: number): string {
  if (Math.abs(amountBillions) >= 1000) {
    return `$${(amountBillions / 1000).toFixed(2)} Tri`;
  }
  return `$${amountBillions.toFixed(1)} Bi`;
}

export function formatPopulation(pop: number): string {
  if (pop >= 1_000_000_000) {
    return `${(pop / 1_000_000_000).toFixed(2)} Bilhões`;
  }
  if (pop >= 1_000_000) {
    return `${(pop / 1_000_000).toFixed(1)} Milhões`;
  }
  return pop.toLocaleString('pt-BR');
}

export function formatPercent(val: number, showSign = false): string {
  const sign = showSign && val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1)}%`;
}

export function getMonthName(month: number): string {
  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  return months[month - 1] || `Mês ${month}`;
}

export function getDefconColor(defcon: 1 | 2 | 3 | 4 | 5): { text: string; bg: string; border: string; label: string } {
  switch (defcon) {
    case 1:
      return { text: 'text-red-500', bg: 'bg-red-950/80', border: 'border-red-500 animate-pulse', label: 'DEFCON 1: GUERRA NUCLEAR IMINENTE' };
    case 2:
      return { text: 'text-orange-500', bg: 'bg-orange-950/80', border: 'border-orange-500', label: 'DEFCON 2: PRONTIDÃO ARMADA MÁXIMA' };
    case 3:
      return { text: 'text-yellow-500', bg: 'bg-yellow-950/80', border: 'border-yellow-500', label: 'DEFCON 3: ALERTA DE FORÇA AÉREA & FROTA' };
    case 4:
      return { text: 'text-emerald-500', bg: 'bg-emerald-950/80', border: 'border-emerald-500', label: 'DEFCON 4: INTELIGÊNCIA REFORÇADA' };
    case 5:
    default:
      return { text: 'text-cyan-400', bg: 'bg-cyan-950/80', border: 'border-cyan-500', label: 'DEFCON 5: PRONTIDÃO NORMAL DE PAZ' };
  }
}

export function getCreditRatingColor(rating: string): string {
  switch (rating) {
    case 'AAA':
    case 'AA':
      return 'text-emerald-400 bg-emerald-950/60 border-emerald-500/40';
    case 'A':
    case 'BBB':
      return 'text-cyan-400 bg-cyan-950/60 border-cyan-500/40';
    case 'BB':
    case 'B':
      return 'text-yellow-400 bg-yellow-950/60 border-yellow-500/40';
    default:
      return 'text-rose-400 bg-rose-950/60 border-rose-500/40';
  }
}
