import React, { useEffect } from 'react';
import { useGame } from '../../context/GameContext';
import confetti from 'canvas-confetti';
import { 
  Trophy, 
  Skull, 
  RotateCcw
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { Flag } from '../common/Flag';

export const EndGameModal: React.FC = () => {
  const { state, resetGame } = useGame();
  const player = state.countries[state.playerCountryId];

  useEffect(() => {
    if (state.victory) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
  }, [state.victory]);

  if (!state.gameOver || !player) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in">
      <div className={`bg-[#161b22] border rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col ${
        state.victory ? 'border-amber-500/50' : 'border-rose-500/50'
      }`}>
        <div className={`p-6 text-center space-y-3 ${
          state.victory ? 'bg-gradient-to-b from-amber-950/40 to-transparent' : 'bg-gradient-to-b from-rose-950/40 to-transparent'
        }`}>
          <div className="inline-flex p-4 rounded-2xl bg-[#0d1117] border border-[#30363d]">
            {state.victory ? (
              <Trophy className="w-12 h-12 text-amber-400 animate-bounce" />
            ) : (
              <Skull className="w-12 h-12 text-rose-500" />
            )}
          </div>

          <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight font-sans">
            {state.victory ? 'VITÓRIA E HEGEMONIA ALCANÇADA!' : 'FIM DE MANDATO & COLAPSO'}
          </h2>

          <div className="flex items-center justify-center gap-2">
            <Flag countryId={player.id} countryName={player.name} size="md" />
            <span className="text-xs text-slate-300 font-bold">{player.name}</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed px-4">
            {state.endGameReason}
          </p>
        </div>

        {/* Resumo Estatístico da Carreira */}
        <div className="p-5 space-y-3 bg-[#0d1117] border-t border-[#30363d] text-xs">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Balanço Histórico do Governo
          </div>

          <div className="grid grid-cols-2 gap-2 text-slate-300">
            <div className="bg-[#161b22] p-2.5 rounded-xl border border-[#30363d]">
              <span className="text-slate-400 block text-[10px]">Tempo no Poder:</span>
              <span className="font-mono font-bold text-white">{state.turnCount} meses</span>
            </div>
            <div className="bg-[#161b22] p-2.5 rounded-xl border border-[#30363d]">
              <span className="text-slate-400 block text-[10px]">PIB Final:</span>
              <span className="font-mono font-bold text-emerald-400">{formatCurrency(player.gdp)}</span>
            </div>
            <div className="bg-[#161b22] p-2.5 rounded-xl border border-[#30363d]">
              <span className="text-slate-400 block text-[10px]">Aprovação Final:</span>
              <span className="font-mono font-bold text-indigo-300">{player.approvalRating}%</span>
            </div>
            <div className="bg-[#161b22] p-2.5 rounded-xl border border-[#30363d]">
              <span className="text-slate-400 block text-[10px]">Estabilidade Final:</span>
              <span className="font-mono font-bold text-blue-300">{player.stability}%</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#161b22] border-t border-[#30363d]">
          <button
            onClick={resetGame}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition active:scale-95 shadow-md"
          >
            <RotateCcw className="w-4 h-4" />
            <span>INICIAR NOVO JOGO / ESCOLHER OUTRO PAÍS</span>
          </button>
        </div>
      </div>
    </div>
  );
};
