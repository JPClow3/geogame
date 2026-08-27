import React, { useState } from 'react';
import { 
  FastForward, 
  X, 
  Play, 
  Pause, 
  Calendar, 
  ShieldAlert, 
  TrendingUp, 
  DollarSign, 
  Users, 
  CheckCircle2, 
  AlertOctagon,
  Sparkles
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { soundManager } from '../../utils/audio';
import { getMonthName, formatCurrency } from '../../utils/formatters';

interface FastForwardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FastForwardModal: React.FC<FastForwardModalProps> = ({ isOpen, onClose }) => {
  const { 
    state, 
    fastForwardTurns, 
    isFastForwarding, 
    stopFastForward 
  } = useGame();

  const [selectedMonths, setSelectedMonths] = useState<number>(6);
  const [mode, setMode] = useState<'fixed' | 'until_event'>('fixed');
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [summaryResult, setSummaryResult] = useState<{
    turnsAdvanced: number;
    stoppedEarly: boolean;
    reason?: string;
    startGdp: number;
    endGdp: number;
    startTreasury: number;
    endTreasury: number;
    startApproval: number;
    endApproval: number;
    startStability: number;
    endStability: number;
  } | null>(null);

  if (!isOpen) return null;

  const player = state.countries[state.playerCountryId];
  if (!player) return null;

  const handleStartFastForward = async () => {
    soundManager.playTurnAdvance();
    const monthsToRun = mode === 'until_event' ? 24 : selectedMonths;

    const startGdp = player.gdp;
    const startTreasury = player.treasury;
    const startApproval = player.approvalRating;
    const startStability = player.stability;

    setProgress({ current: 0, total: monthsToRun });
    setSummaryResult(null);

    const result = await fastForwardTurns(
      monthsToRun,
      (current: number, total: number) => setProgress({ current, total }),
      mode === 'until_event'
    );

    const currentPlayer = state.countries[state.playerCountryId] || player;
    setSummaryResult({
      turnsAdvanced: result.turnsAdvanced,
      stoppedEarly: result.stoppedEarly,
      reason: result.reason,
      startGdp,
      endGdp: currentPlayer.gdp,
      startTreasury,
      endTreasury: currentPlayer.treasury,
      startApproval,
      endApproval: currentPlayer.approvalRating,
      startStability,
      endStability: currentPlayer.stability,
    });
    setProgress(null);
  };

  const handleClose = () => {
    if (isFastForwarding) {
      stopFastForward();
    }
    soundManager.playClick();
    setSummaryResult(null);
    setProgress(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 bg-[#0d1117] border-b border-[#30363d] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <FastForward className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
                Avanço Rápido de Simulação (Fast-Forward)
              </h2>
              <span className="text-[10px] text-slate-400 font-mono">
                Pular múltiplos meses com parada de segurança em crises
              </span>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#21262d] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-5 space-y-5 text-xs">
          {/* Se estiver executando a simulação */}
          {isFastForwarding || progress ? (
            <div className="py-6 space-y-4 text-center">
              <div className="inline-flex p-3 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 animate-pulse">
                <FastForward className="w-8 h-8 animate-spin" />
              </div>

              <div>
                <h3 className="text-base font-bold text-white">Simulando Ordem Global...</h3>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  Mês {progress?.current} de {progress?.total} • {getMonthName(state.gameDate.month)} {state.gameDate.year}
                </p>
              </div>

              {/* Barra de Progresso */}
              <div className="w-full bg-[#0d1117] h-3 rounded-full overflow-hidden border border-[#30363d] p-0.5">
                <div 
                  className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-200"
                  style={{ width: `${progress ? Math.round((progress.current / progress.total) * 100) : 0}%` }}
                />
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    soundManager.playClick();
                    stopFastForward();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/40 font-bold font-mono text-xs flex items-center justify-center gap-2 mx-auto transition active:scale-95 shadow-lg"
                >
                  <Pause className="w-4 h-4" />
                  <span>INTERROMPER AGORA</span>
                </button>
              </div>
            </div>
          ) : summaryResult ? (
            /* Resumo após simulação */
            <div className="space-y-4">
              <div className={`p-4 rounded-xl border ${summaryResult.stoppedEarly ? 'bg-amber-950/30 border-amber-500/40 text-amber-200' : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'}`}>
                <div className="flex items-center gap-2 font-bold text-sm mb-1">
                  {summaryResult.stoppedEarly ? <AlertOctagon className="w-4 h-4 text-amber-400" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  <span>{summaryResult.stoppedEarly ? 'Avanço Interrompido por Evento' : 'Avanço Rápido Concluído'}</span>
                </div>
                <p className="text-xs opacity-90">
                  {summaryResult.reason || `Avançados ${summaryResult.turnsAdvanced} meses com sucesso.`}
                </p>
              </div>

              {/* Grid de Variações */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[#0d1117] border border-[#30363d]">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                    <TrendingUp className="w-3 h-3 text-emerald-400" />
                    <span>PIB Nominal</span>
                  </div>
                  <div className="text-sm font-mono font-bold text-white mt-1">
                    {formatCurrency(player.gdp)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    De {formatCurrency(summaryResult.startGdp)}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0d1117] border border-[#30363d]">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                    <DollarSign className="w-3 h-3 text-blue-400" />
                    <span>Tesouro Líquido</span>
                  </div>
                  <div className="text-sm font-mono font-bold text-emerald-400 mt-1">
                    ${player.treasury.toFixed(1)}B
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    De ${summaryResult.startTreasury.toFixed(1)}B
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0d1117] border border-[#30363d]">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                    <Users className="w-3 h-3 text-indigo-400" />
                    <span>Aprovação Popular</span>
                  </div>
                  <div className="text-sm font-mono font-bold text-white mt-1">
                    {player.approvalRating}%
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    De {summaryResult.startApproval}%
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0d1117] border border-[#30363d]">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                    <ShieldAlert className="w-3 h-3 text-blue-400" />
                    <span>Estabilidade</span>
                  </div>
                  <div className="text-sm font-mono font-bold text-white mt-1">
                    {player.stability}%
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    De {summaryResult.startStability}%
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-[#30363d]">
                <button
                  onClick={() => setSummaryResult(null)}
                  className="flex-1 py-2.5 rounded-xl bg-[#21262d] hover:bg-[#30363d] text-slate-200 font-bold transition text-xs"
                >
                  Novo Avanço Rápido
                </button>
                <button
                  onClick={handleClose}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition text-xs shadow-md"
                >
                  Voltar ao Jogo
                </button>
              </div>
            </div>
          ) : (
            /* Seleção de Opções */
            <div className="space-y-4">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Selecione o Horizonte de Avanço Temporal
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { m: 3, label: '3 Meses', desc: '1 Trimestre' },
                  { m: 6, label: '6 Meses', desc: '1 Semestre' },
                  { m: 12, label: '12 Meses', desc: '1 Ano Inteiro' },
                ].map(opt => (
                  <button
                    key={opt.m}
                    onClick={() => {
                      soundManager.playClick();
                      setSelectedMonths(opt.m);
                      setMode('fixed');
                    }}
                    className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                      mode === 'fixed' && selectedMonths === opt.m
                        ? 'bg-blue-600/20 border-blue-500 text-white shadow-md'
                        : 'bg-[#0d1117] hover:bg-[#21262d] border-[#30363d] text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      <span className="text-[10px] font-mono font-bold">+{opt.m}m</span>
                    </div>
                    <div>
                      <span className="font-bold block text-xs">{opt.label}</span>
                      <span className="text-[10px] text-slate-400">{opt.desc}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Opção Inteligente: Avançar até Próxima Crise ou Eleição */}
              <button
                onClick={() => {
                  soundManager.playClick();
                  setMode('until_event');
                }}
                className={`w-full p-3 rounded-xl border text-left transition flex items-center justify-between group ${
                  mode === 'until_event'
                    ? 'bg-purple-950/40 border-purple-500 text-white shadow-md'
                    : 'bg-[#0d1117] hover:bg-[#21262d] border-[#30363d] text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-950/60 text-purple-400 border border-purple-500/30">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs block text-white">Avançar até Próxima Crise ou Eleição</span>
                    <span className="text-[10px] text-slate-400">Pausa automaticamente se houver eleição, guerra, crise internacional ou quebra fiscal (máx 24 meses).</span>
                  </div>
                </div>
              </button>

              {/* Caixa de Regras de Proteção */}
              <div className="p-3 rounded-xl bg-[#0d1117] border border-[#30363d] text-[11px] text-slate-400 space-y-1">
                <div className="font-bold text-slate-300 flex items-center gap-1.5 text-xs">
                  <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
                  <span>Salvaguardas Ativas de Simulação</span>
                </div>
                <p className="text-[10px] leading-relaxed">
                  A simulação pausará imediatamente se o Tesouro ficar negativo, se a nação entrar em guerra, se surgir uma crise geopolítica ou se ocorrer uma eleição.
                </p>
              </div>

              {/* Botão de Iniciar */}
              <div className="pt-2">
                <button
                  onClick={handleStartFastForward}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition active:scale-95 shadow-lg"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {mode === 'until_event'
                      ? 'INICIAR AVANÇO ATÉ PRÓXIMO EVENTO'
                      : `AVANÇAR ${selectedMonths} MESES EM ALTA VELOCIDADE`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
