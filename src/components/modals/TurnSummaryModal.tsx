import React from 'react';
import { useGame } from '../../context/GameContext';
import { 
  ArrowRight,
  TrendingUp,
  DollarSign,
  Shield
} from 'lucide-react';
import { getMonthName } from '../../utils/formatters';
import { Flag } from '../common/Flag';


export const TurnSummaryModal: React.FC = () => {
  const { state, dismissTurnDebrief } = useGame();
  const debrief = state.turnDebrief;
  const player = state.countries[state.playerCountryId];

  if (!debrief || !player) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header do Relatório Mensal */}
        <div className="bg-[#0d1117] p-5 border-b border-[#30363d] flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <Flag countryId={player.id} countryName={player.name} size="lg" />
            <div>
              <span className="text-[10px] text-blue-400 font-mono font-bold uppercase tracking-wider">
                RELATÓRIO DE FECHAMENTO MENSAL • TURNO #{debrief.turnNumber}
              </span>
              <h2 className="text-lg font-bold text-white font-sans">
                {getMonthName(debrief.date.month)} de {debrief.date.year}
              </h2>
            </div>
          </div>
        </div>

        {/* Corpo do Relatório */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs custom-scrollbar">
          {/* 1. Resultado Fiscal e Comercial do Mês */}
          <div className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d] space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-blue-400" /> Balanço Fiscal & Comércio Exterior
            </div>

            <div className="flex justify-between py-1 border-b border-[#21262d]">
              <span className="text-slate-400">Receita Tributária Arrecadada:</span>
              <span className="font-mono font-bold text-emerald-400">+${debrief.revenue.toFixed(2)}B</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#21262d]">
              <span className="text-slate-400">Gastos Públicos + Juros da Dívida:</span>
              <span className="font-mono font-bold text-rose-400">-${debrief.expenses.toFixed(2)}B</span>
            </div>
            {debrief.tradeRevenue !== undefined && (
              <div className="flex justify-between py-1 border-b border-[#21262d]">
                <span className="text-slate-400">Saldo Comercial Líquido (Export/Import):</span>
                <span className={`font-mono font-bold ${((debrief.tradeNetBalance ?? 0) >= 0) ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {(debrief.tradeNetBalance ?? 0) >= 0 ? `+$${(debrief.tradeNetBalance ?? 0).toFixed(2)}B` : `-$${Math.abs(debrief.tradeNetBalance ?? 0).toFixed(2)}B`}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-1">
              <span className="font-bold text-slate-200">Resultado Líquido do Mês no Tesouro:</span>
              <span className={`font-mono font-bold text-sm ${debrief.netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {debrief.netBalance >= 0 ? `+$${debrief.netBalance.toFixed(2)}B` : `-$${Math.abs(debrief.netBalance).toFixed(2)}B`}
              </span>
            </div>
          </div>

          {/* 2. Resumo de Indicadores Macroeconômicos */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d]">
              <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-400" /> Crescimento do PIB
              </div>
              <div className="text-sm font-mono font-bold text-emerald-400 mt-1">
                {debrief.gdpChange >= 0 ? `+${debrief.gdpChange}%` : `${debrief.gdpChange}%`} a.a.
              </div>
            </div>

            <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d]">
              <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                <Shield className="w-3 h-3 text-blue-400" /> Variação de Estabilidade
              </div>
              <div className={`text-sm font-mono font-bold mt-1 ${debrief.stabilityChange >= 0 ? 'text-blue-300' : 'text-rose-400'}`}>
                {debrief.stabilityChange >= 0 ? `+${debrief.stabilityChange}` : debrief.stabilityChange} pts
              </div>
            </div>
          </div>

          {/* 3. Acontecimentos do Mês */}
          {debrief.keyEvents.length > 0 && (
            <div className="bg-[#0d1117] p-3.5 rounded-xl border border-[#30363d] space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Acontecimentos Relevantes do Período
              </div>
              {debrief.keyEvents.map((evt, i) => (
                <div key={i} className="text-slate-300 text-[11px] flex items-start gap-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>{evt}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Botão de Fechar Debrief */}
        <div className="p-4 bg-[#0d1117] border-t border-[#30363d]">
          <button
            onClick={dismissTurnDebrief}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition active:scale-95 shadow-md"
          >
            <span>CONTINUAR MANDATO PRESIDENCIAL</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
