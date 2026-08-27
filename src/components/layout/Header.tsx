import React, { useState, useEffect } from 'react';
import { useGame } from '../../context/GameContext';
import { 
  Shield, 
  TrendingUp, 
  DollarSign, 
  Percent, 
  Users, 
  Flame, 
  Play, 
  Pause, 
  FastForward, 
  ChevronDown, 
  Settings 
} from 'lucide-react';

import { formatCurrency, getMonthName, getDefconColor } from '../../utils/formatters';
import { Flag } from '../common/Flag';
import { soundManager } from '../../utils/audio';
import { SettingsModal } from '../modals/SettingsModal';

export const Header: React.FC = () => {
  const { 
    state, 
    nextTurn, 
    setDefcon, 
  } = useGame();
  
  const player = state.countries[state.playerCountryId];
  const [showDefconMenu, setShowDefconMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // Auto-play ticker
  useEffect(() => {
    if (!isAutoPlaying || state.currentEvent || state.turnDebrief || state.gameOver) {
      return;
    }

    const timer = setInterval(() => {
      nextTurn();
    }, 3500);

    return () => clearInterval(timer);
  }, [isAutoPlaying, state.currentEvent, state.turnDebrief, state.gameOver, nextTurn]);

  if (!player) return null;

  const defconStyle = getDefconColor(player.defcon);

  const toggleAutoPlay = () => {
    soundManager.playClick();
    setIsAutoPlaying(!isAutoPlaying);
  };

  return (
    <header className="bg-[#161b22] border-b border-[#30363d] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 select-none relative z-30 shadow-md">
      {/* 1. Identificação do País e Líder */}
      <div className="flex items-center gap-3">
        <Flag countryId={player.id} countryName={player.name} size="lg" className="shadow-md" />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm md:text-base font-bold text-white tracking-tight uppercase font-sans">
              {player.name}
            </h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#21262d] text-slate-300 border border-[#30363d] font-mono">
              {player.regimeType}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium leading-none mt-0.5">
            {player.leaderName}
          </p>
        </div>
      </div>

      {/* 2. Data do Jogo & Turno */}
      <div className="flex items-center gap-3 bg-[#0d1117] px-3.5 py-1.5 rounded-xl border border-[#30363d]">
        <div className="text-center">
          <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">CALENDÁRIO</div>
          <div className="text-xs font-mono font-bold text-slate-100">
            {getMonthName(state.gameDate.month)} {state.gameDate.year}
          </div>
        </div>
        <div className="w-[1px] h-6 bg-[#30363d]" />
        <div className="text-center">
          <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">TURNO</div>
          <div className="text-xs font-mono font-bold text-blue-400">
            #{state.turnCount}
          </div>
        </div>
      </div>

      {/* 3. Indicador DEFCON Interativo */}
      <div className="relative">
        <button
          onClick={() => setShowDefconMenu(!showDefconMenu)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono font-bold text-xs transition-all shadow-sm active:scale-95 ${defconStyle.bg} ${defconStyle.text} ${defconStyle.border}`}
          title="Nível de Prontidão e Defesa Nacional (Clique para alterar)"
        >
          <Shield className="w-3.5 h-3.5" />
          <span>DEFCON {player.defcon}</span>
          <ChevronDown className="w-3 h-3 opacity-70" />
        </button>

        {showDefconMenu && (
          <div className="absolute top-full mt-1.5 left-0 w-64 bg-[#161b22] border border-[#30363d] rounded-xl p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95">
            <div className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider border-b border-[#30363d] mb-1">
              Doutrina de Prontidão (DEFCON)
            </div>
            {([5, 4, 3, 2, 1] as const).map(lvl => {
              const info = getDefconColor(lvl);
              return (
                <button
                  key={lvl}
                  onClick={() => {
                    setDefcon(lvl);
                    setShowDefconMenu(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between mb-0.5 transition ${
                    player.defcon === lvl ? 'bg-[#21262d] text-white font-bold' : 'text-slate-300 hover:bg-[#21262d]/60'
                  }`}
                >
                  <span>DEFCON {lvl}</span>
                  <span className={`text-[10px] font-semibold ${info.text}`}>
                    {lvl === 5 ? 'Paz' : lvl === 4 ? 'Inteligência' : lvl === 3 ? 'Alerta Aéreo' : lvl === 2 ? 'Força Total' : 'Guerra Nuclear'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Indicadores Macroeconômicos em Tempo Real */}
      <div className="hidden xl:flex items-center gap-4 bg-[#0d1117] px-3.5 py-1.5 rounded-xl border border-[#30363d]">
        {/* PIB */}
        <div className="text-center" title="Produto Interno Bruto Nominal">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold">
            <TrendingUp className="w-3 h-3 text-emerald-400" />
            <span>PIB</span>
          </div>
          <div className="text-xs font-mono font-semibold text-white">
            {formatCurrency(player.gdp)} <span className="text-[10px] text-emerald-400">({player.gdpGrowth > 0 ? `+${player.gdpGrowth}%` : `${player.gdpGrowth}%`})</span>
          </div>
        </div>

        <div className="w-[1px] h-5 bg-[#30363d]" />

        {/* Tesouro */}
        <div className="text-center" title="Reservas Líquidas no Tesouro Nacional">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold">
            <DollarSign className="w-3 h-3 text-blue-400" />
            <span>TESOURO</span>
          </div>
          <div className={`text-xs font-mono font-semibold ${player.treasury > 50 ? 'text-emerald-400' : player.treasury > 10 ? 'text-amber-400' : 'text-rose-400'}`}>
            ${player.treasury.toFixed(1)}B
          </div>
        </div>

        <div className="w-[1px] h-5 bg-[#30363d]" />

        {/* Dívida Pública */}
        <div className="text-center" title="Dívida Pública Bruta / % do PIB">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold">
            <Percent className="w-3 h-3 text-amber-400" />
            <span>DÍVIDA</span>
          </div>
          <div className="text-xs font-mono font-semibold text-slate-200">
            {player.debtToGdp}% <span className="text-[10px] text-slate-400 font-bold">({player.creditRating})</span>
          </div>
        </div>

        <div className="w-[1px] h-5 bg-[#30363d]" />

        {/* Inflação */}
        <div className="text-center" title="Inflação Anual">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold">
            <Flame className="w-3 h-3 text-rose-400" />
            <span>INFLAÇÃO</span>
          </div>
          <div className={`text-xs font-mono font-semibold ${player.inflation < 5 ? 'text-emerald-400' : player.inflation < 12 ? 'text-amber-400' : 'text-rose-400'}`}>
            {player.inflation.toFixed(1)}%
          </div>
        </div>

        <div className="w-[1px] h-5 bg-[#30363d]" />

        {/* Aprovação Popular */}
        <div className="text-center" title="Aprovação Popular Média das Facções">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold">
            <Users className="w-3 h-3 text-indigo-400" />
            <span>APROVAÇÃO</span>
          </div>
          <div className={`text-xs font-mono font-semibold ${player.approvalRating > 55 ? 'text-emerald-400' : player.approvalRating > 35 ? 'text-amber-400' : 'text-rose-400'}`}>
            {player.approvalRating}%
          </div>
        </div>

        <div className="w-[1px] h-5 bg-[#30363d]" />

        {/* Estabilidade Nacional */}
        <div className="text-center" title="Índice de Estabilidade e Ordem Constitucional">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold">
            <Shield className="w-3 h-3 text-blue-400" />
            <span>ESTABILIDADE</span>
          </div>
          <div className={`text-xs font-mono font-semibold ${player.stability > 60 ? 'text-emerald-400' : player.stability > 30 ? 'text-amber-400' : 'text-rose-500 font-bold'}`}>
            {player.stability}%
          </div>
        </div>
      </div>

      {/* 5. Ações Globais & Controles de Simulação */}
      <div className="flex items-center gap-2">
        {/* Botão de Configurações & Saves */}
        <button
          onClick={() => {
            soundManager.playClick();
            setShowSettingsModal(true);
          }}
          className="p-2 rounded-xl bg-[#21262d] hover:bg-[#30363d] text-slate-300 hover:text-white border border-[#30363d] transition active:scale-95"
          title="Configurações e Gerenciador de Saves JSON"
        >
          <Settings className="w-4 h-4 text-blue-400" />
        </button>

        {/* Auto-Play / Simulação Contínua */}
        <button
          onClick={toggleAutoPlay}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold font-mono transition border active:scale-95 ${
            isAutoPlaying
              ? 'bg-amber-950/80 text-amber-300 border-amber-500/50 animate-pulse'
              : 'bg-[#21262d] hover:bg-[#30363d] text-slate-300 border-[#30363d]'
          }`}
          title={isAutoPlaying ? 'Pausar Simulação Automática' : 'Executar Simulação Automática (Auto-Play)'}
        >
          {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <FastForward className="w-3.5 h-3.5 text-blue-400" />}
          <span>{isAutoPlaying ? 'PAUSAR' : 'AUTO'}</span>
        </button>

        {/* BOTÃO PRINCIPAL DE AVANÇAR TURNO MANUAL */}
        <button
          onClick={nextTurn}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wide shadow-md hover:shadow-blue-600/20 border border-blue-400/30 transition active:scale-95 ml-1"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>AVANÇAR MÊS</span>
        </button>
      </div>

      {/* Modal de Configurações */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />
    </header>
  );
};

